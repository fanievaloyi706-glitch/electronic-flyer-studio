
import React from 'react';
import FlyerEditor from './FlyerEditor';

const services = [
  {
    icon: '01',
    title: 'Digital Flyers & Posters',
    description: 'Scroll-stopping campaign designs built to turn attention into action.'
  },
  {
    icon: '02',
    title: 'Social Media Advertising',
    description: 'Platform-ready content for Facebook, Instagram, TikTok and LinkedIn.'
  },
  {
    icon: '03',
    title: 'Business Promotion',
    description: 'Strategic campaign creative that puts your products in the spotlight.'
  },
  {
    icon: '04',
    title: 'Branding & Graphic Design',
    description: 'Distinctive visual identities that make every touchpoint feel consistent.'
  },
  {
    icon: '05',
    title: 'Online Marketing',
    description: 'Clear, focused growth plans to help your business reach the right people.'
  }
];

const aiServices = [
  'Social Media Advertising',
  'Business Promotion',
  'Branding & Graphic Design',
  'Online Marketing'
];

function createMarketingContent(service, brief) {
  const project = brief.trim();

  return `YOUR MARKETING CAMPAIGN

SERVICE: ${service}

PROJECT:
${project}

ATTENTION-GRABBING HEADLINE:
Discover something extraordinary!

CAMPAIGN MESSAGE:
Looking for quality, value and professional service?
We are here to help you make the right choice.

SOCIAL MEDIA CAPTION:
Big ideas deserve great promotion!
Discover what we have to offer and take the next step today.

CALL TO ACTION:
Contact us today to find out more!

HASHTAGS:
#BusinessPromotion #DigitalMarketing #SmallBusiness #BrandGrowth

NEXT STEPS:
1. Add your business name.
2. Insert your actual product or service details.
3. Add your confirmed contact information.
4. Choose a suitable image and publish your campaign.

Note: This is a starter template. Personalise it with accurate business information before publishing.`;
}

