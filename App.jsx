
import { useState } from 'react';
import './style.css';

const SUPABASE_URL =
  'https://cyiwigesulxlcjbkslkb.supabase.co';

const FUNCTION_NAME = 'src-EFCopilot-jsx';

const services = [
  'Digital Flyers & Posters',
  'Social Media Advertising',
  'Business Promotions',
  'Branding & Graphic Design',
  'Online Marketing'
];

const css = `
* { box-sizing: border-box; }
body {
  margin: 0;
  background: #070b14;
  color: #fff;
  font-family: Arial, sans-serif;
}
.app { min-height: 100vh; }
header {
  text-align: center;
  padding: 35px 15px;
  background: linear-gradient(135deg,#071326,#102d57,#071326);
  border-bottom: 1px solid #167bff;
}
header h1 {
  color: #49a8ff;
  font-size: clamp(24px,5vw,38px);
  margin: 0 0 10px;
}
header p { color: #c5d9f5; }
main {
  width: min(900px,92%);
  margin: 30px auto;
}
h2 { color: #55aaff; }
.panel {
  background: #101a2b;
  border: 1px solid #1c4775;
  border-radius: 15px;
  padding: 22px;
  margin: 22px 0;
}
label {
  display: block;
  margin: 14px 0 7px;
  color: #b9d8ff;
}
input, select, textarea {
  width: 100%;
  padding: 13px;
  border-radius: 8px;
  border: 1px solid #315477;
  background: #07111f;
  color: white;
  font-size: 16px;
}
textarea { min-height: 100px; resize: vertical; }
button, .whatsapp {
  display: inline-block;
  border: 0;
  border-radius: 9px;
  padding: 13px 18px;
  margin-top: 15px;
  background: linear-gradient(90deg,#087cff,#00b9ff);
  color: white;
  font-weight: bold;
  cursor: pointer;
  text-decoration: none;
}
button:disabled { opacity: .6; }
.result {
  white-space: pre-wrap;
  line-height: 1.65;
  background: #07111f;
  padding: 16px;
  border-radius: 9px;
  overflow-wrap: anywhere;
}
.services {
  display: grid;
  grid-template-columns: repeat(auto-fit,minmax(190px,1fr));
  gap: 12px;
}
.service {
  padding: 18px;
  border: 1px solid #24558a;
  border-radius: 10px;
  background: #101a2b;
}
.small { color: #a8bdd5; font-size: 13px; }
.toggle {
  display: flex;
  gap: 10px;
  align-items: center;
}
.toggle input { width: auto; }
footer {
  text-align: center;
  padding: 25px;
  color: #9bb5d3;
}
`;

function makeFreeCampaign({
  business, service, offer, audience, platform, tone
}) {
  const name = business.trim() || 'Your Business';
  const deal = offer.trim() || 'Discover our latest offers';
  const target = audience.trim() || 'everyone';

  const headlines = {
    Professional: `GROW YOUR BUSINESS WITH ${name.toUpperCase()}`,
    Exciting: `🔥 BIG NEWS! ${name.toUpperCase()} IS HERE!`,
    Friendly: `Good things are happening at ${name}!`
  };

  const headline =
    headlines[tone] || headlines.Professional;

  const calls = {
    Facebook: 'Message us today and let us help you!',
    Instagram: 'DM us today! Let's get started.',
    TikTok: 'Follow us and contact us today!',
    Flyer: 'CONTACT US TODAY TO ORDER!'
  };

  const hashtags =
    '#SmallBusiness #BusinessGrowth #Promotion #ElectronicFlyerStudio';

  return `${headline}

${name} brings you ${service}!

${deal}

Created for ${target}, this is your opportunity to discover quality, creativity and value.

${calls[platform] || calls.Facebook}

${hashtags}

--- FLYER HEADLINE ---
${headline}

--- SHORT ADVERTISEMENT ---
${name} | ${deal}
${service}
Contact us today!`;
}

