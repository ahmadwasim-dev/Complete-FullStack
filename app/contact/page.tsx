'use client';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [form, setForm] = useState({ name:'', email:'', message:'' });
  const send = (e: React.FormEvent) => { e.preventDefault(); toast.success("Message sent! We'll get back to you soon."); setForm({name:'',email:'',message:''}); };
  return (
    <>
      <Navbar />
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'48px 24px' }}>
        <div style={{ textAlign:'center', marginBottom:48 }}>
          <div className="section-title" style={{ justifyContent:'center' }}>
            <span style={{ fontWeight:400, color:'#9ca3af' }}>CONTACT</span><span>US</span>
          </div>
        </div>
        <div style={{ display:'flex', flexWrap:'wrap', gap:48, marginBottom:64 }}>
          <div style={{ flex:'1 1 300px' }}>
            <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=700&fit=crop" alt="Contact"
              style={{ width:'100%', objectFit:'cover' }} />
          </div>
          <div style={{ flex:'1 1 300px', display:'flex', flexDirection:'column', justifyContent:'center' }}>
            <h3 style={{ fontWeight:700, fontSize:16, marginBottom:12 }}>Our Store</h3>
            <p style={{ fontSize:14, color:'#6b7280', lineHeight:2, marginBottom:24 }}>54709 Willms Station<br/>Suite 350, Washington, USA<br/>Tel: (415) 555-0132<br/>Email: admin@ahmaddev.com</p>
            <h3 style={{ fontWeight:700, fontSize:16, marginBottom:8 }}>Careers at Ahmad-Dev</h3>
            <p style={{ fontSize:14, color:'#6b7280', marginBottom:16 }}>Learn more about our teams and job openings.</p>
            <button className="btn-outline" style={{ width:'fit-content' }}>Explore Jobs</button>
          </div>
        </div>
        <div style={{ maxWidth:560, margin:'0 auto' }}>
          <h3 style={{ fontSize:16, fontWeight:600, textAlign:'center', marginBottom:24 }}>Send us a message</h3>
          <form onSubmit={send} style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your Name" className="field" required />
            <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="Email Address" className="field" required />
            <textarea value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Your message..." rows={5} className="field" style={{ resize:'none' }} required />
            <button type="submit" className="btn-black" style={{ padding:14, fontSize:12, letterSpacing:2 }}>SEND MESSAGE</button>
          </form>
        </div>
      </div>
      <Footer />
    </>
  );
}
