
import { useEffect, useRef, useState } from 'react';
function FlyerEditor({ onBack }) {
  const canvasRef = useRef(null);

  const [business, setBusiness] = useState('YOUR BUSINESS');
  const [headline, setHeadline] = useState('SPECIAL OFFER!');
  const [details, setDetails] = useState('Amazing deals. Limited time only!');
  const [contact, setContact] = useState('Contact us today');
  const [color, setColor] = useState('#087bff');
  const [photo, setPhoto] = useState(null);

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

        const scale = Math.max(950 / img.width, 480 / img.height);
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
    ctx.fillText('DESIGNED BY ELECTRONIC FLYER STUDIO', 65, 1320);

  }, [business, headline, details, contact, color, photo]);

  function uploadPhoto(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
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
        <button type="button" className="studio-back" onClick={onBack}>← Back to studio</button>
        <a className="brand" href="/" aria-label="Electronic Flyer Studio home">
          <span className="brand-mark">EF</span>
          <span>Electronic <b>Flyer Studio</b></span>
        </a>
        <button type="button" className="download-button" onClick={downloadFlyer}>
          Download <span>↓</span>
        </button>
      </header>

      <main className="studio-workspace">
        <aside className="editor-panel">
          <div className="editor-heading">
            <p className="eyebrow"><span /> Flyer builder</p>
            <h1>Make it yours.</h1>
          </div>

          <div className="editor-fields">
            <label>
              <span>Business name</span>
              <input value={business} onChange={e => setBusiness(e.target.value)} placeholder="Your business" />
            </label>
            <label>
              <span>Headline</span>
              <input value={headline} onChange={e => setHeadline(e.target.value)} placeholder="Special offer!" />
            </label>
            <label>
              <span>Promotion details</span>
              <textarea value={details} onChange={e => setDetails(e.target.value)} placeholder="Describe your offer" rows="4" />
            </label>
            <label>
              <span>Contact details</span>
              <input value={contact} onChange={e => setContact(e.target.value)} placeholder="Phone or website" />
            </label>
            <div className="editor-row">
              <label>
                <span>Accent colour</span>
                <span className="colour-control">
                  <input type="color" value={color} onChange={e => setColor(e.target.value)} />
                  <b>{color.toUpperCase()}</b>
                </span>
              </label>
            </div>
            <label className="upload-control">
              <span>Business photograph</span>
              <span className="upload-box">
                <b>{photo ? 'Change image' : 'Upload image'}</b>
                <small>{photo ? 'Image selected' : 'PNG or JPG · Best 1200 × 1200'}</small>
                <input type="file" accept="image/*" onChange={uploadPhoto} />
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
