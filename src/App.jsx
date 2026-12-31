
import { useEffect, useState } from 'react';
import FlyerEditor from './FlyerEditor';
import Auth from './Auth';
import { supabase } from './supabase';
import './style.css';

const SUPABASE_URL = 'https://cyiwigesulxlcjbkslkb.supabase.co';
const FUNCTION_NAME = 'src-EFCopilot-jsx';

const services = [
  'Digital Flyers & Posters',
  'Social Media Advertising',
  'Business Promotions',
  'Branding & Graphic Design',
  'Online Marketing'
];

function App() {
  const [session, setSession] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);

  const [selectedService, setSelectedService] = useState(services[0]);
  const [brief, setBrief] = useState('');
  const [businessName, setBusinessName] = useState('Electronic Flyer Studio');
  const [aiResult, setAiResult] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState('');

  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (mounted && !error) {
        setSession(data.session);
      }
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setSession(null);
    setShowAssistant(false);
    setShowEditor(false);
    setShowAuth(false);
  }

  async function generateMarketingContent() {
    if (!session) {
      setAiError('Please sign in to use the AI Marketing Assistant.');
      return;
    }

    if (!brief.trim()) {
      setAiError('Please describe the campaign you want to create.');
      return;
    }

    if (!anonKey) {
      setAiError('Missing VITE_SUPABASE_ANON_KEY environment variable.');
      return;
    }

    setIsGenerating(true);
    setAiError('');
    setAiResult('');

    const prompt = `
You are the professional marketing strategist for Electronic Flyer Studio.

Create a complete, persuasive marketing campaign using the client's brief.

BUSINESS NAME:
${businessName || 'YOUR BUSINESS'}

SERVICE:
${selectedService}

CLIENT'S CAMPAIGN BRIEF:
${brief}

Return the result using these exact headings:

BUSINESS NAME:
Use the business name supplied in the brief. If none is supplied, use YOUR BUSINESS.

ATTENTION-GRABBING HEADLINE:
Create a powerful headline that attracts attention.

CAMPAIGN MESSAGE:
Write a persuasive message that promotes the offer.

SOCIAL MEDIA CAPTION:
Write an engaging caption suitable for Facebook and Instagram.

CALL TO ACTION:
Give the customer a clear next step.

HASHTAGS:
Provide relevant marketing hashtags.

MARKETING RECOMMENDATIONS:
Give practical suggestions to improve campaign performance.

DESIGN DIRECTION:
Describe the recommended flyer design, layout, imagery and colours.
Include a suggested HEX colour in this format: #00AEEF.

Keep the content professional, creative and ready to use.
Do not invent prices, phone numbers, addresses or business facts.
`;

    try {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/${FUNCTION_NAME}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': anonKey,
            'Authorization': `Bearer ${session.access_token}`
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

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Supabase returned an unreadable response. HTTP ${response.status}.`
        );
      }

      if (!response.ok || data.error) {
        throw new Error(
          data.error || data.message ||
          `AI service error. HTTP ${response.status}.`
        );
      }

      if (!data.reply || typeof data.reply !== 'string') {
        throw new Error(
          'The function responded, but did not return a reply. We need to check its Edge Function code.'
        );
      }

      setAiResult(data.reply);

    } catch (error) {
      console.error('Marketing Assistant error:', error);

      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        setAiError(
          'Cannot reach the Supabase AI function. Check its deployment and CORS configuration.'
        );
      } else {
        setAiError(error.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setIsGenerating(false);
    }
  }

  function sendCampaignToEditor() {
    if (!aiResult) return;
    setShowAssistant(false);
    setShowEditor(true);
  }

  if (showAuth) {
    return (
      <Auth
        onBack={() => setShowAuth(false)}
        onAuthSuccess={(newSession) => {
          setSession(newSession);
          setShowAuth(false);
        }}
      />
    );
  }

  if (showEditor) {
    return (
      <FlyerEditor
        onBack={() => setShowEditor(false)}
        initialContent={aiResult}
      />
    );
  }

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#050914',
      color: '#f4f7ff',
      fontFamily: 'Arial, sans-serif',
      padding: '24px 16px'
    },
    container: {
      maxWidth: '1000px',
      margin: '0 auto'
    },
    header: {
      textAlign: 'center',
      padding: '35px 10px'
    },
    logo: {
      color: '#24baff',
      fontSize: 'clamp(25px, 5vw, 40px)',
      fontWeight: '900',
      letterSpacing: '1px'
    },
    subtitle: {
      color: '#aab8d0',
      letterSpacing: '3px',
      fontSize: '12px'
    },
    panel: {
      background: '#101b30',
      border: '1px solid #203958',
      borderRadius: '16px',
      padding: '24px',
      marginBottom: '22px'
    },
    heading: {
      color: '#31baff',
      marginTop: 0
    },
    button: {
      background: 'linear-gradient(135deg, #087ee8, #19c6ff)',
      color: '#ffffff',
      border: 'none',
      borderRadius: '9px',
      padding: '14px 22px',
      fontWeight: 'bold',
      cursor: 'pointer',
      width: '100%',
      marginTop: '12px'
    },
    input: {
      width: '100%',
      boxSizing: 'border-box',
      padding: '13px',
      margin: '8px 0 18px',
      background: '#071020',
      color: '#ffffff',
      border: '1px solid #29466b',
      borderRadius: '8px',
      fontSize: '15px'
    },
    result: {
      whiteSpace: 'pre-wrap',
      lineHeight: '1.7',
      background: '#071020',
      padding: '18px',
      borderRadius: '10px',
      overflowWrap: 'anywhere'
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <header style={styles.header}>
          <div style={styles.logo}>
            ELECTRONIC FLYER STUDIO
          </div>
          <p style={styles.subtitle}>
            YOUR CREATIVE DIGITAL MARKETING PARTNER
          </p>
        </header>

        <section style={styles.panel}>
          {session ? (
            <>
              <h2 style={styles.heading}>Welcome to Electronic Flyer Studio</h2>
              <p>Signed in as: {session.user.email}</p>
              <button style={styles.button} onClick={handleLogout}>
                SIGN OUT
              </button>
            </>
          ) : (
            <>
              <h2 style={styles.heading}>Customer Account</h2>
              <p>Sign in or create an account to access your marketing tools.</p>
              <button
                style={styles.button}
                onClick={() => setShowAuth(true)}
              >
                CUSTOMER LOGIN / CREATE ACCOUNT
              </button>
            </>
          )}
        </section>

        {!showAssistant && (
          <>
            <section style={styles.panel}>
              <h1 style={styles.heading}>Grow Your Business Online</h1>
              <p>
                Powerful digital advertising, creative designs and
                professional marketing solutions that make your
                business stand out.
              </p>

              <button
                style={styles.button}
                onClick={() => setShowEditor(true)}
              >
                OPEN FLYER STUDIO
              </button>

              <button
                style={styles.button}
                onClick={() => setShowAssistant(true)}
              >
                OPEN AI MARKETING ASSISTANT
              </button>
            </section>

            <section style={styles.panel}>
              <h2 style={styles.heading}>Our Services</h2>

              {services.map((service, index) => (
                <div
                  key={service}
                  style={{
                    padding: '14px 4px',
                    borderBottom: '1px solid #263a56'
                  }}
                >
                  <strong style={{ color: '#24baff' }}>
                    {String(index + 1).padStart(2, '0')}.
                  </strong>{' '}
                  {service}
                </div>
              ))}
            </section>
          </>
        )}

        {showAssistant && (
          <section style={styles.panel}>
            <h2 style={styles.heading}>AI Marketing Assistant</h2>

            <p>
              Create professional advertising campaigns with
              your AI marketing assistant.
            </p>

            <label>Business name</label>
            <input
              style={styles.input}
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Enter business name"
            />

            <label>Select a service</label>
            <select
              style={styles.input}
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
            >
              {services.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>

            <label>Describe your campaign</label>
            <textarea
              style={{
                ...styles.input,
                minHeight: '130px',
                resize: 'vertical'
              }}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Describe the campaign you want to create..."
            />

            <button
              style={styles.button}
              onClick={generateMarketingContent}
              disabled={isGenerating}
            >
              {isGenerating ? 'CREATING CAMPAIGN...' : 'GENERATE CAMPAIGN'}
            </button>

            {aiError && (
              <p role="alert" style={{ color: '#ff7777', marginTop: '16px' }}>
                {aiError}
              </p>
            )}

            {aiResult && (
              <div style={{ marginTop: '25px' }}>
                <h3 style={styles.heading}>Your Generated Campaign</h3>

                <div style={styles.result}>
                  {aiResult}
                </div>

                <button
                  style={styles.button}
                  onClick={sendCampaignToEditor}
                >
                  TRANSFER CAMPAIGN TO FLYER EDITOR
                </button>

                <button
                  style={{
                    ...styles.button,
                    background: '#263a56'
                  }}
                  onClick={() => {
                    setAiResult('');
                    setAiError('');
                  }}
                >
                  CREATE ANOTHER CAMPAIGN
                </button>
              </div>
            )}

            <button
              style={{
                ...styles.button,
                background: '#263a56'
              }}
              onClick={() => setShowAssistant(false)}
            >
              BACK TO HOMEPAGE
            </button>
          </section>
        )}

        <section style={styles.panel}>
          <h2 style={styles.heading}>Contact Us</h2>
          <p>Ready to promote your business?</p>

          <a
            href="https://wa.me/27624068252"
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'block',
              textAlign: 'center',
              textDecoration: 'none',
              background: '#087ee8',
              color: '#ffffff',
              padding: '15px',
              borderRadius: '9px',
              fontWeight: 'bold'
            }}
          >
            ORDER ON WHATSAPP: 062 406 8252
          </a>
        </section>

        <footer style={{
          textAlign: 'center',
          color: '#8293ad',
          padding: '20px'
        }}>
          © 2026 Electronic Flyer Studio
        </footer>

      </div>
    </div>
  );
}

export default App;
