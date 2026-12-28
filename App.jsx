
import './style.css';

function App() {
  return (
    <div className="app">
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

        <section className="services">
          <h3>Our Services</h3>
          <div>Digital Flyers & Posters</div>
          <div>Social Media Advertising</div>
          <div>Business Promotions</div>
          <div>Branding & Graphic Design</div>
        </section>

        <a
          className="whatsapp"
          href="https://wa.me/27624068252"
          target="_blank"
          rel="noreferrer"
        >
          ORDER ON WHATSAPP
        </a>
      </main>

      <footer>
        © 2026 Electronic Flyer Studio
      </footer>
    </div>
  );
}

export default App;
