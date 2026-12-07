import { X } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  region: string;
  onRegionChange: (region: string) => void;
  geminiApiKey: string;
  onGeminiApiKeyChange: (key: string) => void;
}

export function SettingsModal({
  open,
  onClose,
  region,
  onRegionChange,
  geminiApiKey,
  onGeminiApiKeyChange,
}: SettingsModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="modal-card">
        <div className="modal-header">
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Settings</h2>
          <button type="button" className="icon-pill-btn" onClick={onClose} aria-label="Close settings">
            <X size={18} /> Close
          </button>
        </div>

        <div style={{ marginBottom: 18 }}>
          <label className="field-label" htmlFor="region-select">
            News Region Priority
          </label>
          <select
            id="region-select"
            className="big-input"
            value={region}
            onChange={(e) => onRegionChange(e.target.value)}
          >
            <option value="global">Global &amp; US News (Reuters, AP, BBC, Snopes)</option>
            <option value="in">India &amp; Global News (PIB Fact Check, Alt News, The Hindu, Reuters)</option>
          </select>
          <div style={{ fontSize: '0.88rem', color: '#526071', marginTop: 6 }}>
            Helps match local government alerts and regional fact-checkers faster.
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label className="field-label" htmlFor="gemini-key-input">
            Optional: Gemini API Key (for spoken audio in uploaded videos)
          </label>
          <input
            id="gemini-key-input"
            type="password"
            className="big-input"
            placeholder="AIza... (optional — app works without a key)"
            value={geminiApiKey}
            onChange={(e) => onGeminiApiKeyChange(e.target.value)}
          />
          <div style={{ fontSize: '0.88rem', color: '#526071', marginTop: 6 }}>
            VeriFamily works out of the box with zero keys. Adding an optional free Google Gemini key lets it also
            listen to spoken audio inside uploaded WhatsApp videos without captions. Stored only in your browser.
          </div>
        </div>

        <button type="button" className="primary-cta" style={{ width: '100%' }} onClick={onClose}>
          Save &amp; Done
        </button>
      </div>
    </div>
  );
}
