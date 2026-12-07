import * as cheerio from 'cheerio';
import { classifyDomain, classifyPublisherName } from './sources.js';
import { detectIndianContext, GOOGLE_NEWS_INDIA_LANGS } from './indiaStates.js';

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

const STOPWORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but', 'in', 'with', 'to', 'for', 'of',
  'as', 'by', 'this', 'that', 'these', 'those', 'it', 'its', 'are', 'was', 'were', 'be', 'been',
  'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may',
  'might', 'can', 'from', 'about', 'into', 'over', 'after', 'before', 'between', 'under', 'all',
  'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only',
  'own', 'same', 'so', 'than', 'too', 'very', 'just', 'now', 'here', 'there', 'when', 'where',
  'why', 'how', 'who', 'whom', 'what', 'they', 'them', 'their', 'you', 'your', 'we', 'our', 'he',
  'she', 'his', 'her', 'if', 'then', 'because', 'while', 'during', 'video', 'youtube', 'whatsapp',
  'forwarded', 'message', 'please', 'share', 'everyone', 'people', 'says', 'said', 'told', 'watch',
  'breaking', 'news', 'urgent', 'important', 'shocking', 'viral', 'check', 'true', 'false', 'fake',
  // Common Hindi & Marathi stopwords
  'है', 'हैं', 'का', 'की', 'के', 'को', 'में', 'से', 'पर', 'और', 'यह', 'वह', 'कि', 'एक', 'तो',
  'भी', 'ही', 'नहीं', 'कर', 'किया', 'गया', 'रहा', 'रही', 'था', 'थी', 'थे', 'हो', 'जा', 'लिए',
  'आहे', 'आहेत', 'नाही', 'आणि', 'किंवा', 'हे', 'ते', 'या', 'त्या', 'एक', 'पण', 'तर', 'साठी',
  // Common Telugu stopwords
  'ఈ', 'ఆ', 'ఒక', 'మరియు', 'లో', 'కి', 'కు', 'ను', 'ని', 'తో', 'అని', 'ఉంది', 'ఉన్నాయి',
  'కాదు', 'లేదా', 'చేశారు', 'చేయండి', 'కోసం', 'నుండి', 'ద్వारा', 'గారు', 'కూడా', 'చాలా',
  'ఇది', 'అది', 'వారు', 'మీరు', 'మన', 'తన', 'అంటూ', 'పై', 'వద్ద', 'గురించి', 'కానీ', 'అయితే',
  // Common Tamil stopwords
  'இது', 'அது', 'ஒரு', 'மற்றும்', 'என்று', 'உள்ளது', 'இல்லை', 'ஆகும்', 'செய்தார்', 'கொண்டு',
  // Common Bengali, Kannada, Malayalam stopwords
  'এই', 'সেই', 'একটি', 'এবং', 'করে', 'হয়', 'নয়', 'জন্য', 'থেকে', 'ಇದು', 'ಅದು', 'ಒಂದು', 'ಮತ್ತು',
  'ഇത്', 'അത്', 'ഒരു', 'ഉണ്ട്', 'ഇല്ല', 'എന്ന്',
]);

export function extractSearchKeywords(text = '', maxWords = 9) {
  // Keep combining marks (\p{M}) so Devanagari/Tamil/Telugu matras stay intact!
  const cleaned = text
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .toLowerCase();

  const words = cleaned.split(/\s+/).filter((w) => w.length > 1 && !STOPWORDS.has(w));
  const counts = new Map();
  for (const w of words) {
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxWords)
    .map(([word]) => word);
}

export function buildSearchQuery(text = '', maxWords = 8) {
  const keywords = extractSearchKeywords(text, maxWords);
  return keywords.join(' ');
}

function cleanRssTitle(rawTitle = '') {
  const idx = rawTitle.lastIndexOf(' - ');
  if (idx > 12) {
    return {
      title: rawTitle.slice(0, idx).trim(),
      publisherFromTitle: rawTitle.slice(idx + 3).trim(),
    };
  }
  return { title: rawTitle.trim(), publisherFromTitle: '' };
}

