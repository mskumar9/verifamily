import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Film,
  History,
  Image as ImageIcon,
  Link2,
  MapPin,
  MessageSquareText,
  RotateCcw,
  SearchCheck,
  Settings,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type { AnalysisResponse, HistoryItem, InputTab } from './types';
import { INDIA_STATES_LIST, OCR_LANGUAGE_OPTIONS } from './indiaStates';
import { extractKeyframesAndOcrFromVideo, extractTextFromImageFile } from './utils/mediaOcr';
import { VerdictResult } from './components/VerdictResult';
import { SettingsModal } from './components/SettingsModal';

const EXAMPLES = [
  {
    label: 'WhatsApp Cure Hoax',
    tab: 'text' as InputTab,
    value:
      'URGENT WARNING!! Doctors in Japan confirmed drinking hot lemon water with baking soda 100% cures cancer and kills all viruses in 4 days. Big pharma is hiding this! Forward this to all family groups before it gets deleted!!!',
  },
  {
    label: 'Free Subsidy Scam',
    tab: 'text' as InputTab,
    value:
      'Congratulations! Government has announced free laptop and $500 subsidy for all citizens. Claim your prize now before tonight by clicking bit.ly/claim-free-bonus and entering your bank OTP. Share to 10 groups!',
  },
  {
    label: 'India KYC / Challan Scam',
    tab: 'text' as InputTab,
    value:
      'Dear customer, your electricity will be disconnected tonight in Maharashtra at 9:30 PM because your previous bill was not updated. Also update your Aadhaar KYC or download e-challan.apk immediately!',
  },
  {
    label: 'తెలుగు (Telugu) Hoax',
    tab: 'text' as InputTab,
    value:
      'అత్యవసర హెచ్చరిక! రోజు ఉదయం వేడి నిమ్మరసం తాగితే క్యాన్సర్ 100% నయం అవుతుంది అని వైద్యులు చెప్పారు. ఈ మెసేజ్ అందరికీ వెంటనే ఫార్వర్డ్ చేయండి!',
  },
  {
    label: 'YouTube Video Check',
    tab: 'link' as InputTab,
    value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  {
    label: 'Real WHO / Health News',
    tab: 'text' as InputTab,
    value:
      'World Health Organization recommends getting at least 150 minutes of moderate physical activity per week for adults to support heart health.',
  },
];

const HISTORY_STORAGE_KEY = 'verifamily_history_v1';

export function App() {
  const [activeTab, setActiveTab] = useState<InputTab>('text');
  const [textInput, setTextInput] = useState('');
  const [linkInput, setLinkInput] = useState('');

  // Image state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');

  // Video state
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState('');
  const [videoFrames, setVideoFrames] = useState<string[]>([]);

  // Shared OCR / extra context
  const [ocrText, setOcrText] = useState('');
  const [ocrStatus, setOcrStatus] = useState('');
  const [userNote, setUserNote] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Settings
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [region, setRegion] = useState(() => localStorage.getItem('verifamily_region') || 'in');
  const [stateCode, setStateCode] = useState(() => localStorage.getItem('verifamily_state') || 'ALL');
  const [ocrLangChoice, setOcrLangChoice] = useState(() => localStorage.getItem('verifamily_ocrlang') || 'AUTO');
  const [geminiApiKey, setGeminiApiKey] = useState(() => localStorage.getItem('verifamily_gemini_key') || '');

  // Check state
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  // History
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('verifamily_region', region);
  }, [region]);

  useEffect(() => {
    localStorage.setItem('verifamily_state', stateCode);
  }, [stateCode]);

  useEffect(() => {
    localStorage.setItem('verifamily_ocrlang', ocrLangChoice);
  }, [ocrLangChoice]);

  const activeTessLang =
    ocrLangChoice !== 'AUTO'
      ? ocrLangChoice
      : INDIA_STATES_LIST.find((s) => s.code === stateCode)?.tessLang || 'eng';

  useEffect(() => {
    localStorage.setItem('verifamily_gemini_key', geminiApiKey);
  }, [geminiApiKey]);

  // Global screenshot paste (Ctrl+V)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            setActiveTab('image');
            handleImageSelected(file);
            e.preventDefault();
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  const handleImageSelected = async (file: File, overrideLang?: string) => {
    const langToUse = overrideLang || activeTessLang;
    setError('');
    setResult(null);
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    setOcrText('');
    setOcrStatus(
      langToUse !== 'eng'
        ? `Reading English + regional text (${langToUse.toUpperCase()}) from screenshot...`
        : 'Reading text from your screenshot...'
    );
    try {
      const extracted = await extractTextFromImageFile(
        file,
        (pct) => {
          setOcrStatus(`Reading text from screenshot (${pct}%)...`);
        },
        langToUse
      );
      setOcrText(extracted);
      setOcrStatus(
        extracted
          ? 'Text read from screenshot! You can review or edit it below before checking.'
          : 'No clear text was detected in this image. If the image is in Telugu/Hindi/another language, select that language above.'
      );
    } catch {
      setOcrStatus('Ready — we will also scan this image on our server.');
    }
  };

  const handleVideoSelected = async (file: File, overrideLang?: string) => {
    const langToUse = overrideLang || activeTessLang;
    setError('');
    setResult(null);
    setVideoFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
    setVideoFrames([]);
    setOcrText('');
    setOcrStatus('Scanning video frames for headlines or captions...');
    try {
      const { ocrText: extracted, framePreviews } = await extractKeyframesAndOcrFromVideo(
        file,
        (msg, pct) => {
          setOcrStatus(`${msg} (${pct}%)`);
        },
        langToUse
      );
      setVideoFrames(framePreviews);
      setOcrText(extracted);
      setOcrStatus(
        extracted
          ? 'Read text from video screens! You can also type anything spoken in the video below.'
          : 'Scanned video frames. If people speak claims without captions on screen, type a quick summary below.'
      );
    } catch {
      setOcrStatus('Video loaded. Add a short note of what the video claims if it has no on-screen text.');
    }
  };

  const handleOcrLanguageChange = (newLangChoice: string) => {
    setOcrLangChoice(newLangChoice);
    const resolvedLang =
      newLangChoice !== 'AUTO'
        ? newLangChoice
        : INDIA_STATES_LIST.find((s) => s.code === stateCode)?.tessLang || 'eng';
    if (activeTab === 'image' && imageFile) {
      handleImageSelected(imageFile, resolvedLang);
    } else if (activeTab === 'video' && videoFile) {
      handleVideoSelected(videoFile, resolvedLang);
    }
  };

  const saveToHistory = (res: AnalysisResponse, tab: InputTab, rawTitle: string) => {
    const item: HistoryItem = {
      id: `${Date.now()}`,
      title: rawTitle.slice(0, 75) || res.verdictLabel,
      inputType: tab,
      verdict: res.verdict,
      verdictLabel: res.verdictLabel,
      checkedAt: res.checkedAt,
      result: res,
    };
    const next = [item, ...history].slice(0, 6);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (activeTab === 'text' && !textInput.trim()) {
      setError('Please paste a message or question to check.');
      return;
    }
    if (activeTab === 'link' && !linkInput.trim()) {
      setError('Please paste a YouTube link or website link.');
      return;
    }
    if (activeTab === 'image' && !imageFile && !ocrText.trim() && !userNote.trim()) {
      setError('Please upload or paste a screenshot or photo.');
      return;
    }
    if (activeTab === 'video' && !videoFile && !ocrText.trim() && !userNote.trim()) {
      setError('Please upload a video file.');
      return;
    }

    setLoading(true);
    setLoadingStep('Reading content & checking trusted news sources...');

    try {
      const formData = new FormData();
      formData.append('inputType', activeTab);
      formData.append('region', stateCode === 'GLOBAL' ? 'global' : region);
      formData.append('stateCode', stateCode);
      formData.append('ocrLang', activeTessLang);
      if (geminiApiKey.trim()) {
        formData.append('geminiApiKey', geminiApiKey.trim());
      }

      if (activeTab === 'text') {
        formData.append('text', textInput.trim());
      } else if (activeTab === 'link') {
        formData.append('url', linkInput.trim());
        if (userNote.trim()) formData.append('text', userNote.trim());
      } else if (activeTab === 'image') {
        if (imageFile) formData.append('file', imageFile);
        if (ocrText.trim()) formData.append('ocrText', ocrText.trim());
        if (userNote.trim()) formData.append('text', userNote.trim());
      } else if (activeTab === 'video') {
        if (videoFile && videoFile.size <= 15 * 1024 * 1024) {
          formData.append('file', videoFile);
        }
        if (ocrText.trim()) formData.append('ocrText', ocrText.trim());
        if (userNote.trim()) formData.append('text', userNote.trim());
      }

      const timer = setTimeout(() => {
        setLoadingStep('Checking Indian regional news, PIB/AltNews, Reuters, AP, BBC & Snopes...');
      }, 1400);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      clearTimeout(timer);
      const data = await response.json();

      if (!response.ok || data.error) {
        setError(data.error || 'Could not complete check. Please try again.');
        return;
      }

      setResult(data);
      const titleForHistory =
        data.extractedPreview?.youtube?.title ||
        data.extractedPreview?.link?.title ||
        textInput.trim() ||
        linkInput.trim() ||
        ocrText.trim() ||
        userNote.trim() ||
        'Media Check';
      saveToHistory(data, activeTab, titleForHistory);

      setTimeout(() => {
        document.getElementById('verdict-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch {
      setError('Could not reach the fact-check server. Make sure the app server is running.');
    } finally {
      setLoading(false);
      setLoadingStep('');
    }
  };

  const handleReset = () => {
    setTextInput('');
    setLinkInput('');
    setImageFile(null);
    setImagePreviewUrl('');
    setVideoFile(null);
    setVideoPreviewUrl('');
    setVideoFrames([]);
    setOcrText('');
    setOcrStatus('');
    setUserNote('');
    setError('');
    setResult(null);
  };

  const applyExample = (ex: (typeof EXAMPLES)[number]) => {
    setError('');
    setResult(null);
    setActiveTab(ex.tab);
    if (ex.tab === 'text') setTextInput(ex.value);
    if (ex.tab === 'link') setLinkInput(ex.value);
  };

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-icon">
              <ShieldCheck size={26} />
            </div>
            <div>
              <div className="brand-title">VeriFamily</div>
              <div className="brand-subtitle">Simple Fact Checker for Parents &amp; Families</div>
            </div>
          </div>

          <div className="topbar-actions">
            <button type="button" className="icon-pill-btn" onClick={() => setSettingsOpen(true)}>
              <Settings size={17} />
              Settings
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        <div className="hero-header">
          <h1>Is That Video or Message Real?</h1>
          <p>
            Paste a YouTube link, WhatsApp message, website link, or upload a photo or video. We check it against
            trusted news and fact-checking websites and explain it simply.
          </p>
        </div>

        {/* Main Checker Card */}
        <form className="checker-card" onSubmit={handleSubmit}>
          <div className="tab-grid" role="tablist" aria-label="Choose what you want to check">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'text'}
              className={`tab-btn ${activeTab === 'text' ? 'active' : ''}`}
              onClick={() => setActiveTab('text')}
            >
              <MessageSquareText size={24} />
              <span>Message</span>
              <span className="tab-sub">WhatsApp / Text</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'link'}
              className={`tab-btn ${activeTab === 'link' ? 'active' : ''}`}
              onClick={() => setActiveTab('link')}
            >
              <Link2 size={24} />
              <span>YouTube / Link</span>
              <span className="tab-sub">Video or Website</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'image'}
              className={`tab-btn ${activeTab === 'image' ? 'active' : ''}`}
              onClick={() => setActiveTab('image')}
            >
              <ImageIcon size={24} />
              <span>Photo</span>
              <span className="tab-sub">Screenshot / Image</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'video'}
              className={`tab-btn ${activeTab === 'video' ? 'active' : ''}`}
              onClick={() => setActiveTab('video')}
            >
              <Film size={24} />
              <span>Video File</span>
              <span className="tab-sub">Forwarded Video</span>
            </button>
          </div>

          {/* Tab 1: Text / WhatsApp */}
          {activeTab === 'text' && (
            <div>
              <label className="field-label" htmlFor="message-textarea">
                Paste the WhatsApp forward, text message, or claim here:
              </label>
              <textarea
                id="message-textarea"
                className="big-textarea"
                placeholder="Example: 'Doctors say drinking lemon water cures...' or paste any YouTube link here too!"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
              />
            </div>
          )}

          {/* Tab 2: YouTube or Web Link */}
          {activeTab === 'link' && (
            <div>
              <label className="field-label" htmlFor="link-input">
                Paste the YouTube video link or website link:
              </label>
              <input
                id="link-input"
                type="url"
                className="big-input"
                placeholder="https://www.youtube.com/watch?v=... or https://..."
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
              />
              <div style={{ marginTop: 12 }}>
                <label className="field-label" htmlFor="link-note" style={{ fontSize: '0.92rem', color: '#526071' }}>
                  Optional: What did the video say? (helpful if the video has no captions)
                </label>
                <input
                  id="link-note"
                  type="text"
                  className="big-input"
                  placeholder="Optional note about a specific claim in the video..."
                  value={userNote}
                  onChange={(e) => setUserNote(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Tab 3: Photo / Screenshot */}
          {activeTab === 'image' && (
            <div>
              <div className="region-bar" style={{ marginTop: 0, marginBottom: 12 }}>
                <label className="region-bar-label" htmlFor="image-ocr-lang">
                  Text Language in Screenshot:
                </label>
                <select
                  id="image-ocr-lang"
                  className="region-select"
                  value={ocrLangChoice}
                  onChange={(e) => handleOcrLanguageChange(e.target.value)}
                >
                  {OCR_LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImageSelected(f);
                }}
              />
              <div
                className={`dropzone ${isDragging ? 'dragging' : ''}`}
                onClick={() => imageInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f && f.type.startsWith('image/')) handleImageSelected(f);
                }}
              >
                <Upload size={34} color="#1d4ed8" />
                <div className="dropzone-title">Click to choose a photo or screenshot</div>
                <div className="dropzone-hint">
                  You can also drag &amp; drop a file here, or press <strong>Ctrl+V</strong> to paste a screenshot!
                </div>
              </div>

              {imagePreviewUrl && (
                <div className="preview-box">
                  <div className="preview-media-row">
                    <img src={imagePreviewUrl} alt="Uploaded preview" className="preview-thumb" />
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>
                        {ocrStatus || 'Screenshot attached'}
                      </div>
                      <label className="field-label" htmlFor="image-ocr-text" style={{ fontSize: '0.9rem' }}>
                        Text found in your photo (you can fix typos if needed):
                      </label>
                      <textarea
                        id="image-ocr-text"
                        className="big-textarea"
                        style={{ minHeight: 92, fontSize: '0.95rem' }}
                        value={ocrText}
                        onChange={(e) => setOcrText(e.target.value)}
                        placeholder="Text read from the image will appear here..."
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Video File */}
          {activeTab === 'video' && (
            <div>
              <div className="region-bar" style={{ marginTop: 0, marginBottom: 12 }}>
                <label className="region-bar-label" htmlFor="video-ocr-lang">
                  Text Language in Video:
                </label>
                <select
                  id="video-ocr-lang"
                  className="region-select"
                  value={ocrLangChoice}
                  onChange={(e) => handleOcrLanguageChange(e.target.value)}
                >
                  {OCR_LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleVideoSelected(f);
                }}
              />
              <div
                className={`dropzone ${isDragging ? 'dragging' : ''}`}
                onClick={() => videoInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f && f.type.startsWith('video/')) handleVideoSelected(f);
                }}
              >
                <Film size={34} color="#1d4ed8" />
                <div className="dropzone-title">Click to upload a forwarded video (MP4, MOV, WebM)</div>
                <div className="dropzone-hint">
                  We automatically read headlines and text shown inside the video.
                </div>
              </div>

              {videoPreviewUrl && (
                <div className="preview-box">
                  <div className="preview-media-row">
                    <video src={videoPreviewUrl} controls className="preview-thumb" />
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>{ocrStatus}</div>
                      {videoFrames.length > 0 && (
                        <div className="frame-strip">
                          {videoFrames.map((src, i) => (
                            <img key={i} src={src} alt={`Video frame ${i + 1}`} />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ marginTop: 12 }}>
                    <label className="field-label" htmlFor="video-ocr-text" style={{ fontSize: '0.9rem' }}>
                      Text seen in video + anything important spoken in the video:
                    </label>
                    <textarea
                      id="video-ocr-text"
                      className="big-textarea"
                      style={{ minHeight: 88, fontSize: '0.95rem' }}
                      value={ocrText}
                      onChange={(e) => setOcrText(e.target.value)}
                      placeholder="Headlines read from video frames appear here..."
                    />
                    <input
                      type="text"
                      className="big-input"
                      style={{ marginTop: 8, fontSize: '0.95rem' }}
                      placeholder="Optional: Type what the person in the video is claiming..."
                      value={userNote}
                      onChange={(e) => setUserNote(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* State / Regional Selector (All 28 Indian States & 8 UTs + Global) */}
          <div className="region-bar">
            <label className="region-bar-label" htmlFor="state-region-select">
              <MapPin size={18} color="#1d4ed8" />
              State / Region News Check:
            </label>
            <select
              id="state-region-select"
              className="region-select"
              value={stateCode}
              onChange={(e) => setStateCode(e.target.value)}
            >
              <option value="ALL">All India &amp; Global (Auto-detect State &amp; Language)</option>
              <option value="GLOBAL">Global Only (US / UK / International)</option>
              <optgroup label="Indian States (28)">
                {INDIA_STATES_LIST.filter((s) => s.type === 'State').map((st) => (
                  <option key={st.code} value={st.code}>
                    {st.name} ({st.langLabel === 'English' ? 'English & Regional' : `${st.langLabel} & English`})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Union Territories (8)">
                {INDIA_STATES_LIST.filter((s) => s.type === 'Union Territory').map((ut) => (
                  <option key={ut.code} value={ut.code}>
                    {ut.name} ({ut.langLabel === 'English' ? 'English & Regional' : `${ut.langLabel} & English`})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Quick Examples */}
          <div className="examples-row">
            <span className="examples-label">Try an example:</span>
            {EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                className="example-chip"
                onClick={() => applyExample(ex)}
              >
                {ex.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="error-banner" role="alert">
              <AlertCircle size={20} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <div className="submit-row">
            <button type="submit" className="primary-cta" disabled={loading}>
              <SearchCheck size={22} />
              {loading ? 'Checking Trusted News...' : 'Check If This Is Real'}
            </button>
            <button type="button" className="secondary-btn" onClick={handleReset} disabled={loading}>
              <RotateCcw size={18} />
              Clear
            </button>
          </div>
        </form>

        {/* Loading Card */}
        {loading && (
          <div className="loading-card" aria-live="polite">
            <div className="spinner" />
            <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Checking multiple trusted news sources...</div>
            <div style={{ color: '#526071', marginTop: 4 }}>{loadingStep}</div>
          </div>
        )}

        {/* Result */}
        {result && !loading && <VerdictResult result={result} />}

        {/* Recent Checks */}
        {history.length > 0 && (
          <section className="history-section">
            <h3 className="section-title">
              <History size={20} color="#526071" />
              Your Recent Checks
            </h3>
            <div className="history-list">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="history-item"
                  onClick={() => {
                    setResult(item.result);
                    setTimeout(() => {
                      document.getElementById('verdict-results')?.scrollIntoView({ behavior: 'smooth' });
                    }, 50);
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#1d4ed8', marginBottom: 4 }}>
                    {item.verdictLabel}
                  </div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '0.95rem',
                      color: '#1b2432',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#526071', marginTop: 4 }}>
                    {new Date(item.checkedAt).toLocaleString()}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        region={region}
        onRegionChange={setRegion}
        geminiApiKey={geminiApiKey}
        onGeminiApiKeyChange={setGeminiApiKey}
      />
    </div>
  );
}

export default App;
