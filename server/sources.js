export const TRUSTED_SOURCES = [
  // Dedicated Independent Fact-Checkers
  { domain: 'snopes.com', name: 'Snopes', category: 'Fact-Checker', tier: 1 },
  { domain: 'politifact.com', name: 'PolitiFact', category: 'Fact-Checker', tier: 1 },
  { domain: 'factcheck.org', name: 'FactCheck.org', category: 'Fact-Checker', tier: 1 },
  { domain: 'fullfact.org', name: 'Full Fact', category: 'Fact-Checker', tier: 1 },
  { domain: 'factcheck.afp.com', name: 'AFP Fact Check', category: 'Fact-Checker', tier: 1 },
  { domain: 'altnews.in', name: 'Alt News', category: 'Fact-Checker', tier: 1 },
  { domain: 'boomlive.in', name: 'BOOM FactCheck', category: 'Fact-Checker', tier: 1 },
  { domain: 'factly.in', name: 'Factly', category: 'Fact-Checker', tier: 1 },
  { domain: 'vishvasnews.com', name: 'Vishvas News', category: 'Fact-Checker', tier: 1 },
  { domain: 'factcrescendo.com', name: 'Fact Crescendo', category: 'Regional Fact-Checker', tier: 1 },
  { domain: 'newschecker.in', name: 'Newschecker India', category: 'Regional Fact-Checker', tier: 1 },
  { domain: 'thip.media', name: 'THIP (Health Fact-Check)', category: 'Health Fact-Checker', tier: 1 },
  { domain: 'thequint.com', name: 'The Quint (WebQoof)', category: 'Fact-Checker', tier: 1 },
  { domain: 'pib.gov.in', name: 'PIB Fact Check', category: 'Official Fact-Checker', tier: 1 },
  { domain: 'mygov.in', name: 'MyGov India', category: 'Official Government', tier: 1 },
  { domain: 'rbi.org.in', name: 'Reserve Bank of India', category: 'Official Government', tier: 1 },
  { domain: 'uidai.gov.in', name: 'UIDAI (Aadhaar)', category: 'Official Government', tier: 1 },
  { domain: 'eci.gov.in', name: 'Election Commission of India', category: 'Official Government', tier: 1 },
  { domain: 'mohfw.gov.in', name: 'Ministry of Health India', category: 'Official Health', tier: 1 },
  { domain: 'cybercrime.gov.in', name: 'India Cyber Crime Portal', category: 'Official Alert', tier: 1 },
  { domain: 'leadstories.com', name: 'Lead Stories', category: 'Fact-Checker', tier: 1 },
  { domain: 'checkyourfact.com', name: 'Check Your Fact', category: 'Fact-Checker', tier: 1 },
  { domain: 'logicallyfacts.com', name: 'Logically Facts', category: 'Fact-Checker', tier: 1 },

  // Global Wire Services & Public Broadcasters
  { domain: 'reuters.com', name: 'Reuters', category: 'Wire Service', tier: 1 },
  { domain: 'apnews.com', name: 'Associated Press', category: 'Wire Service', tier: 1 },
  { domain: 'bbc.com', name: 'BBC News', category: 'Public Broadcaster', tier: 1 },
  { domain: 'bbc.co.uk', name: 'BBC News', category: 'Public Broadcaster', tier: 1 },
  { domain: 'npr.org', name: 'NPR', category: 'Public Broadcaster', tier: 1 },
  { domain: 'pbs.org', name: 'PBS News', category: 'Public Broadcaster', tier: 1 },
  { domain: 'cbc.ca', name: 'CBC News', category: 'Public Broadcaster', tier: 1 },
  { domain: 'abc.net.au', name: 'ABC Australia', category: 'Public Broadcaster', tier: 1 },
  { domain: 'dw.com', name: 'Deutsche Welle', category: 'Public Broadcaster', tier: 1 },
  { domain: 'france24.com', name: 'France 24', category: 'Public Broadcaster', tier: 1 },

  // Health, Science & Official Institutions
  { domain: 'who.int', name: 'World Health Organization (WHO)', category: 'Health / Science', tier: 1 },
  { domain: 'cdc.gov', name: 'CDC', category: 'Health / Science', tier: 1 },
  { domain: 'nih.gov', name: 'NIH', category: 'Health / Science', tier: 1 },
  { domain: 'mayoclinic.org', name: 'Mayo Clinic', category: 'Health / Science', tier: 1 },
  { domain: 'nhs.uk', name: 'UK NHS', category: 'Health / Science', tier: 1 },
  { domain: 'nasa.gov', name: 'NASA', category: 'Health / Science', tier: 1 },
  { domain: 'nature.com', name: 'Nature', category: 'Health / Science', tier: 1 },
  { domain: 'scientificamerican.com', name: 'Scientific American', category: 'Health / Science', tier: 1 },
  { domain: 'ftc.gov', name: 'FTC Consumer Alerts', category: 'Official Alert', tier: 1 },

  // Major Reputable News Outlets
  { domain: 'nytimes.com', name: 'The New York Times', category: 'Reputable News', tier: 2 },
  { domain: 'washingtonpost.com', name: 'The Washington Post', category: 'Reputable News', tier: 2 },
  { domain: 'theguardian.com', name: 'The Guardian', category: 'Reputable News', tier: 2 },
  { domain: 'wsj.com', name: 'The Wall Street Journal', category: 'Reputable News', tier: 2 },
  { domain: 'bloomberg.com', name: 'Bloomberg', category: 'Reputable News', tier: 2 },
  { domain: 'economist.com', name: 'The Economist', category: 'Reputable News', tier: 2 },
  { domain: 'abcnews.go.com', name: 'ABC News', category: 'Reputable News', tier: 2 },
  { domain: 'cbsnews.com', name: 'CBS News', category: 'Reputable News', tier: 2 },
  { domain: 'nbcnews.com', name: 'NBC News', category: 'Reputable News', tier: 2 },
  { domain: 'cnn.com', name: 'CNN', category: 'Reputable News', tier: 2 },
  { domain: 'usatoday.com', name: 'USA Today', category: 'Reputable News', tier: 2 },
  { domain: 'thehindu.com', name: 'The Hindu', category: 'Reputable News', tier: 2 },
  { domain: 'indianexpress.com', name: 'The Indian Express', category: 'Reputable News', tier: 2 },
  { domain: 'ndtv.com', name: 'NDTV', category: 'Reputable News', tier: 2 },
  { domain: 'hindustantimes.com', name: 'Hindustan Times', category: 'Reputable News', tier: 2 },
  { domain: 'timesofindia.indiatimes.com', name: 'The Times of India', category: 'Reputable News', tier: 2 },
  { domain: 'theprint.in', name: 'ThePrint', category: 'Reputable News', tier: 2 },
  { domain: 'scroll.in', name: 'Scroll.in', category: 'Reputable News', tier: 2 },
  { domain: 'indiatoday.in', name: 'India Today', category: 'Reputable News', tier: 2 },
  { domain: 'livemint.com', name: 'Mint', category: 'Reputable News', tier: 2 },
  { domain: 'business-standard.com', name: 'Business Standard', category: 'Reputable News', tier: 2 },
  { domain: 'deccanherald.com', name: 'Deccan Herald', category: 'Regional News (Karnataka)', tier: 2 },
  { domain: 'deccanchronicle.com', name: 'Deccan Chronicle', category: 'Regional News (South India)', tier: 2 },
  { domain: 'telanganatoday.com', name: 'Telangana Today', category: 'Regional News (Telangana)', tier: 2 },
  { domain: 'tribuneindia.com', name: 'The Tribune', category: 'Regional News (Punjab/HR/HP/J&K)', tier: 2 },
  { domain: 'telegraphindia.com', name: 'The Telegraph India', category: 'Regional News (East India)', tier: 2 },
  { domain: 'amarujala.com', name: 'Amar Ujala', category: 'Regional News (Hindi Belt)', tier: 2 },
  { domain: 'jagran.com', name: 'Dainik Jagran', category: 'Regional News (Hindi Belt)', tier: 2 },
  { domain: 'bhaskar.com', name: 'Dainik Bhaskar', category: 'Regional News (Hindi Belt)', tier: 2 },
  { domain: 'livehindustan.com', name: 'Hindustan (Hindi)', category: 'Regional News (Hindi Belt)', tier: 2 },
  { domain: 'navbharattimes.indiatimes.com', name: 'Navbharat Times', category: 'Regional News (Hindi)', tier: 2 },
  { domain: 'patrika.com', name: 'Rajasthan Patrika', category: 'Regional News (RJ/MP)', tier: 2 },
  { domain: 'lokmat.com', name: 'Lokmat', category: 'Regional News (Maharashtra)', tier: 2 },
  { domain: 'loksatta.com', name: 'Loksatta', category: 'Regional News (Maharashtra)', tier: 2 },
  { domain: 'maharashtratimes.com', name: 'Maharashtra Times', category: 'Regional News (Maharashtra)', tier: 2 },
  { domain: 'esakal.com', name: 'Sakal', category: 'Regional News (Maharashtra)', tier: 2 },
  { domain: 'divyabhaskar.co.in', name: 'Divya Bhaskar', category: 'Regional News (Gujarat)', tier: 2 },
  { domain: 'gujaratsamachar.com', name: 'Gujarat Samachar', category: 'Regional News (Gujarat)', tier: 2 },
  { domain: 'sandesh.com', name: 'Sandesh', category: 'Regional News (Gujarat)', tier: 2 },
  { domain: 'dinamalar.com', name: 'Dinamalar', category: 'Regional News (Tamil Nadu)', tier: 2 },
  { domain: 'dinamani.com', name: 'Dinamani', category: 'Regional News (Tamil Nadu)', tier: 2 },
  { domain: 'hindutamil.in', name: 'Hindu Tamil Thisai', category: 'Regional News (Tamil Nadu)', tier: 2 },
  { domain: 'dtnext.in', name: 'DT Next', category: 'Regional News (Tamil Nadu)', tier: 2 },
  { domain: 'eenadu.net', name: 'Eenadu', category: 'Regional News (AP / Telangana)', tier: 2 },
  { domain: 'sakshi.com', name: 'Sakshi', category: 'Regional News (AP / Telangana)', tier: 2 },
  { domain: 'andhrajyothy.com', name: 'Andhra Jyothy', category: 'Regional News (AP / Telangana)', tier: 2 },
  { domain: 'prajavani.net', name: 'Prajavani', category: 'Regional News (Karnataka)', tier: 2 },
  { domain: 'vijaykarnataka.com', name: 'Vijay Karnataka', category: 'Regional News (Karnataka)', tier: 2 },
  { domain: 'udayavani.com', name: 'Udayavani', category: 'Regional News (Karnataka)', tier: 2 },
  { domain: 'manoramaonline.com', name: 'Malayala Manorama', category: 'Regional News (Kerala)', tier: 2 },
  { domain: 'mathrubhumi.com', name: 'Mathrubhumi', category: 'Regional News (Kerala)', tier: 2 },
  { domain: 'anandabazar.com', name: 'Anandabazar Patrika', category: 'Regional News (West Bengal)', tier: 2 },
  { domain: 'eisamay.com', name: 'Ei Samay', category: 'Regional News (West Bengal)', tier: 2 },
  { domain: 'sambad.in', name: 'Sambad', category: 'Regional News (Odisha)', tier: 2 },
  { domain: 'dharitri.com', name: 'Dharitri', category: 'Regional News (Odisha)', tier: 2 },
  { domain: 'odishatv.in', name: 'Odisha TV', category: 'Regional News (Odisha)', tier: 2 },
  { domain: 'assamtribune.com', name: 'The Assam Tribune', category: 'Regional News (Assam & NE)', tier: 2 },
  { domain: 'sentinelassam.com', name: 'The Sentinel Assam', category: 'Regional News (Assam & NE)', tier: 2 },
  { domain: 'nenow.in', name: 'Northeast Now', category: 'Regional News (North-East)', tier: 2 },
  { domain: 'eastmojo.com', name: 'EastMojo', category: 'Regional News (North-East)', tier: 2 },
  { domain: 'morungexpress.com', name: 'The Morung Express', category: 'Regional News (Nagaland)', tier: 2 },
  { domain: 'theshillongtimes.com', name: 'The Shillong Times', category: 'Regional News (Meghalaya)', tier: 2 },
  { domain: 'arunachaltimes.in', name: 'The Arunachal Times', category: 'Regional News (Arunachal)', tier: 2 },
  { domain: 'greaterkashmir.com', name: 'Greater Kashmir', category: 'Regional News (J&K)', tier: 2 },
  { domain: 'dailyexcelsior.com', name: 'Daily Excelsior', category: 'Regional News (J&K)', tier: 2 },
  { domain: 'heraldgoa.in', name: 'O Heraldo', category: 'Regional News (Goa)', tier: 2 },
  { domain: 'navhindtimes.in', name: 'The Navhind Times', category: 'Regional News (Goa)', tier: 2 },
  { domain: 'aajtak.in', name: 'Aaj Tak', category: 'Reputable News (Hindi)', tier: 2 },
  { domain: 'abplive.com', name: 'ABP News', category: 'Reputable News (India)', tier: 2 },
  { domain: 'aljazeera.com', name: 'Al Jazeera', category: 'Reputable News', tier: 2 },
  { domain: 'forbes.com', name: 'Forbes', category: 'Reputable News', tier: 2 },
  { domain: 'time.com', name: 'TIME', category: 'Reputable News', tier: 2 },
];

