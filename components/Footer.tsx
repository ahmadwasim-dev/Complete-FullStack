'use client';
import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function Footer() {
  const [email, setEmail] = useState('');

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
    const d = await r.json();
    if (d.success) { toast.success('Subscribed! 20% off code sent.'); setEmail(''); }
    else toast.error('Something went wrong.');
  };

  return (
    <footer>
      {/* Newsletter */}
      <div style={{ borderTop: '1px solid #f3f4f6', padding: '60px 24px', textAlign: 'center' }}>
        <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>Subscribe now &amp; get 20% off</h3>
        <p style={{ color: '#9ca3af', fontSize: 14, marginBottom: 24 }}>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
        <form onSubmit={subscribe} style={{ display: 'flex', maxWidth: 480, margin: '0 auto' }}>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="Enter your email" className="field" style={{ flex: 1, borderRight: 'none' }} required />
          <button type="submit" className="btn-black" style={{ whiteSpace: 'nowrap', padding: '0 28px' }}>SUBSCRIBE</button>
        </form>
      </div>

      {/* Links */}
      <div style={{ borderTop: '1px solid #f3f4f6', padding: '48px 24px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 40 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 20, letterSpacing: -0.5, marginBottom: 16, display: 'flex', alignItems: 'center' }}>
              AHMAD-DEV<span style={{ color: '#ec4899', fontSize: 24 }}>.</span>
            </div>
            <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.8, maxWidth: 280 }}>
              Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry standard dummy text ever since the 1500s.
            </p>
          </div>
          <div>
            <h4 style={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 20 }}>Company</h4>
            {[{ label: 'Home', href: '/' }, { label: 'About us', href: '/about' }, { label: 'Delivery', href: '/delivery' }, { label: 'Privacy policy', href: '/delivery' }].map(l => (
              <div key={l.label} style={{ marginBottom: 12 }}>
                <Link href={l.href} style={{ fontSize: 14, color: '#6b7280', textDecoration: 'none' }}>{l.label}</Link>
              </div>
            ))}
          </div>
          <div>
            <h4 style={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 20 }}>Get In Touch</h4>
            <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 8 }}>+1-212-456-7890</p>
            <p style={{ fontSize: 14, color: '#6b7280' }}>contact@ahmaddev.com</p>
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #f3f4f6', padding: '16px 24px', textAlign: 'center' }}>
        <p style={{ fontSize: 12, color: '#9ca3af' }}>Copyright 2024 @ ahmad-dev.com – All Right Reserved.</p>
      </div>
    </footer>
  );
}