function App() {
  const [business, setBusiness] = useState('Electronic Flyer Studio');
  const [service, setService] = useState(services[0]);
  const [offer, setOffer] = useState('');
  const [audience, setAudience] = useState('');
  const [platform, setPlatform] = useState('Facebook');
  const [tone, setTone] = useState('Professional');
  const [usePaidAI, setUsePaidAI] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function generateCampaign() {
    setError('');
    setResult('');
    setLoading(true);

    const details = {
      business, service, offer, audience, platform, tone
    };

    try {
      if (usePaidAI) {
        const anonKey =
          import.meta.env.VITE_SUPABASE_ANON_KEY;

        if (!anonKey) {
          throw new Error(
            'Paid AI is not configured. Add your Supabase publishable key in your website environment settings, or switch to Free Mode.'
          );
        }

        const prompt = `Create a complete ${platform} marketing campaign.
Business: ${business}
Service: ${service}
Offer: ${offer}
Target audience: ${audience}
Tone: ${tone}
Include a headline, persuasive advertisement, call to action and hashtags.`;

        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/${FUNCTION_NAME}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: anonKey,
              Authorization: `Bearer ${anonKey}`
            },
            body: JSON.stringify({
              messages: [
                { role: 'user', content: prompt }
              ]
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || data.message ||
            'Paid AI request failed.'
          );
        }

        const answer =
          data.reply || data.content || data.message;

        if (!answer) {
          throw new Error(
            'The AI function did not return campaign text.'
          );
        }

        setResult(answer);
      } else {
        setResult(makeFreeCampaign(details));
      }
    } catch (err) {
      setError(
        `${err.message} You can switch to Free Mode and continue creating campaigns.`
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(result);
      alert('Campaign copied!');
    } catch {
      setError('Copy was unavailable. Please select and copy the text manually.');
    }
  }

  return (
    <div className="app">
      <style>{css}</style>

      <header>
        <h1>ELECTRONIC FLYER STUDIO</h1>
        <p>YOUR CREATIVE DIGITAL MARKETING PARTNER</p>
      </header>

      <main>
        <h2>Grow Your Business Online</h2>
        <p>
          Creative advertising solutions that make your
          brand stand out.
        </p>

        <section className="panel">
          <h2>AI Marketing Assistant</h2>
          <p>
            Create promotional campaigns and advertising
            content for your business.
          </p>

          <div className="toggle">
            <input
              type="checkbox"
              checked={usePaidAI}
              onChange={e => setUsePaidAI(e.target.checked)}
            />
            <label>
              Use paid OpenAI mode (optional)
            </label>
          </div>

          <p className="small">
            {usePaidAI
              ? 'Paid mode selected. API credits and server configuration are required.'
              : 'Free mode selected. No OpenAI API credits required.'}
          </p>

          <label>Business name</label>
          <input
            value={business}
            onChange={e => setBusiness(e.target.value)}
            placeholder="Enter business name"
          />

          <label>Marketing service</label>
          <select
            value={service}
            onChange={e => setService(e.target.value)}
          >
            {services.map(item => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <label>Special offer or promotion</label>
          <textarea
            value={offer}
            onChange={e => setOffer(e.target.value)}
            placeholder="Example: 20% discount on all designs"
          />

          <label>Target audience</label>
          <input
            value={audience}
            onChange={e => setAudience(e.target.value)}
            placeholder="Example: Small business owners"
          />

          <label>Advertising platform</label>
          <select
            value={platform}
            onChange={e => setPlatform(e.target.value)}
          >
            <option>Facebook</option>
            <option>Instagram</option>
            <option>TikTok</option>
            <option>Flyer</option>
          </select>

          <label>Writing style</label>
          <select
            value={tone}
            onChange={e => setTone(e.target.value)}
          >
            <option>Professional</option>
            <option>Exciting</option>
            <option>Friendly</option>
          </select>

          <button
            onClick={generateCampaign}
            disabled={loading}
          >
            {loading ? 'Creating...' : 'GENERATE CAMPAIGN'}
          </button>

          {error && (
            <p style={{ color: '#ff8585' }}>{error}</p>
          )}

          {result && (
            <div>
              <h3>Your Marketing Campaign</h3>
              <div className="result">{result}</div>
              <button onClick={copyResult}>
                COPY CAMPAIGN
              </button>
            </div>
          )}
        </section>

        <section className="panel">
          <h2>Our Services</h2>
          <div className="services">
            {services.map(item => (
              <div className="service" key={item}>
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Ready to Promote Your Business?</h2>
          <p>
            Contact Electronic Flyer Studio to order
            your next creative advertisement.
          </p>
          <a
            className="whatsapp"
            href="https://wa.me/27624068252"
            target="_blank"
            rel="noreferrer"
          >
            ORDER ON WHATSAPP
          </a>
        </section>
      </main>

      <footer>
        © 2026 Electronic Flyer Studio
      </footer>
    </div>
  );
}

export default App;
