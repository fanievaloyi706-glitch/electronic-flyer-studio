
import React from 'react';
import FlyerEditor from './FlyerEditor';

const services = [
  {
    icon: '🎨',
    title: 'Digital Flyers & Posters',
    description: 'Create professional promotional flyers and posters.'
  },
  {
    icon: '📱',
    title: 'Social Media Advertising',
    description: 'Create advertising content for Facebook, Instagram and TikTok.'
  },
  {
    icon: '🚀',
    title: 'Business Promotion',
    description: 'Promote your business, products and services.'
  },
  {
    icon: '✨',
    title: 'Branding & Graphic Design',
    description: 'Create logos, business cards and professional brand identities.'
  },
  {
    icon: '📈',
    title: 'Online Marketing',
    description: 'Plan campaigns and grow your online presence.'
  }
];

function App() {
  const [showEditor, setShowEditor] = React.useState(false);

  if (showEditor) {
    return <FlyerEditor />;
  }

  return (
    <div className="app">

      <header className="navbar">
        <h2>EF STUDIO</h2>
        <a href="#services">Services</a>
      </header>

      <main>

        <section className="hero">
          <p className="tagline">
            YOUR BRAND. OUR CREATIVITY.
          </p>

          <h1>
            ELECTRONIC
            <span> FLYER STUDIO</span>
          </h1>

          <p>
            Your all-in-one creative platform for digital
            advertising, branding and online marketing.
          </p>

          <a className="order-button" href="#services">
            EXPLORE OUR SERVICES
          </a>
        </section>

        <section id="services" className="services">
          <h2>OUR MARKETING SOLUTIONS</h2>

          <div className="service-grid">
            {services.map((service) => (
              <div className="service-card" key={service.title}>
                <div className="service-icon">
                  {service.icon}
                </div>

                <h3>{service.title}</h3>

                <p>{service.description}</p>

                <a
                  className="service-link"
                  href={`https://wa.me/27624068252?text=${encodeURIComponent(
                    'Hello Electronic Flyer Studio. I am interested in ' +
                    service.title
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  GET STARTED →
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="creative-journey">

          <h2>YOUR CREATIVE JOURNEY STARTS HERE</h2>

          <p>
            Turn your ideas into powerful marketing designs.
            Let us help your business stand out.
          </p>

          <button
            onClick={() => setShowEditor(true)}
            style={{
              background: '#087bff',
              color: 'white',
              padding: '16px 28px',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              margin: '20px'
            }}
          >
            OPEN FLYER DESIGN STUDIO
          </button>

          <br />

          <a
            className="order-button"
            href="https://wa.me/27624068252"
            target="_blank"
            rel="noreferrer"
          >
            CONTACT OUR STUDIO
          </a>

        </section>

      </main>

      <footer>
        <h3>ELECTRONIC FLYER STUDIO</h3>
        <p>Creative advertising. Powerful branding.</p>
        <p>WhatsApp: 062 406 8252</p>
        <p>© 2026 Electronic Flyer Studio</p>
      </footer>

    </div>
  );
}

export default App;
