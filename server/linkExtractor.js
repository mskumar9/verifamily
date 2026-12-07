import * as cheerio from 'cheerio';
import { classifyDomain } from './sources.js';

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

export function extractFirstUrl(text = '') {
  const match = text.match(/https?:\/\/[^\s<>"')]+/i);
  return match ? match[0] : null;
}

export async function fetchWebLinkContext(url) {
  const domainInfo = classifyDomain(url);
  const result = {
    url,
    domain: domainInfo.domain,
    domainInfo,
    title: '',
    description: '',
    siteName: '',
    bodyExcerpt: '',
    fetchError: null,
  };

  try {
    const res = await fetch(url, {
      headers: BROWSER_HEADERS,
      redirect: 'follow',
      signal: AbortSignal.timeout(9000),
    });

    if (res.url) {
      result.finalUrl = res.url;
      result.domainInfo = classifyDomain(res.url);
      result.domain = result.domainInfo.domain;
    }

    if (!res.ok) {
      result.fetchError = `Site returned status ${res.status}`;
      return result;
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      result.description = `Direct file or non-webpage content (${contentType})`;
      return result;
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    result.title =
      $('meta[property="og:title"]').attr('content') ||
      $('meta[name="twitter:title"]').attr('content') ||
      $('title').first().text().trim() ||
      '';

    result.description =
      $('meta[property="og:description"]').attr('content') ||
      $('meta[name="description"]').attr('content') ||
      '';

    result.siteName = $('meta[property="og:site_name"]').attr('content') || result.domainInfo.name || '';

    const paragraphs = [];
    $('article p, main p, p').each((_, el) => {
      const txt = $(el).text().replace(/\s+/g, ' ').trim();
      if (txt.length > 50 && paragraphs.length < 8) {
        paragraphs.push(txt);
      }
    });
    result.bodyExcerpt = paragraphs.join(' ').slice(0, 1800);
  } catch (err) {
    result.fetchError = err?.message || 'Could not reach webpage';
  }

  return result;
}
