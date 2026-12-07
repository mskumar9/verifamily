import { extractYouTubeId, fetchYouTubeContext } from './youtube.js';
import { extractFirstUrl, fetchWebLinkContext } from './linkExtractor.js';
import { extractSearchKeywords, gatherMultiSourceEvidence, searchGoogleNewsRss } from './newsSearch.js';
import { classifyDomain } from './sources.js';

const RED_FLAG_RULES = [
  {
    id: 'forward_pressure',
    label: 'Pressures you to forward quickly',
    detail: 'Messages telling you to "share with everyone" or "forward before it is deleted" are a classic sign of viral misinformation.',
    weight: 22,
    pattern:
      /\b(forward (this|to|as many)|share (immediately|with everyone|to all|before.*deleted)|send to \d+ (people|groups)|do not ignore)\b|అందరికీ (షేర్|పంపండి|ఫార్వర్డ్)|వెంటనే (పంపండి|షేర్)|ఫార్వర్డ్ చేయండి|డిలీట్ కాకముందే|सभी को (भेजें|शेयर)|फॉरवर्ड करें|डिलीट होने से पहले|सर्वांना पाठवा|फॉरवर्ड करा|அனைவருக்கும் பகிரவும்|பார்வர்ட் செய்யவும்/i,
  },
  {
    id: 'miracle_health',
    label: 'Unproven "miracle cure" or secret health claim',
    detail: 'Real medical discoveries are announced by hospitals and health agencies (like WHO or CDC), not secret viral messages.',
    weight: 28,
    pattern:
      /\b(100% cure|cures? (cancer|diabetes|covid|heart disease|paralysis)|doctors (hide|hate|don'?t want)|miracle (cure|remedy)|big pharma|guaranteed cure)\b|100% నయం|క్యాన్సర్ నయం|షుగర్ నయం|వ్యాధి నయం|వైద్యులు దాస్తున్నారు|100% इलाज|कैंसर ठीक|शुगर ठीक|डॉक्टर छुपाते|चमत्कारी उपाय|100% குணமாகும்|புற்றுநோய் குணமாகும்|कर्करोग बरा|100% बरा/i,
  },
  {
    id: 'scam_lure',
    label: 'Possible scam or suspicious giveaway link',
    detail: 'Promises of free government money, prizes, or urgent account verification are often phishing scams designed to steal personal data.',
    weight: 32,
    pattern:
      /\b(free (money|laptop|recharge|iphone|gift|subsidy)|claim (your|now)|won a prize|lottery|click (the )?link below|verify your (bank|kyc|account)|otp|whatsapp (anniversary|gold))\b|ఉచిత (ల్యాప్‌టాప్|డబ్బు|సబ్సిడీ|రీఛార్జ్|బహుమతి)|బహుమతి గెలుచు|లింక్ క్లిక్ చేయండి|ఓటీపీ|मुफ्त (लैपटॉप|पैसा|रिचार्ज|इनाम)|लिंक पर क्लिक करें|ओटीपी|இலவச|லிங்கை கிளிக்|मोफत|लिंकवर क्लिक/i,
  },
  {
    id: 'anonymous_authority',
    label: 'Quotes an unnamed or vague "insider"',
    detail: 'Claims like "a friend in WHO" or "a senior doctor warned" without naming a real person or official report cannot be verified.',
    weight: 18,
    pattern:
      /\b(a friend (in|at)|my (uncle|friend|brother) works|senior (doctor|official|scientist) (said|warned)|insider revealed|secretly announced)\b|నా స్నేహితుడు|సీనియర్ డాక్టర్ చెప్ప|రహస్యంగా ప్రకటించ|मेरे दोस्त ने|सीनियर डॉक्टर ने कहा/i,
  },
  {
    id: 'sensational_panic',
    label: 'Extreme fear or panic language',
    detail: 'Misleading posts and clickbait videos often use shocking words and ALL CAPS to make people react before checking.',
    weight: 14,
    pattern:
      /(\!\!\!+|🚨|⚠️|❌|🔥){2,}|\b(SHOCKING|URGENT WARNING|MUST WATCH|THEY ARE HIDING|EXPOSED|100% PROOF|SECRET REVEALED)\b|అత్యవసర హెచ్చరిక|షాకింగ్ న్యూస్|బ్రేకింగ్ అలర్ట్|चौकाने वाली खबर|अति आवश्यक चेतावनी/i,
  },
  {
    id: 'short_link',
    label: 'Uses a shortened or masked web link',
    detail: 'Shortened links hide the real destination website, which is common in scams and untrusted blogs.',
    weight: 14,
    pattern: /\bhttps?:\/\/(bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly|is\.gd)\b/i,
  },
  {
    id: 'india_kyc_apk_scam',
    label: 'Possible banking, KYC, Challan, or government scheme scam',
    detail: 'Official agencies like RBI, banks, Aadhaar, Traffic Police, or electricity boards never ask you to install an .apk app or update KYC through random WhatsApp links.',
    weight: 34,
    pattern:
      /\b(electricity (will be )?disconnected|update your (pan|aadhaar|aadhar|kyc)|e-?challan.*\.apk|rto challan|\.apk|pm (kisan|awas|laptop|free|yojana).*(click|link|apply)|cm (free|relief).*link|upi (blocked|suspended))\b|కరెంట్ (కట్|బిల్లు)|విద్యుత్ కనెక్షన్|కేవైసీ అప్డేట్|ఆధార్ అప్డేట్|చలాన్|బిజలీ కట్|केवाईसी अपडेट|आधार अपडेट|वीज कट|மின்சாரம் துண்டிப்பு/i,
  },
];

const DEBUNK_PATTERN =
  /\b(false|fake|hoax|misleading|debunked|doctored|edited|manipulated|out of context|old video|old photo|not true|no evidence|baseless|fabricated|scam|satire|fact[\s-]?check:? no|altered|morphed|ai[- ]generated|rumou?r)\b|फर्जी|झूठ|भ्रामक|अफवाह|सच नहीं|फैक्ट चेक|నకిలీ|అబద్ధం|అవాస్తవం|వదంతి|ఫేక్|నిజం కాదు|ఫ్యాక్ట్ చెక్|అసత్యం|తప్పుడు ప్రచారం|తప్పుదోవ|போலி|வதந்தி|உண்மையில்லை|பொய்|खोटं|बनावट|अफवा|ভুয়া|গুজব|মিথ্যা|ફેક|અફવા|ખોટું|ಸುಳ್ಳು|ನಕಲಿ|വ്യാജം|നുണ/i;

const CONFIRM_PATTERN =
  /\b(confirmed|announced|official|approved|passed|reported|statement|published|according to)\b/i;

export function detectRedFlags(text = '') {
  const flags = [];
  for (const rule of RED_FLAG_RULES) {
    if (rule.pattern.test(text)) {
      flags.push({
        id: rule.id,
        label: rule.label,
        detail: rule.detail,
        weight: rule.weight,
      });
    }
  }

  // Check ALL CAPS ratio for longer messages
  const letters = text.replace(/[^a-zA-Z]/g, '');
  if (letters.length > 40) {
    const upper = letters.replace(/[^A-Z]/g, '').length;
    if (upper / letters.length > 0.45 && !flags.some((f) => f.id === 'sensational_panic')) {
      flags.push({
        id: 'all_caps',
        label: 'Heavy use of ALL CAPITAL LETTERS',
        detail: 'Credible news reports rarely shout in all-caps; viral hoaxes often do.',
        weight: 10,
      });
    }
  }

  return flags;
}

export function extractClaimsFromText(text = '', title = '') {
  const combined = [title, text].filter(Boolean).join('. ');
  const rawSentences = combined
    .replace(/\n+/g, '. ')
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => s.length >= 14 && s.length <= 280);

  const scored = [];
  const seen = new Set();

  for (const sentence of rawSentences) {
    const key = sentence.toLowerCase().slice(0, 60);
    if (seen.has(key)) continue;
    seen.add(key);

    let score = 0;
    if (/\d+/.test(sentence)) score += 3;
    if (/\b(will|banned|causes?|cures?|announced|confirmed|died|killed|free|law|government|who|cdc|nasa|vaccine|cancer|bank|police|court|war|election|virus|water|lemon|5g|ai)\b/i.test(sentence)) {
      score += 4;
    }
    if (/\b(says|said|claims?|according|warning|alert|breaking)\b/i.test(sentence)) score += 2;
    if (title && sentence.toLowerCase().includes(title.toLowerCase().slice(0, 20))) score += 3;
    if (/^(hi|hello|please subscribe|like and share|thanks for watching|welcome back)/i.test(sentence)) score -= 5;

    scored.push({ text: sentence, score });
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 4).map((s) => s.text);

  if (top.length === 0 && combined.trim().length > 0) {
    top.push(combined.trim().slice(0, 220));
  }
  return top;
}

function overlapScore(claimText, articleTitle) {
  const claimWords = new Set(extractSearchKeywords(claimText, 12));
  const titleWords = extractSearchKeywords(articleTitle, 12);
  if (claimWords.size === 0 || titleWords.length === 0) return 0;
  let matches = 0;
  for (const w of titleWords) {
    if (claimWords.has(w)) matches++;
  }
  return matches / Math.min(claimWords.size, 5);
}

async function analyzeClaimWithSources(claimText, sharedEvidence, region, stateCode) {
  const keywords = extractSearchKeywords(claimText, 6);
  let claimArticles = sharedEvidence.articles.filter((a) => overlapScore(claimText, `${a.title} ${a.snippet}`) >= 0.2);

  if (claimArticles.length < 2 && keywords.length >= 2) {
    const edition =
      sharedEvidence.indianContext?.regionalLang ||
      (region === 'in' || sharedEvidence.indianContext?.isIndiaRelated || (stateCode && stateCode !== 'ALL' && stateCode !== 'GLOBAL')
        ? 'in'
        : 'us');
    const extra = await searchGoogleNewsRss(keywords.join(' '), edition);
    claimArticles = [...claimArticles, ...extra.filter((a) => overlapScore(claimText, a.title) >= 0.2)];
  }

  // Deduplicate
  const seen = new Set();
  claimArticles = claimArticles.filter((a) => {
    const k = a.title.toLowerCase().slice(0, 60);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  const trustedMatches = claimArticles.filter((a) => a.trusted);
  const debunkHits = claimArticles.filter((a) => DEBUNK_PATTERN.test(`${a.title} ${a.snippet}`));
  const trustedDebunks = debunkHits.filter((a) => a.trusted || a.category?.includes('Fact-Checker'));

  let status = 'Unconfirmed';
  let explanation = 'We could not find direct coverage of this specific claim in trusted news outlets yet.';

  if (trustedDebunks.length > 0) {
    status = 'False / Debunked';
    explanation = `${trustedDebunks[0].publisher} published a report contradicting or fact-checking this claim: "${trustedDebunks[0].title}".`;
  } else if (debunkHits.length > 0 && trustedMatches.length === 0) {
    status = 'Likely Misleading';
    explanation = `Fact-check and news results suggest this claim is false or missing context ("${debunkHits[0].title}").`;
  } else if (trustedMatches.length >= 2) {
    status = 'Supported by News';
    explanation = `Reported by multiple trusted outlets including ${trustedMatches
      .slice(0, 2)
      .map((m) => m.publisher)
      .join(' and ')}.`;
  } else if (trustedMatches.length === 1) {
    status = 'Partially Supported';
    explanation = `Mentioned by ${trustedMatches[0].publisher} ("${trustedMatches[0].title}"). Check the full article for context.`;
  }

  return {
    claim: claimText,
    status,
    explanation,
    supportingArticles: claimArticles.slice(0, 3),
  };
}

async function runOptionalGeminiSynthesis({
  apiKey,
  inputType,
  rawText,
  extractedPreview,
  claimsAnalysis,
  evidence,
  redFlags,
  mediaAttachment,
}) {
  if (!apiKey) return null;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const sourceSummaries = [...evidence.factChecks, ...evidence.trustedNews]
    .slice(0, 10)
    .map((s) => `- [${s.publisher} | ${s.category}]: ${s.title} (${s.link})`)
    .join('\n');

  const prompt = `You are VeriFamily, a warm, clear, trustworthy fact-checking assistant designed specifically for parents who are not tech-savvy.
Analyze the user's submitted ${inputType} and the REAL retrieved news & fact-check articles below.

Submitted Content / Transcript / OCR Text:
"""
${rawText.slice(0, 7000)}
"""

Context Preview:
${JSON.stringify(extractedPreview).slice(0, 1500)}

Detected Red Flags:
${redFlags.map((f) => `- ${f.label}: ${f.detail}`).join('\n') || 'None'}

Retrieved Trusted News & Fact-Check Results:
${sourceSummaries || 'No matching articles found in trusted news feeds.'}

Wikipedia Reference Results:
${evidence.wiki.map((w) => `- ${w.title}: ${w.snippet}`).join('\n') || 'None'}

Initial Claim Breakdown:
${claimsAnalysis.map((c) => `- Claim: ${c.claim} | Initial Status: ${c.status}`).join('\n')}

Return ONLY valid JSON with these exact keys:
{
  "verdict": "LIKELY_TRUE" | "MISLEADING" | "LIKELY_FAKE" | "UNVERIFIED",
  "verdictLabel": "short 2-4 word friendly label",
  "confidenceScore": number 0-100,
  "simpleSummary": "2-3 warm, crystal-clear sentences explaining whether it is true, misleading, or fake, citing the specific trusted news or fact-checkers found (or noting the lack of credible news coverage).",
  "whatToDo": "1-2 practical sentences telling a parent what to do next (e.g. don't forward, don't click links, verify with doctor, etc.).",
  "replyTemplate": "A polite 1-2 sentence message the parent can copy-paste to reply in a family WhatsApp chat.",
  "claims": [
    {
      "claim": "specific claim from the video/post",
      "status": "Supported by News" | "False / Debunked" | "Misleading" | "Unconfirmed",
      "explanation": "1-2 simple sentences explaining why"
    }
  ]
}`;

  const parts = [{ text: prompt }];
  if (mediaAttachment?.base64 && mediaAttachment?.mimeType) {
    parts.push({
      inline_data: {
        mime_type: mediaAttachment.mimeType,
        data: mediaAttachment.base64,
      },
    });
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) return null;
    return JSON.parse(rawJson);
  } catch {
    return null;
  }
}

export async function analyzeSubmission({
  inputType = 'text',
  text = '',
  url = '',
  ocrText = '',
  region = 'global',
  stateCode = 'ALL',
  geminiApiKey = '',
  mediaAttachment = null,
}) {
  const effectiveApiKey = geminiApiKey?.trim() || process.env.GEMINI_API_KEY || '';
  const detectedUrl = url?.trim() || extractFirstUrl(text);

  let youtubeData = null;
  let webLinkData = null;
  let resolvedType = inputType;

  if (detectedUrl && extractYouTubeId(detectedUrl)) {
    resolvedType = 'youtube';
    youtubeData = await fetchYouTubeContext(detectedUrl);
  } else if (detectedUrl) {
    if (resolvedType === 'text') resolvedType = 'link';
    webLinkData = await fetchWebLinkContext(detectedUrl);
  }

  // Combine all available text for analysis
  const textParts = [];
  if (youtubeData) {
    if (youtubeData.title) textParts.push(`Video title: ${youtubeData.title}.`);
    if (youtubeData.description) textParts.push(youtubeData.description.slice(0, 900));
    if (youtubeData.transcriptText) textParts.push(youtubeData.transcriptText.slice(0, 5000));
  }
  if (webLinkData) {
    if (webLinkData.title) textParts.push(`Article title: ${webLinkData.title}.`);
    if (webLinkData.description) textParts.push(webLinkData.description);
    if (webLinkData.bodyExcerpt) textParts.push(webLinkData.bodyExcerpt);
  }
  if (ocrText?.trim()) {
    textParts.push(ocrText.trim());
  }
  if (text?.trim() && (!detectedUrl || text.trim() !== detectedUrl)) {
    textParts.push(text.trim());
  }

  const combinedText = textParts.join('\n').trim();

  if (!combinedText && !mediaAttachment) {
    return {
      error: 'Please enter a message, link, YouTube URL, or upload a photo/video with readable content.',
    };
  }

  const redFlags = detectRedFlags(combinedText + ' ' + (detectedUrl || ''));
  if (webLinkData?.domainInfo?.satire) {
    redFlags.unshift({
      id: 'satire_site',
      label: `Published on a known satire website (${webLinkData.domainInfo.name})`,
      detail: 'This website writes joke or fictional stories for entertainment, not real news.',
      weight: 45,
    });
  }

  const primaryTitle = youtubeData?.title || webLinkData?.title || '';
  const claims = extractClaimsFromText(combinedText, primaryTitle);
  const searchSeed = [primaryTitle, claims[0], claims[1]].filter(Boolean).join(' ').slice(0, 400);

  const evidence = await gatherMultiSourceEvidence(searchSeed || combinedText.slice(0, 300), region, stateCode);

  const claimResults = await Promise.all(
    claims.slice(0, 3).map((claim) => analyzeClaimWithSources(claim, evidence, region, stateCode))
  );

  // Scoring engine
  const redFlagScore = redFlags.reduce((acc, f) => acc + f.weight, 0);
  const debunkedClaims = claimResults.filter((c) => c.status === 'False / Debunked');
  const misleadingClaims = claimResults.filter((c) => c.status === 'Likely Misleading');
  const supportedClaims = claimResults.filter((c) => c.status === 'Supported by News');
  const factCheckDebunks = evidence.factChecks.filter((a) => DEBUNK_PATTERN.test(`${a.title} ${a.snippet}`));
  const trustedNewsCount = evidence.trustedNews.length;
  const trustedSourceDomain = webLinkData?.domainInfo?.trusted === true;

  let verdict = 'UNVERIFIED';
  let verdictLabel = 'Unverified — Be Careful';
  let confidenceScore = 52;
  let simpleSummary = '';
  let whatToDo = '';

  if (webLinkData?.domainInfo?.satire) {
    verdict = 'LIKELY_FAKE';
    verdictLabel = 'Satire / Not Real News';
    confidenceScore = 95;
    simpleSummary = `This link comes from ${webLinkData.domainInfo.name}, which is a well-known satire website that publishes fictional humor articles — not real news.`;
    whatToDo = 'Enjoy it as a joke, but do not share it as real news.';
  } else if (debunkedClaims.length > 0 || factCheckDebunks.length > 0) {
    verdict = 'LIKELY_FAKE';
    verdictLabel = 'Likely Fake or Debunked';
    confidenceScore = Math.min(94, 74 + factCheckDebunks.length * 6 + Math.min(redFlagScore, 15));
    const checkerNames = [...new Set(factCheckDebunks.map((f) => f.publisher))].slice(0, 3).join(', ');
    simpleSummary = checkerNames
      ? `Multiple fact-checking and news reports (${checkerNames}) indicate this claim is false, edited, or taken out of context.`
      : `Fact-checking reports contradict the main claim found here.`;
    if (redFlags.length > 0) {
      simpleSummary += ` It also shows warning signs common in viral hoaxes (${redFlags[0].label.toLowerCase()}).`;
    }
    whatToDo = 'Do not forward this to family groups or click any links inside it.';
  } else if (redFlagScore >= 32) {
    verdict = 'LIKELY_FAKE';
    verdictLabel = 'High Risk — Likely Fake or Scam';
    confidenceScore = Math.min(92, 65 + Math.round(redFlagScore / 2));
    simpleSummary = `This message contains strong warning signs of a viral hoax or scam (${redFlags
      .slice(0, 2)
      .map((r) => r.label.toLowerCase())
      .join(' and ')}), and no trusted news agency confirms it.`;
    whatToDo = 'Do not click links, do not share personal details, and do not forward it.';
  } else if (
    (trustedSourceDomain && redFlagScore === 0) ||
    (supportedClaims.length > 0 && trustedNewsCount >= 2 && redFlagScore < 15)
  ) {
    verdict = 'LIKELY_TRUE';
    verdictLabel = 'Likely True — Confirmed by News';
    confidenceScore = Math.min(93, 72 + trustedNewsCount * 4 + (trustedSourceDomain ? 8 : 0));
    const outletNames = [
      ...(trustedSourceDomain && webLinkData?.domainInfo?.name ? [webLinkData.domainInfo.name] : []),
      ...evidence.trustedNews.map((n) => n.publisher),
    ];
    const uniqueOutlets = [...new Set(outletNames)].slice(0, 3).join(', ');
    simpleSummary = `This aligns with reporting from trusted news or official sources including ${
      uniqueOutlets || 'reputable news outlets'
    }.`;
    whatToDo = 'You can trust the core facts, though it is always good to check the date and full article context.';
  } else if (misleadingClaims.length > 0 || (redFlagScore >= 14 && trustedNewsCount > 0)) {
    verdict = 'MISLEADING';
    verdictLabel = 'Misleading / Missing Context';
    confidenceScore = 68;
    simpleSummary =
      'Parts of this topic appear in real news, but the way it is presented uses sensational language or appears to be missing important context.';
    whatToDo = 'Read one of the trusted news links below before sharing this with others.';
  } else if (trustedNewsCount === 1 || evidence.wiki.length > 0) {
    verdict = 'UNVERIFIED';
    verdictLabel = 'Needs Caution — Limited Confirmation';
    confidenceScore = 54;
    simpleSummary =
      'We found limited related coverage, but not enough independent confirmation from multiple major news agencies to be certain.';
    whatToDo = 'Wait for confirmation from established news outlets (like Reuters, AP, or BBC) before forwarding.';
  } else {
    verdict = 'UNVERIFIED';
    verdictLabel = 'Unverified — No Trusted Coverage';
    confidenceScore = 45;
    simpleSummary =
      'No major trusted news agency or fact-checker appears to be reporting this claim right now. Viral posts that only circulate on social media or WhatsApp should be treated carefully.';
    whatToDo = 'Pause before forwarding. If it claims urgent breaking news or medical advice, verify with an official source first.';
  }

  if (youtubeData && !youtubeData.hasCaptions && !effectiveApiKey) {
    simpleSummary +=
      ' Note: This YouTube video does not provide written captions, so this check is based on its title, channel, and description.';
  }

  const extractedPreview = {
    type: resolvedType,
    youtube: youtubeData
      ? {
          videoId: youtubeData.videoId,
          title: youtubeData.title,
          channel: youtubeData.channel,
          thumbnail: youtubeData.thumbnail,
          hasCaptions: youtubeData.hasCaptions,
          captionLanguage: youtubeData.captionLanguage || '',
          durationSeconds: youtubeData.durationSeconds,
          transcriptExcerpt: youtubeData.transcriptText
            ? youtubeData.transcriptText.slice(0, 600)
            : youtubeData.description.slice(0, 400),
        }
      : null,
    link: webLinkData
      ? {
          url: webLinkData.finalUrl || webLinkData.url,
          domain: webLinkData.domain,
          siteName: webLinkData.siteName,
          domainCategory: webLinkData.domainInfo?.category,
          domainTrusted: webLinkData.domainInfo?.trusted,
          title: webLinkData.title,
          description: webLinkData.description,
        }
      : null,
    ocrExcerpt: ocrText?.trim() ? ocrText.trim().slice(0, 600) : '',
    textExcerpt: text?.trim() ? text.trim().slice(0, 500) : '',
  };

  // Default polite WhatsApp reply template
  const topOutlets = [...evidence.factChecks, ...evidence.trustedNews]
    .map((s) => s.publisher)
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 2)
    .join(' & ');

  let replyTemplate = '';
  if (verdict === 'LIKELY_FAKE') {
    replyTemplate = topOutlets
      ? `Hi! Just sharing a quick heads-up — I checked this against ${topOutlets}, and it looks like a false/debunked forward, so let's not pass it along.`
      : `Hi! I checked this message carefully and it has signs of a fake forward with no trusted news backing it, so better not to share it.`;
  } else if (verdict === 'MISLEADING') {
    replyTemplate = `Hi! I looked this up — there's some real news behind the topic, but this post/video leaves out important context. Worth checking a trusted news report before sharing.`;
  } else if (verdict === 'LIKELY_TRUE') {
    replyTemplate = topOutlets
      ? `Hi! I checked this across trusted news sources (${topOutlets}) and the main details look accurate.`
      : `Hi! I checked this across trusted news sources and it appears to be accurate.`;
  } else {
    replyTemplate = `Hi! I couldn't find confirmation from trusted news agencies for this yet, so let's wait before forwarding it.`;
  }

  // Optional Gemini synthesis
  let usedAi = false;
  const aiResult = await runOptionalGeminiSynthesis({
    apiKey: effectiveApiKey,
    inputType: resolvedType,
    rawText: combinedText,
    extractedPreview,
    claimsAnalysis: claimResults,
    evidence,
    redFlags,
    mediaAttachment,
  });

  if (aiResult && aiResult.verdict) {
    usedAi = true;
    verdict = aiResult.verdict;
    verdictLabel = aiResult.verdictLabel || verdictLabel;
    confidenceScore = typeof aiResult.confidenceScore === 'number' ? aiResult.confidenceScore : confidenceScore;
    simpleSummary = aiResult.simpleSummary || simpleSummary;
    whatToDo = aiResult.whatToDo || whatToDo;
    replyTemplate = aiResult.replyTemplate || replyTemplate;
    if (Array.isArray(aiResult.claims) && aiResult.claims.length > 0) {
      claimResults.splice(
        0,
        claimResults.length,
        ...aiResult.claims.map((c, idx) => ({
          claim: c.claim,
          status: c.status,
          explanation: c.explanation,
          supportingArticles: claimResults[idx]?.supportingArticles || [],
        }))
      );
    }
  }

  const trustedSources = [
    ...evidence.factChecks,
    ...evidence.trustedNews,
    ...evidence.wiki,
    ...evidence.otherNews.slice(0, 3),
  ].slice(0, 10);

  return {
    verdict,
    verdictLabel,
    confidenceScore,
    simpleSummary,
    whatToDo,
    replyTemplate,
    claims: claimResults,
    redFlags,
    trustedSources,
    extractedPreview,
    searchQueryUsed: evidence.query,
    regionalContext: {
      isIndiaRelated: Boolean(evidence.indianContext?.isIndiaRelated),
      stateName: evidence.indianContext?.matchedState?.name || '',
      stateCode: evidence.indianContext?.matchedState?.code || '',
      regionalLang: evidence.indianContext?.regionalLang || '',
    },
    usedAi,
    checkedAt: new Date().toISOString(),
  };
}