export const SATIRE_DOMAINS = [
  { domain: 'theonion.com', name: 'The Onion' },
  { domain: 'babylonbee.com', name: 'The Babylon Bee' },
  { domain: 'clickhole.com', name: 'ClickHole' },
  { domain: 'waterfordwhispersnews.com', name: 'Waterford Whispers News' },
  { domain: 'newsthump.com', name: 'NewsThump' },
  { domain: 'thedailymash.co.uk', name: 'The Daily Mash' },
  { domain: 'borowitz', name: 'The Borowitz Report' },
];

export const TRUSTED_PUBLISHER_NAMES = [
  'reuters',
  'associated press',
  'ap news',
  'bbc',
  'npr',
  'pbs',
  'snopes',
  'politifact',
  'factcheck.org',
  'full fact',
  'afp fact check',
  'alt news',
  'boom',
  'factly',
  'vishvas news',
  'pib',
  'lead stories',
  'new york times',
  'washington post',
  'the guardian',
  'wall street journal',
  'bloomberg',
  'who',
  'cdc',
  'mayo clinic',
  'nhs',
  'nasa',
  'the hindu',
  'indian express',
  'ndtv',
  'hindustan times',
  'times of india',
  'abc news',
  'cbs news',
  'nbc news',
  'usa today',
  'cbc',
  'dw',
  'deutsche welle',
  'france 24',
  'al jazeera',
  'scientific american',
  'nature',
  'theprint',
];