export async function searchGoogleNewsRss(query, edition = 'us') {
  if (!query || query.trim().length < 2) return [];

  let ceid = 'hl=en-US&gl=US&ceid=US:en';
  if (edition === 'in') {
    ceid = 'hl=en-IN&gl=IN&ceid=IN:en';
  } else if (GOOGLE_NEWS_INDIA_LANGS[edition]) {
    const cfg = GOOGLE_NEWS_INDIA_LANGS[edition];
    ceid = `hl=${cfg.hl}&gl=${cfg.gl}&ceid=${cfg.ceid}`;
  }

  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&${ceid}`;

  try {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(8500) });
    if (!res.ok) return [];
    const xml = await res.text();
    const $ = cheerio.load(xml, { xmlMode: true });
    const articles = [];

    $('item').each((i, el) => {
      if (i >= 14) return;
      const rawTitle = $(el).find('title').text().trim();
      const link = $(el).find('link').text().trim();
      const pubDate = $(el).find('pubDate').text().trim();
      const sourceEl = $(el).find('source');
      const sourceUrl = sourceEl.attr('url') || '';
      const sourceNameRaw = sourceEl.text().trim();
      const descRaw = $(el).find('description').text().trim();

      const { title, publisherFromTitle } = cleanRssTitle(rawTitle);
      const publisher = sourceNameRaw || publisherFromTitle || 'News Source';

      const domainCheck = sourceUrl ? classifyDomain(sourceUrl) : null;
      const nameCheck = classifyPublisherName(publisher);
      const classification =
        (domainCheck && (domainCheck.trusted || domainCheck.satire) ? domainCheck : null) ||
        nameCheck ||
        domainCheck || { trusted: false, satire: false, name: publisher, category: 'Web News', tier: 3 };

      const descText = cheerio.load(descRaw).text().replace(/\s+/g, ' ').trim();

      articles.push({
        title,
        link,
        pubDate,
        publisher: classification.name || publisher,
        sourceUrl,
        snippet: descText.slice(0, 260),
        trusted: Boolean(classification.trusted),
        satire: Boolean(classification.satire),
        category: classification.category || 'News',
        tier: classification.tier ?? 3,
      });
    });

    return articles;
  } catch {
    return [];
  }
}

export async function searchWikipedia(query, lang = 'en') {
  if (!query || query.trim().length < 2) return [];
  const wikiHost = GOOGLE_NEWS_INDIA_LANGS[lang] ? lang : 'en';
  const url = `https://${wikiHost}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    query
  )}&srlimit=3&format=json&origin=*`;

  try {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return [];
    const data = await res.json();
    const hits = data?.query?.search || [];
    return hits.map((hit) => ({
      title: hit.title,
      snippet: cheerio.load(hit.snippet || '').text().replace(/\s+/g, ' ').trim(),
      link: `https://${wikiHost}.wikipedia.org/wiki/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`,
      publisher: wikiHost === 'en' ? 'Wikipedia (Reference)' : `Wikipedia (${wikiHost.toUpperCase()})`,
      category: 'Encyclopedia',
      trusted: true,
      tier: 2,
    }));
  } catch {
    return [];
  }
}

const REGIONAL_FACT_CHECK_TERMS = {
  te: '(fact check OR fake OR నకిలీ OR అబద్ధం OR వదంతి OR ఫ్యాక్ట్ చెక్)',
  hi: '(fact check OR fake OR फर्जी OR झूठ OR फैक्ट चेक OR अफवाह)',
  mr: '(fact check OR fake OR खोटं OR फर्जी OR अफवा OR फॅक्ट चेक)',
  ta: '(fact check OR fake OR போலி OR வதந்தி OR பொய்)',
  kn: '(fact check OR fake OR ಸುಳ್ಳು OR ನಕಲಿ OR ವದಂತಿ)',
  ml: '(fact check OR fake OR വ്യാജം OR നുണ)',
  bn: '(fact check OR fake OR ভুয়া OR গুজব OR মিথ্যা)',
  gu: '(fact check OR fake OR ફેક OR અફવા OR ખોટું)',
};

