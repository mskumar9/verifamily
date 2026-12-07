import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  HelpCircle,
  MessageCircleHeart,
  Newspaper,
  ShieldAlert,
  Youtube,
} from 'lucide-react';
import type { AnalysisResponse } from '../types';

interface VerdictResultProps {
  result: AnalysisResponse;
}

function getStatusBadgeClass(status: string) {
  const lower = status.toLowerCase();
  if (lower.includes('support') || lower.includes('true')) return 'supported';
  if (lower.includes('false') || lower.includes('debunk')) return 'debunked';
  if (lower.includes('mislead')) return 'misleading';
  return 'unconfirmed';
}

export function VerdictResult({ result }: VerdictResultProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyReply = async () => {
    try {
      await navigator.clipboard.writeText(result.replyTemplate);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const renderVerdictIcon = () => {
    switch (result.verdict) {
      case 'LIKELY_TRUE':
        return <CheckCircle2 size={32} color="#065f46" />;
      case 'MISLEADING':
        return <AlertTriangle size={32} color="#92400e" />;
      case 'LIKELY_FAKE':
        return <ShieldAlert size={32} color="#991b1b" />;
      default:
        return <HelpCircle size={32} color="#1e40af" />;
    }
  };

  return (
    <div className="result-wrapper" id="verdict-results">
      {/* 1. Big Plain-English Verdict */}
      <section className={`verdict-banner ${result.verdict}`} aria-live="polite">
        <div className="verdict-header">
          <div className="verdict-title-row">
            <div className="verdict-icon-badge">{renderVerdictIcon()}</div>
            <div>
              <div className="verdict-kicker">
                Fact Check Result {result.usedAi ? '• AI + News Verified' : '• Live News Verified'}
                {result.regionalContext?.stateName
                  ? ` • ${result.regionalContext.stateName} Regional Check`
                  : result.regionalContext?.isIndiaRelated
                  ? ' • India Regional & National Check'
                  : ''}
              </div>
              <h2 className="verdict-heading">{result.verdictLabel}</h2>
            </div>
          </div>
          <div className="confidence-pill">Confidence: {result.confidenceScore}%</div>
        </div>

        <p className="verdict-summary">{result.simpleSummary}</p>

        <div className="what-to-do-box">
          <strong>What you should do:</strong> {result.whatToDo}
        </div>
      </section>

      {/* 2. Copy-Ready Polite Reply for Family WhatsApp */}
      <section className="section-card">
        <h3 className="section-title">
          <MessageCircleHeart size={22} color="#0f766e" />
          Polite Reply You Can Send Back
        </h3>
        <div className="reply-box">
          <p className="reply-text">{result.replyTemplate}</p>
          <button type="button" className="copy-btn" onClick={handleCopyReply}>
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? 'Copied!' : 'Copy Reply'}
          </button>
        </div>
      </section>

      {/* 3. Specific Claims Checked (Great for YouTube Videos) */}
      {result.claims.length > 0 && (
        <section className="section-card">
          <h3 className="section-title">
            <FileText size={22} color="#1d4ed8" />
            Things Claimed &amp; What We Found
          </h3>
          {result.claims.map((item, idx) => (
            <div className="claim-item" key={idx}>
              <div className="claim-top">
                <div className="claim-quote">“{item.claim}”</div>
                <span className={`status-badge ${getStatusBadgeClass(item.status)}`}>{item.status}</span>
              </div>
              <p className="claim-explanation">{item.explanation}</p>
            </div>
          ))}
        </section>
      )}

      {/* 4. Warning Signs Detected */}
      {result.redFlags.length > 0 && (
        <section className="section-card">
          <h3 className="section-title">
            <ShieldAlert size={22} color="#b91c1c" />
            Warning Signs Found
          </h3>
          {result.redFlags.map((flag) => (
            <div className="flag-item" key={flag.id}>
              <AlertTriangle size={20} color="#b91c1c" style={{ flexShrink: 0, marginTop: 3 }} />
              <div>
                <strong>{flag.label}</strong>
                <div style={{ color: '#526071', fontSize: '0.95rem' }}>{flag.detail}</div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 5. Legitimate News & Fact-Check Sources */}
      <section className="section-card">
        <h3 className="section-title">
          <Newspaper size={22} color="#1d4ed8" />
          What Trusted News &amp; Fact-Checkers Say
        </h3>
        {result.trustedSources.length === 0 ? (
          <p style={{ margin: 0, color: '#526071' }}>
            We searched major trusted news agencies and fact-checkers for{' '}
            <strong>“{result.searchQueryUsed || 'this claim'}”</strong>, and did not find matching articles. If a
            forward claims huge breaking news that no real newspaper is reporting, treat it as suspicious.
          </p>
        ) : (
          <div className="sources-grid">
            {result.trustedSources.map((src, i) => (
              <a
                className="source-card"
                key={i}
                href={src.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div>
                  <div className="source-meta">
                    <span className="source-publisher">{src.publisher}</span>
                    <span
                      className={`source-badge ${
                        src.category.includes('Fact-Check')
                          ? 'factcheck'
                          : src.trusted
                          ? ''
                          : 'unverified'
                      }`}
                    >
                      {src.category}
                    </span>
                  </div>
                  <div className="source-headline" style={{ marginTop: 8 }}>
                    {src.title}
                  </div>
                </div>
                <div className="source-footer">
                  <span>{src.pubDate ? new Date(src.pubDate).toLocaleDateString() : 'Reference'}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    Read Source <ExternalLink size={14} />
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* 6. What We Read From Your Upload */}
      {(result.extractedPreview.youtube ||
        result.extractedPreview.link ||
        result.extractedPreview.ocrExcerpt) && (
        <section className="section-card">
          <h3 className="section-title">
            <Youtube size={22} color="#dc2626" />
            What We Read From Your Upload
          </h3>

          {result.extractedPreview.youtube && (
            <div className="yt-preview-card">
              <img
                src={result.extractedPreview.youtube.thumbnail}
                alt={result.extractedPreview.youtube.title || 'YouTube video thumbnail'}
                className="yt-thumb"
              />
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                  {result.extractedPreview.youtube.title || 'YouTube Video'}
                </div>
                <div style={{ color: '#526071', fontSize: '0.92rem', marginTop: 2 }}>
                  Channel: <strong>{result.extractedPreview.youtube.channel || 'Unknown'}</strong> •{' '}
                  {result.extractedPreview.youtube.hasCaptions
                    ? `Spoken captions read automatically${
                        result.extractedPreview.youtube.captionLanguage
                          ? ` (${result.extractedPreview.youtube.captionLanguage})`
                          : ''
                      }`
                    : 'No spoken captions available — checked title & description'}
                </div>
                {result.extractedPreview.youtube.transcriptExcerpt && (
                  <div className="transcript-box">
                    <strong>Excerpt from video:</strong> {result.extractedPreview.youtube.transcriptExcerpt}
                  </div>
                )}
              </div>
            </div>
          )}

          {result.extractedPreview.link && (
            <div>
              <div style={{ fontWeight: 700 }}>{result.extractedPreview.link.title || result.extractedPreview.link.url}</div>
              <div style={{ color: '#526071', fontSize: '0.92rem', marginTop: 4 }}>
                Website: <strong>{result.extractedPreview.link.domain}</strong> (
                {result.extractedPreview.link.domainCategory})
              </div>
              {result.extractedPreview.link.description && (
                <div className="transcript-box">{result.extractedPreview.link.description}</div>
              )}
            </div>
          )}

          {result.extractedPreview.ocrExcerpt && (
            <div style={{ marginTop: result.extractedPreview.youtube || result.extractedPreview.link ? 12 : 0 }}>
              <strong>Text read from your photo/video:</strong>
              <div className="transcript-box">{result.extractedPreview.ocrExcerpt}</div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