export function classifyDomain(urlOrHost = '') {
  try {
    const clean = urlOrHost.includes('://') ? new URL(urlOrHost).hostname : urlOrHost;
    const host = clean.toLowerCase().replace(/^www\./, '');

    for (const sat of SATIRE_DOMAINS) {
      if (host === sat.domain || host.endsWith('.' + sat.domain) || host.includes(sat.domain)) {
        return { trusted: false, satire: true, name: sat.name, category: 'Satire / Parody', tier: 0 };
      }
    }

    for (const src of TRUSTED_SOURCES) {
      if (host === src.domain || host.endsWith('.' + src.domain)) {
        return { trusted: true, satire: false, ...src };
      }
    }

    if (
      host.endsWith('.gov') ||
      host.endsWith('.gov.in') ||
      host.endsWith('.nic.in') ||
      host.endsWith('.gov.uk') ||
      host.endsWith('.edu')
    ) {
      return {
        trusted: true,
        satire: false,
        domain: host,
        name: host,
        category: 'Government / Educational',
        tier: 1,
      };
    }

    return { trusted: false, satire: false, domain: host, name: host, category: 'Unverified Website', tier: 3 };
  } catch {
    return { trusted: false, satire: false, domain: '', name: 'Unknown', category: 'Unknown', tier: 3 };
  }
}

export function classifyPublisherName(publisherName = '') {
  const lower = publisherName.toLowerCase();
  if (!lower) return null;

  for (const sat of SATIRE_DOMAINS) {
    if (lower.includes(sat.name.toLowerCase())) {
      return { trusted: false, satire: true, name: publisherName, category: 'Satire / Parody', tier: 0 };
    }
  }

  for (const src of TRUSTED_SOURCES) {
    if (lower.includes(src.name.toLowerCase()) || lower.includes(src.domain.split('.')[0])) {
      // Avoid accidental tiny substring hits like "dw" inside "hardwood"
      if (src.domain.split('.')[0].length <= 3) {
        const regex = new RegExp(`\\b${src.domain.split('.')[0]}\\b`, 'i');
        if (!regex.test(lower) && !lower.includes(src.name.toLowerCase())) continue;
      }
      return { trusted: true, satire: false, ...src, matchedPublisher: publisherName };
    }
  }

  if (/fact[\s-]?check/i.test(lower)) {
    return { trusted: true, satire: false, name: publisherName, category: 'Fact-Checker', tier: 1 };
  }

  return null;
}
