
import React from 'react';

function App() {
  const services = [
    {
      icon: '🎨',
      title: 'Digital Flyers',
      description: 'Professional digital flyers and posters for your business.'
    },
    {
      icon: '📱',
      title: 'Social Media Ads',
      description: 'Creative advertisements for Facebook, Instagram and TikTok.'
    },
    {
      icon: '🚀',
      title: 'Business Promotion',
      description: 'Promote your business and reach more customers.'
    },
    {
      icon: '✨',
      title: 'Branding & Design',
      description: 'Build a strong and memorable business identity.'
    }
  ];

  return (
    <div className="app">
      <header className="navbar">
        <h2>EF STUDIO</h2>
        <a href="#services">Our Services</a>
      </header>

      <main>
        <section className="hero">
          <p className="tagline">YOUR BRAND. OUR CREATIVITY.</p>

          <h1>
            ELECTRONIC
            <span> FLYER STUDIO</span>
          </h1>

          <p>
            Powerful digital designs and online marketing
            solutions to grow your business.
          </p>

          <a
            className="order-button"
            href="https://wa.me/27624068252"
            target="_blank"
            rel="noreferrer"
          >
            ORDER ON WHATSAPP
          </a>
        </section>

        <section id="services" className="services">
          <h2>OUR CREATIVE SERVICES</h2>

          <div className="service-grid">
            {services.map((service, index) => (
              <div className="service-card" key={index}>
                <div className="service-icon">
                  {service.icon}
                </div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
            ))}
          </div>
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
