export type InputTab = 'text' | 'link' | 'image' | 'video';

export type VerdictType = 'LIKELY_TRUE' | 'MISLEADING' | 'LIKELY_FAKE' | 'UNVERIFIED';

export interface RedFlag {
  id: string;
  label: string;
  detail: string;
  weight: number;
}

export interface SourceArticle {
  title: string;
  link: string;
  pubDate?: string;
  publisher: string;
  snippet?: string;
  trusted: boolean;
  satire?: boolean;
  category: string;
  tier?: number;
}

export interface ClaimAnalysis {
  claim: string;
  status: string;
  explanation: string;
  supportingArticles?: SourceArticle[];
}

export interface ExtractedPreview {
  type: string;
  youtube?: {
    videoId: string;
    title: string;
    channel: string;
    thumbnail: string;
    hasCaptions: boolean;
    captionLanguage?: string;
    durationSeconds: number;
    transcriptExcerpt: string;
  } | null;
  link?: {
    url: string;
    domain: string;
    siteName: string;
    domainCategory: string;
    domainTrusted: boolean;
    title: string;
    description: string;
  } | null;
  ocrExcerpt?: string;
  textExcerpt?: string;
}

export interface AnalysisResponse {
  verdict: VerdictType;
  verdictLabel: string;
  confidenceScore: number;
  simpleSummary: string;
  whatToDo: string;
  replyTemplate: string;
  claims: ClaimAnalysis[];
  redFlags: RedFlag[];
  trustedSources: SourceArticle[];
  extractedPreview: ExtractedPreview;
  searchQueryUsed: string;
  regionalContext?: {
    isIndiaRelated: boolean;
    stateName: string;
    stateCode: string;
    regionalLang: string;
  };
  usedAi: boolean;
  checkedAt: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  inputType: InputTab;
  verdict: VerdictType;
  verdictLabel: string;
  checkedAt: string;
  result: AnalysisResponse;
}