export async function gatherMultiSourceEvidence(claimsText, region = 'global', stateCode = 'ALL') {
  const baseQuery = buildSearchQuery(claimsText, 7);
  if (!baseQuery) {
    return {
      query: '',
      articles: [],
      factChecks: [],
      trustedNews: [],
      otherNews: [],
      wiki: [],
      indianContext: detectIndianContext(claimsText, stateCode),
    };
  }

  const indianContext = detectIndianContext(claimsText, stateCode);
  const useIndiaPriority =
    region === 'in' || stateCode !== 'GLOBAL' && (indianContext.isIndiaRelated || (stateCode && stateCode !== 'ALL'));

  const stateName = indianContext.matchedState?.name || '';
  const stateContextualQuery =
    stateName && !baseQuery.toLowerCase().includes(stateName.toLowerCase())
      ? `${baseQuery} ${stateName}`
      : baseQuery;

  const factCheckQuery = `${baseQuery} (fact check OR hoax OR false OR fake OR debunked OR snopes OR reuters OR pib OR altnews OR boom OR factcrescendo OR vishvas)`;
  const regionalLang = indianContext.regionalLang;
  const regionalFactTerms = regionalLang && REGIONAL_FACT_CHECK_TERMS[regionalLang];

  const tasks = [
    searchGoogleNewsRss(baseQuery, useIndiaPriority ? 'in' : 'us'),
    searchGoogleNewsRss(factCheckQuery, useIndiaPriority ? 'in' : 'us'),
    useIndiaPriority && stateContextualQuery !== baseQuery
      ? searchGoogleNewsRss(stateContextualQuery, 'in')
      : Promise.resolve([]),
    !useIndiaPriority ? searchGoogleNewsRss(baseQuery, 'in') : Promise.resolve([]),
    regionalLang && GOOGLE_NEWS_INDIA_LANGS[regionalLang]
      ? searchGoogleNewsRss(stateContextualQuery, regionalLang)
      : Promise.resolve([]),
    regionalLang && GOOGLE_NEWS_INDIA_LANGS[regionalLang] && regionalFactTerms
      ? searchGoogleNewsRss(`${baseQuery} ${regionalFactTerms}`, regionalLang)
      : Promise.resolve([]),
    searchWikipedia(buildSearchQuery(claimsText, 5), indianContext.detectedScriptLang || 'en'),
  ];

  const [primaryNews, factCheckNews, stateSpecificNews, secondaryIndiaNews, regionalLangNews, regionalFactNews, wiki] =
    await Promise.all(tasks);

  const seen = new Set();
  const combined = [];
  for (const item of [
    ...regionalFactNews,
    ...factCheckNews,
    ...stateSpecificNews,
    ...regionalLangNews,
    ...primaryNews,
    ...secondaryIndiaNews,
  ]) {
    const key = item.title.toLowerCase().slice(0, 75);
    if (!seen.has(key)) {
      seen.add(key);
      combined.push(item);
    }
  }

  const factChecks = combined.filter(
    (a) =>
      a.category.includes('Fact-Checker') ||
      /fact[\s-]?check|debunk|hoax|fake news|फर्जी|सच नहीं|फैक्ट चेक|నకిలీ|ఫ్యాక్ట్ చెక్|అబద్ధం|అవాస్తవం|போலி|வதந்தி|ভুয়া|খोटं|सुಳ್ಳು|വ്യാജം/i.test(
        a.title
      )
  );
  const trustedNews = combined.filter((a) => a.trusted && !factChecks.includes(a));
  const otherNews = combined.filter((a) => !a.trusted);

  return {
    query: stateContextualQuery,
    articles: combined,
    factChecks,
    trustedNews,
    otherNews,
    wiki,
    indianContext,
  };
}
