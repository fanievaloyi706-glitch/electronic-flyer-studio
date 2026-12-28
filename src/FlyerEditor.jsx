
import React, { useEffect, useRef, useState } from 'react';

function FlyerEditor() {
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
    <div style={{
      background: '#050914',
      color: 'white',
      minHeight: '100vh',
      padding: '25px',
      fontFamily: 'Arial'
    }}>
      <h1 style={{ color: '#00c8ff' }}>
        EF DESIGN STUDIO
      </h1>

      <p>Create your own promotional flyer.</p>

      <div style={{
        display: 'grid',
        gap: '15px',
        maxWidth: '650px',
        margin: '25px auto'
      }}>
        <label>Business name</label>
        <input
          value={business}
          onChange={e => setBusiness(e.target.value)}
          placeholder="Enter business name"
        />

        <label>Flyer headline</label>
        <input
          value={headline}
          onChange={e => setHeadline(e.target.value)}
          placeholder="Enter your headline"
        />

        <label>Promotion details</label>
        <textarea
          value={details}
          onChange={e => setDetails(e.target.value)}
          placeholder="Describe your offer"
          rows="3"
        />

        <label>Contact message</label>
        <input
          value={contact}
          onChange={e => setContact(e.target.value)}
          placeholder="Enter contact details"
        />

        <label>Choose background colour</label>
        <input
          type="color"
          value={color}
          onChange={e => setColor(e.target.value)}
          style={{ width: '100%', height: '55px' }}
        />

        <label>Upload your business photograph</label>
        <input
          type="file"
          accept="image/*"
          onChange={uploadPhoto}
        />
      </div>

      <h2 style={{ color: '#00c8ff', textAlign: 'center' }}>
        LIVE FLYER PREVIEW
      </h2>

      <canvas
        ref={canvasRef}
        width="1080"
        height="1350"
        style={{
          display: 'block',
          width: '100%',
          maxWidth: '420px',
          height: 'auto',
          margin: '20px auto',
          borderRadius: '12px'
        }}
      />

      <button
        onClick={downloadFlyer}
        style={{
          display: 'block',
          margin: '20px auto',
          padding: '17px 30px',
          background: '#087bff',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontWeight: 'bold',
          fontSize: '16px'
        }}
      >
        DOWNLOAD MY FLYER
      </button>

      <p style={{ textAlign: 'center' }}>
        Need professional assistance?
      </p>

      <a
        href="https://wa.me/27624068252"
        style={{
          display: 'block',
          textAlign: 'center',
          color: '#00c8ff',
          padding: '15px'
        }}
      >
        ORDER THROUGH WHATSAPP
      </a>
    </div>
  );
}

export default FlyerEditor;
