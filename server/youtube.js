import * as cheerio from 'cheerio';

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

export function extractYouTubeId(input = '') {
  const trimmed = input.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtube\.com\/watch\?.+&v=)([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/live\/([A-Za-z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

function decodeHtmlEntities(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractBalancedJson(source, startToken) {
  const startIdx = source.indexOf(startToken);
  if (startIdx === -1) return null;
  const braceStart = source.indexOf('{', startIdx);
  if (braceStart === -1) return null;

  let depth = 0;
  let inString = false;
  let escapeNext = false;

  for (let i = braceStart; i < source.length; i++) {
    const ch = source[i];
    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escapeNext = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(source.slice(braceStart, i + 1));
          } catch {
            return null;
          }
        }
      }
    }
  }
  return null;
}

async function fetchCaptionSegments(captionUrl) {
  // Try json3 format first for clean segments
  try {
    const jsonUrl = captionUrl.includes('fmt=') ? captionUrl : `${captionUrl}&fmt=json3`;
    const res = await fetch(jsonUrl, { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(8000) });
    if (res.ok) {
      const text = await res.text();
      if (text.trim().startsWith('{')) {
        const data = JSON.parse(text);
        const segments = [];
        for (const ev of data.events || []) {
          if (!ev.segs) continue;
          const line = ev.segs.map((s) => s.utf8 || '').join('').replace(/\n/g, ' ').trim();
          if (line) {
            segments.push({
              startSeconds: Math.round((ev.tStartMs || 0) / 1000),
              text: line,
            });
          }
        }
        if (segments.length > 0) return segments;
      }
    }
  } catch {
    // Fallback to XML below
  }

  try {
    const res = await fetch(captionUrl, { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const xml = await res.text();
    const $ = cheerio.load(xml, { xmlMode: true });
    const segments = [];
    $('text').each((_, el) => {
      const text = decodeHtmlEntities($(el).text());
      if (text) {
        segments.push({
          startSeconds: Math.round(parseFloat($(el).attr('start') || '0')),
          text,
        });
      }
    });
    return segments;
  } catch {
    return [];
  }
}

export async function fetchYouTubeContext(url) {
  const videoId = extractYouTubeId(url);
  if (!videoId) return null;

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const result = {
    videoId,
    url: watchUrl,
    title: '',
    channel: '',
    thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    description: '',
    transcriptText: '',
    transcriptSegments: [],
    hasCaptions: false,
    captionLanguage: '',
    durationSeconds: 0,
    viewCount: '',
  };

  // 1. oEmbed metadata (fast, reliable)
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;
    const res = await fetch(oembedUrl, { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(7000) });
    if (res.ok) {
      const data = await res.json();
      result.title = data.title || '';
      result.channel = data.author_name || '';
      if (data.thumbnail_url) result.thumbnail = data.thumbnail_url;
    }
  } catch {
    // Continue to watch page
  }

  // 2. Watch page HTML for description & captionTracks
  try {
    const res = await fetch(watchUrl, { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      const html = await res.text();
      const playerResponse =
        extractBalancedJson(html, 'var ytInitialPlayerResponse =') ||
        extractBalancedJson(html, 'ytInitialPlayerResponse =');

      if (playerResponse) {
        const details = playerResponse.videoDetails || {};
        if (!result.title && details.title) result.title = details.title;
        if (!result.channel && details.author) result.channel = details.author;
        result.description = details.shortDescription || '';
        result.durationSeconds = Number(details.lengthSeconds || 0);
        result.viewCount = details.viewCount || '';

        const tracks = playerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
        if (tracks.length > 0) {
          const indianLangCodes = ['hi', 'ta', 'te', 'mr', 'bn', 'gu', 'kn', 'ml', 'pa', 'or', 'as', 'ur'];
          // Prefer manual English, auto English, Indian regional tracks, then any track
          const preferred =
            tracks.find((t) => t.languageCode === 'en' && t.kind !== 'asr') ||
            tracks.find((t) => t.languageCode?.startsWith('en') && t.kind !== 'asr') ||
            tracks.find((t) => t.languageCode?.startsWith('en')) ||
            tracks.find((t) => indianLangCodes.some((c) => t.languageCode?.startsWith(c))) ||
            tracks[0];

          if (preferred?.baseUrl) {
            const segments = await fetchCaptionSegments(preferred.baseUrl);
            if (segments.length > 0) {
              result.transcriptSegments = segments;
              result.transcriptText = segments.map((s) => s.text).join(' ');
              result.hasCaptions = true;
              result.captionLanguage = preferred.languageCode || '';
            }
          }
        }
      } else {
        const $ = cheerio.load(html);
        if (!result.title) {
          result.title = $('meta[property="og:title"]').attr('content') || $('title').text().replace(' - YouTube', '');
        }
        if (!result.description) {
          result.description = $('meta[property="og:description"]').attr('content') || '';
        }
      }
    }
  } catch {
    // Return what we have from oEmbed
  }

  return result;
}
