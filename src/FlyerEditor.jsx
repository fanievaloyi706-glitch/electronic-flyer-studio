
import { useEffect, useRef, useState } from 'react';

const SUPABASE_URL =
  'https://cyiwigesulxlcjbkslkb.supabase.co';

function FlyerEditor({ onBack }) {
  const canvasRef = useRef(null);

  const [business, setBusiness] = useState('YOUR BUSINESS');
  const [headline, setHeadline] = useState('SPECIAL OFFER!');
  const [details, setDetails] = useState('Amazing deals. Limited time only!');
  const [contact, setContact] = useState('Contact us today');
  const [color, setColor] = useState('#087bff');
  const [photo, setPhoto] = useState(null);

  // ChatGPT assistant
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, '#050914');
    gradient.addColorStop(1, color);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.arc(950, 120, 280, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 52px Arial';
    ctx.fillText(business.toUpperCase().slice(0, 24), 65, 110);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 105px Arial';

    const words = headline.toUpperCase().split(' ');
    let line = '';
    let y = 290;

    words.forEach((word) => {
      const test = line + word + ' ';
      if (ctx.measureText(test).width > 950) {
        ctx.fillText(line, 65, y);
        line = word + ' ';
        y += 120;
      } else {
        line = test;
      }
    });

    ctx.fillText(line, 65, y);

    if (photo) {
      const img = new Image();

      img.onload = () => {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(65, 450, 950, 480, 30);
        ctx.clip();

        const scale = Math.max(
          950 / img.width,
          480 / img.height
        );

        const iw = img.width * scale;
        const ih = img.height * scale;

        ctx.drawImage(
          img,
          (950 - iw) / 2 + 65,
          (480 - ih) / 2 + 450,
          iw,
          ih
        );

        ctx.restore();
      };

      img.src = photo;
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = '42px Arial';

    const description = details.split(' ');
    let detailLine = '';
    let detailY = photo ? 1020 : 650;

    description.forEach((word) => {
      const test = detailLine + word + ' ';

      if (ctx.measureText(test).width > 930) {
        ctx.fillText(detailLine, 65, detailY);
        detailLine = word + ' ';
        detailY += 60;
      } else {
        detailLine = test;
      }
    });

    ctx.fillText(detailLine, 65, detailY);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(65, 1150, 950, 115);

    ctx.fillStyle = color;
    ctx.font = 'bold 42px Arial';
    ctx.fillText(contact.slice(0, 32), 95, 1220);

    ctx.fillStyle = '#ffffff';
    ctx.font = '28px Arial';
    ctx.fillText(
      'DESIGNED BY ELECTRONIC FLYER STUDIO',
      65,
      1320
    );

  }, [business, headline, details, contact, color, photo]);

  function uploadPhoto(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  }

  async function generateWithChatGPT() {
    setAiError('');
    setAiReply('');

    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!anonKey) {
      setAiError(
        'The AI connection is not configured. Please check the Netlify environment variable VITE_SUPABASE_ANON_KEY.'
      );
      return;
    }

    if (!aiPrompt.trim()) {
      setAiError('Please describe the flyer you want to create.');
      return;
    }

    setAiLoading(true);

    const prompt = `
You are the professional marketing assistant for Electronic Flyer Studio.

Create persuasive promotional copy for this flyer.

Business name: ${business}
Customer request: ${aiPrompt}
Existing contact details: ${contact}

Return ONLY valid JSON with these four fields:
{
  "headline": "A short attention-grabbing headline",
  "details": "Clear and persuasive promotional text",
  "contact": "A suitable call to action",
  "color": "#087bff"
}

Use a suitable six-digit HEX colour for the color field.
Keep the headline short enough for a flyer.
Do not invent phone numbers, addresses, prices or business facts.
`;

    try {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/ef-ai-copilot`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: anonKey,
            Authorization: `Bearer ${anonKey}`
          },
          body: JSON.stringify({
            messages: [
              {
                role: 'user',
                content: prompt
              }
            ]
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'The AI service could not complete your request.'
        );
      }

      const reply = data.reply;

      if (!reply || typeof reply !== 'string') {
        throw new Error(
          data.error || 'The AI returned an empty response.'
        );
      }

      let parsed;

      try {
        const cleaned = reply
          .replace(/```json/gi, '')
          .replace(/```/g, '')
          .trim();

        const start = cleaned.indexOf('{');
        const end = cleaned.lastIndexOf('}');

        if (start === -1 || end === -1) {
          throw new Error('No JSON found');
        }

        parsed = JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        throw new Error(
          'The AI response could not be read. Please try again.'
        );
      }

      if (!parsed.headline || !parsed.details || !parsed.contact) {
        throw new Error(
          'The AI response is missing some flyer content. Please try again.'
        );
      }

      setAiReply(
        'Your flyer content is ready! Select Apply to flyer to use it.'
      );

      setAiSuggestion(parsed);

    } catch (error) {
      setAiError(error.message || 'Something went wrong. Please try again.');
    } finally {
      setAiLoading(false);
    }
  }

  const [aiSuggestion, setAiSuggestion] = useState(null);

  function applyAiSuggestion() {
    if (!aiSuggestion) return;

    setHeadline(aiSuggestion.headline);
    setDetails(aiSuggestion.details);
    setContact(aiSuggestion.contact);

    if (
      typeof aiSuggestion.color === 'string' &&
      /^#[0-9a-fA-F]{6}$/.test(aiSuggestion.color)
    ) {
      setColor(aiSuggestion.color);
    }

    setAiSuggestion(null);
    setAiReply('Your AI content has been applied to the flyer.');
  }

  function downloadFlyer() {
    const canvas = canvasRef.current;
    const link = document.createElement('a');

    link.download = 'electronic-flyer.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  return (
    <div className="studio-page">
      <header className="studio-header">
        <button
          type="button"
          className="studio-back"
          onClick={onBack}
        >
          ← Back to studio
        </button>

        <a
          className="brand"
          href="/"
          aria-label="Electronic Flyer Studio home"
        >
          <span className="brand-mark">EF</span>
          <span>
            Electronic <b>Flyer Studio</b>
          </span>
        </a>

        <button
          type="button"
          className="download-button"
          onClick={downloadFlyer}
        >
          Download <span>↓</span>
        </button>
      </header>

      <main className="studio-workspace">
        <aside className="editor-panel">
          <div className="editor-heading">
            <p className="eyebrow">
              <span /> Flyer builder
            </p>
            <h1>Make it yours.</h1>
          </div>

          <div
            style={{
              padding: '18px',
              marginBottom: '22px',
              borderRadius: '16px',
              background: '#07172c',
              border: '1px solid #087bff',
              color: '#ffffff'
            }}
          >
            <h2 style={{ marginTop: 0, fontSize: '20px' }}>
              ✨ ChatGPT Flyer Assistant
            </h2>

            <p style={{ fontSize: '13px', lineHeight: 1.6 }}>
              Describe your promotion. ChatGPT will write
              professional flyer content for your business.
            </p>

            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Example: Create a flyer advertising a weekend clothing sale with exciting offers."
              rows="4"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '12px',
                borderRadius: '9px',
                border: '1px solid #49617e',
                background: '#ffffff',
                color: '#111827',
                font: 'inherit',
                marginBottom: '12px'
              }}
            />

            <button
              type="button"
              onClick={generateWithChatGPT}
              disabled={aiLoading}
              style={{
                width: '100%',
                padding: '13px',
                border: 0,
                borderRadius: '9px',
                background: '#087bff',
                color: '#ffffff',
                fontWeight: 'bold',
                cursor: aiLoading ? 'wait' : 'pointer',
                opacity: aiLoading ? 0.7 : 1
              }}
            >
              {aiLoading ? 'ChatGPT is creating...' : 'Generate with ChatGPT'}
            </button>

            {aiError && (
              <p
                role="alert"
                style={{ color: '#ff9b9b', fontSize: '13px' }}
              >
                {aiError}
              </p>
            )}

            {aiReply && (
              <p
                role="status"
                style={{ color: '#a8f0c6', fontSize: '13px' }}
              >
                {aiReply}
              </p>
            )}

            {aiSuggestion && (
              <button
                type="button"
                onClick={applyAiSuggestion}
                style={{
                  width: '100%',
                  marginTop: '8px',
                  padding: '13px',
                  border: 0,
                  borderRadius: '9px',
                  background: '#d4f64a',
                  color: '#07111f',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                Apply AI content to flyer
              </button>
            )}
          </div>

          <div className="editor-fields">
            <label>
              <span>Business name</span>
              <input
                value={business}
                onChange={e => setBusiness(e.target.value)}
                placeholder="Your business"
              />
            </label>

            <label>
              <span>Headline</span>
              <input
                value={headline}
                onChange={e => setHeadline(e.target.value)}
                placeholder="Special offer!"
              />
            </label>

            <label>
              <span>Promotion details</span>
              <textarea
                value={details}
                onChange={e => setDetails(e.target.value)}
                placeholder="Describe your offer"
                rows="4"
              />
            </label>

            <label>
              <span>Contact details</span>
              <input
                value={contact}
                onChange={e => setContact(e.target.value)}
                placeholder="Phone or website"
              />
            </label>

            <div className="editor-row">
              <label>
                <span>Accent colour</span>
                <span className="colour-control">
                  <input
                    type="color"
                    value={color}
                    onChange={e => setColor(e.target.value)}
                  />
                  <b>{color.toUpperCase()}</b>
                </span>
              </label>
            </div>

            <label className="upload-control">
              <span>Business photograph</span>

              <span className="upload-box">
                <b>{photo ? 'Change image' : 'Upload image'}</b>
                <small>
                  {photo
                    ? 'Image selected'
                    : 'PNG or JPG · Best 1200 × 1200'}
                </small>

                <input
                  type="file"
                  accept="image/*"
                  onChange={uploadPhoto}
                />
              </span>
            </label>
          </div>
        </aside>

        <section
          className="preview-panel"
          aria-label="Live flyer preview"
        >
          <div className="preview-toolbar">
            <span>Live preview</span>
            <span>1080 × 1350 px</span>
          </div>

          <div className="canvas-shell">
            <canvas
              ref={canvasRef}
              width="1080"
              height="1350"
            />
          </div>
        </section>
      </main>
    </div>
  );
}

export default FlyerEditor;