function App() {
  const [showEditor, setShowEditor] = React.useState(false);
  const [showAssistant, setShowAssistant] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [selectedService, setSelectedService] = React.useState(
    'Social Media Advertising'
  );
  const [brief, setBrief] = React.useState('');
  const [aiResult, setAiResult] = React.useState('');

  const generateMarketingContent = () => {
    if (!brief.trim()) return;

    setAiResult(createMarketingContent(selectedService, brief));
  };

  if (showEditor) {
    return <FlyerEditor onBack={() => setShowEditor(false)} />;
  }

  if (showAssistant) {
    return (
      <div className="app">
        <header className="navbar">
          <a className="brand" href="#top">
            <span className="brand-mark">EF</span>
            <span>Electronic <b>Flyer Studio</b></span>
          </a>

          <button
            type="button"
            className="nav-cta"
            onClick={() => setShowAssistant(false)}
          >
            Back to Home
          </button>
        </header>

        <main style={{ maxWidth: '1000px', margin: '50px auto', padding: '25px' }}>
          <p className="eyebrow">EF MARKETING STUDIO</p>
          <h1>Marketing <em>Assistant.</em></h1>
          <p>Your creative partner for advertising, branding and business growth.</p>

          <h2>What would you like to create?</h2>

          <div className="service-grid">
            {aiServices.map(service => (
              <button
                key={service}
                type="button"
                className="service-card"
                onClick={() => {
                  setSelectedService(service);
                  setAiResult('');
                }}
                style={{
                  border: selectedService === service
                    ? '2px solid #168cff'
                    : '1px solid #444',
                  background: '#151515',
                  color: 'white',
                  textAlign: 'left',
                  cursor: 'pointer'
                }}
              >
                <h3>{service}</h3>
              </button>
            ))}
          </div>

          <h2>Describe your project</h2>
          <p>Selected service: <strong>{selectedService}</strong></p>

          <textarea
            value={brief}
            onChange={event => {
              setBrief(event.target.value);
              setAiResult('');
            }}
            placeholder="Describe your business, product or campaign..."
            rows={6}
            style={{
              width: '100%',
              padding: '18px',
              boxSizing: 'border-box',
              borderRadius: '12px',
              background: '#151515',
              color: 'white',
              border: '1px solid #168cff',
              fontSize: '16px'
            }}
          />

          <button
            type="button"
            className="primary-button"
            disabled={!brief.trim()}
            onClick={generateMarketingContent}
            style={{ marginTop: '20px' }}
          >
            Create marketing content ↗
          </button>

          {aiResult && (
            <div style={{
              marginTop: '25px',
              padding: '20px',
              border: '1px solid #168cff',
              borderRadius: '12px',
              background: '#151515',
              color: 'white'
            }}>
              <h2>Your Marketing Content</h2>
              <pre style={{
                whiteSpace: 'pre-wrap',
                fontFamily: 'inherit',
                lineHeight: '1.7'
              }}>
                {aiResult}
              </pre>

              <button
                type="button"
                className="primary-button"
                onClick={() => navigator.clipboard.writeText(aiResult)}
              >
                Copy marketing content
              </button>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#top">
          <span className="brand-mark">EF</span>
          <span>Electronic <b>Flyer Studio</b></span>
        </a>

        <button
          className="menu-button"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span />
          <span />
        </button>

        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#process" onClick={() => setMenuOpen(false)}>How it works</a>

          <button
            className="nav-cta"
            type="button"
            onClick={() => setShowAssistant(true)}
          >
            Marketing Assistant
          </button>

          <button
            className="nav-cta"
            type="button"
            onClick={() => setShowEditor(true)}
          >
            Open studio
          </button>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span /> Creative marketing studio</p>
            <h1>Ideas made <em>visible.</em></h1>

            <p className="hero-description">
              Strategic design for brands ready to be seen.
              We turn your vision into digital campaigns that feel sharp,
              original and impossible to ignore.
            </p>

            <div className="hero-actions">
              <button className="primary-button" onClick={() => setShowEditor(true)}>
                Start creating ↗
              </button>

              <button className="primary-button" onClick={() => setShowAssistant(true)}>
                Marketing assistant ↗
              </button>

              <a className="text-link" href="#services">Explore services ↓</a>
            </div>
          </div>

          <div className="hero-art">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />

            <div className="poster-card">
              <div className="poster-top">
                <span>NEW COLLECTION</span>
                <span>2026</span>
              </div>
              <div className="poster-word">MAKE</div>
              <div className="poster-word offset">NOISE.</div>
              <div className="poster-disc"><div className="disc-shine" /></div>
              <div className="poster-footer">
                <span>Digital campaign</span>
                <strong>EF / 01</strong>
              </div>
            </div>

            <div className="art-label label-one">Brand strategy</div>
            <div className="art-label label-two">Digital design</div>
          </div>
        </section>

        <section className="trust-strip">
          <span>Branding</span><i />
          <span>Social media</span><i />
          <span>Advertising</span><i />
          <span>Campaign strategy</span>
        </section>

        <section id="services" className="services-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span /> What we do</p>
              <h2>Built for your <em>next move.</em></h2>
            </div>
            <p>From a first impression to a full campaign, every piece is made with purpose.</p>
          </div>

          <div className="service-grid">
            {services.map(service => (
              <div className="service-card" key={service.title}>
                <span className="service-number">{service.icon}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>

                <a
                  className="service-link"
                  href={`https://wa.me/27624068252?text=${encodeURIComponent(
                    'Hello Electronic Flyer Studio. I am interested in ' + service.title
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Get started ↗
                </a>
              </div>
            ))}
          </div>
        </section>

        <section id="process" className="process-section">
          <p className="eyebrow"><span /> How it works</p>

          <div className="process-grid">
            <article>
              <span>01</span>
              <h3>Share the brief</h3>
              <p>Tell us what you are launching, who it is for and what you want to achieve.</p>
            </article>

            <article>
              <span>02</span>
              <h3>We shape the idea</h3>
              <p>Develop a clear visual direction that fits your brand and goals.</p>
            </article>

            <article>
              <span>03</span>
              <h3>Launch with impact</h3>
              <p>Receive polished, ready-to-use creative built for the right channels.</p>
            </article>
          </div>
        </section>

        <section className="cta-section">
          <div>
            <p className="eyebrow light"><span /> Have a project in mind?</p>
            <h2>Let’s make it <em>matter.</em></h2>
          </div>

          <button className="primary-button dark" onClick={() => setShowEditor(true)}>
            Create a flyer ↗
          </button>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#top">
          <span className="brand-mark">EF</span>
          <span>Electronic <b>Flyer Studio</b></span>
        </a>

        <p>Creative advertising. Powerful branding.</p>

        <div className="footer-meta">
          <a href="https://wa.me/27624068252" target="_blank" rel="noreferrer">
            WhatsApp ↗
          </a>
          <span>© 2026 Electronic Flyer Studio</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
