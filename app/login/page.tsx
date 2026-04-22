'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login'|'register'>('login');
  const [form, setForm] = useState({ name:'', email:'', password:'' });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const r = await fetch('/api/auth', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:mode,...form}) });
      const d = await r.json();
      if (d.success) {
        localStorage.setItem('token', d.token);
        if (d.isAdmin) { localStorage.setItem('adminToken',d.token); toast.success('Welcome Admin!'); router.push('/admin/add'); }
        else { localStorage.setItem('user',JSON.stringify(d.user)); toast.success(mode==='login'?'Welcome back!':'Account created!'); router.push('/'); }
      } else toast.error(d.message||'Authentication failed');
    } catch { toast.error('Something went wrong'); }
    setLoading(false);
  };

  return (
    <>
      <Navbar />
      <div style={{ minHeight:'70vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 24px' }}>
        <div style={{ width:'100%', maxWidth:400 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:12, marginBottom:32 }}>
            <h1 style={{ fontFamily:'"Playfair Display",serif', fontSize:36, fontWeight:400 }}>{mode==='login'?'Login':'Sign Up'}</h1>
            <div style={{ width:32, height:1, background:'#111', marginTop:4 }} />
          </div>
          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {mode==='register' && (
              <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})}
                placeholder="Your Name" className="field" required />
            )}
            <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}
              placeholder="Email" className="field" required />
            <input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}
              placeholder="Password" className="field" required />
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'#6b7280', marginTop:4 }}>
              <span style={{ cursor:'pointer' }}>Forgot your password?</span>
              <span style={{ cursor:'pointer' }} onClick={()=>setMode(mode==='login'?'register':'login')}>
                {mode==='login'?'Create account':'Already have account?'}
              </span>
            </div>
            <button type="submit" disabled={loading} className="btn-black"
              style={{ padding:14, marginTop:8, opacity:loading?0.6:1, fontSize:12, letterSpacing:2 }}>
              {loading?'Please wait...':(mode==='login'?'SIGN IN':'CREATE ACCOUNT')}
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </>
  );
}
