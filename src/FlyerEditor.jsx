
import { useEffect, useRef, useState } from 'react';

const SUPABASE_URL =
  'https://cyiwigesulxlcjbkslkb.supabase.co';

function FlyerEditor({ onBack, initialContent = '' }) {
  const canvasRef = useRef(null);

  const [business, setBusiness] = useState('Electronic Flyer Studio');
  const [headline, setHeadline] = useState('SPECIAL OFFER!');
  const [details, setDetails] = useState('Amazing deals. Limited time only!');
  const [contact, setContact] = useState('Contact us today');
  const [color, setColor] = useState('#087bff');
  const [photo, setPhoto] = useState(null);

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);

  // Extract campaign sections safely.
  function getSection(content, heading, nextHeadings = []) {
    const escapeRegex = value =>
      value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const nextPattern = nextHeadings.length
      ? `(?=\\n\\s*(?:${nextHeadings.map(escapeRegex).join('|')})\\s*:?|$)`
      : '(?=$)';

    const pattern = new RegExp(
      `(?:^|\\n)\\s*${escapeRegex(heading)}\\s*:?\\s*([\\s\\S]*?)${nextPattern}`,
      'i'
    );

    const match = content.match(pattern);

    return match
      ? match[1].trim().replace(/^["']|["']$/g, '')
      : '';
  }

  // Receive campaign from Marketing Assistant.
  useEffect(() => {
    if (!initialContent) return;

    const businessName = getSection(
      initialContent,
      'BUSINESS NAME',
      ['ATTENTION-GRABBING HEADLINE']
    );

    const newHeadline = getSection(
      initialContent,
      'ATTENTION-GRABBING HEADLINE',
      ['CAMPAIGN MESSAGE']
    );

    const newDetails = getSection(
      initialContent,
      'CAMPAIGN MESSAGE',
      ['SOCIAL MEDIA CAPTION']
    );

    const newContact = getSection(
      initialContent,
      'CALL TO ACTION',
      ['HASHTAGS']
    );

    const designDirection = getSection(
      initialContent,
      'DESIGN DIRECTION'
    );

    if (businessName && businessName.toUpperCase() !== 'YOUR BUSINESS') {
      setBusiness(businessName);
    }

    if (newHeadline) setHeadline(newHeadline);
    if (newDetails) setDetails(newDetails);
    if (newContact) setContact(newContact);

    const hexColor = designDirection.match(/#[0-9a-fA-F]{6}/);

    if (hexColor) setColor(hexColor[0]);

    setAiReply('Campaign successfully transferred to your flyer editor.');
  }, [initialContent]);

  // Draw live flyer preview.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    const drawWrappedText = (text, x, y, maxWidth, lineHeight, font) => {
      ctx.font = font;

      const words = text.split(/\s+/);
      let line = '';
      let currentY = y;

      words.forEach(word => {
        const test = line ? `${line} ${word}` : word;

        if (ctx.measureText(test).width > maxWidth && line) {
          ctx.fillText(line, x, currentY);
          line = word;
          currentY += lineHeight;
        } else {
          line = test;
        }
      });

      if (line) ctx.fillText(line, x, currentY);

      return currentY + lineHeight;
    };

    const drawFlyer = () => {
      const gradient = ctx.createLinearGradient(0, 0, w, h);
      gradient.addColorStop(0, '#050914');
      gradient.addColorStop(1, color);

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.beginPath();
      ctx.arc(950, 120, 280, 0, Math.PI * 2);
      ctx.fill();

      // Business name.
      ctx.fillStyle = '#ffffff';
      drawWrappedText(
        business.toUpperCase(),
        65,
        110,
        950,
        65,
        'bold 52px Arial'
      );

      // Headline.
      ctx.fillStyle = '#ffffff';
      const headlineEnd = drawWrappedText(
        headline.toUpperCase(),
        65,
        290,
        950,
        115,
        'bold 105px Arial'
      );

      const drawText = () => {
        ctx.fillStyle = '#ffffff';

        const detailY = photo ? 1020 : Math.max(650, headlineEnd + 50);

        drawWrappedText(
          details,
          65,
          detailY,
          950,
          60,
          '42px Arial'
        );

        // Contact banner.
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
      };

      // Draw image before the text.
      if (photo) {
        const img = new Image();

        img.onload = () => {
          ctx.save();

          ctx.beginPath();

          if (ctx.roundRect) {
            ctx.roundRect(65, 450, 950, 480, 30);
          } else {
            ctx.rect(65, 450, 950, 480);
          }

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
          drawText();
        };

        img.onerror = drawText;
        img.src = photo;
      } else {
        drawText();
      }
    };

    drawFlyer();
  }, [business, headline, details, contact, color, photo]);

  // Generate flyer content with AI.
  async function generateWithChatGPT() {
    setAiError('');
    setAiReply('');
    setAiSuggestion(null);

    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!anonKey) {
      setAiError(
        'AI connection is not configured. Check your Netlify environment variable.'
      );
      return;
    }

    if (!aiPrompt.trim()) {
      setAiError('Please describe the flyer you want to create.');
      return;
    }

    setAiLoading(true);

    const prompt = `
You are the marketing designer for Electronic Flyer Studio.

Business: ${business}
Customer request: ${aiPrompt}
Existing contact details: ${contact}

Create professional flyer content.

Return ONLY valid JSON:
{
  "headline": "Short attention-grabbing headline",
  "details": "Promotional message",
  "contact": "Call to action",
  "color": "#087bff"
}

Do not invent prices, addresses, phone numbers or business facts.
Use a valid six-digit HEX colour.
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

      if (!response.ok || data.error) {
        throw new Error(data.error || 'AI generation failed.');
      }

      if (!data.reply) {
        throw new Error('The AI returned an empty response.');
      }

      const cleaned = data.reply
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .trim();

      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');

      if (start === -1 || end === -1) {
        throw new Error('The AI response could not be read.');
      }

      const result = JSON.parse(cleaned.slice(start, end + 1));

      if (!result.headline || !result.details || !result.contact) {
        throw new Error('The AI response is missing flyer content.');
      }

      setAiSuggestion(result);
      setAiReply('Your flyer content is ready!');

    } catch (error) {
      setAiError(error.message || 'Unable to connect to AI.');
    } finally {
      setAiLoading(false);
    }
  }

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
    setAiReply('AI content successfully applied to your flyer!');
  }

  function uploadPhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  }

  function downloadFlyer() {
    const canvas = canvasRef.current;
    if (!canvas) return;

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
          <span>Electronic <b>Flyer Studio</b></span>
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
            <p className="eyebrow"><span /> Flyer builder</p>
            <h1>Make it yours.</h1>
          </div>

          <div style={{
            padding: '18px',
            marginBottom: '22px',
            borderRadius: '16px',
            background: '#07172c',
            border: '1px solid #087bff',
            color: '#ffffff'
          }}>
            <h2 style={{ marginTop: 0, fontSize: '20px' }}>
              ✨ ChatGPT Flyer Assistant
            </h2>

            <p style={{ fontSize: '13px', lineHeight: 1.6 }}>
              Describe your promotion and let AI create your flyer content.
            </p>

            <textarea
              value={aiPrompt}
              onChange={e => setAiPrompt(e.target.value)}
              placeholder="Describe your business promotion..."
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
              <p role="alert" style={{ color: '#ff9b9b', fontSize: '13px' }}>
                {aiError}
              </p>
            )}

            {aiReply && (
              <p role="status" style={{ color: '#a8f0c6', fontSize: '13px' }}>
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
                  {photo ? 'Image selected' : 'PNG or JPG · Best 1200 × 1200'}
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

        <section className="preview-panel" aria-label="Live flyer preview">
          <div className="preview-toolbar">
            <span>Live preview</span>
            <span>1080 × 1350 px</span>
          </div>

          <div className="canvas-shell">
            <canvas ref={canvasRef} width="1080" height="1350" />
          </div>
        </section>
      </main>
    </div>
  );
}

export default FlyerEditor;
