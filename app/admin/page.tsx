'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const r = await fetch('/api/auth', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:'login',email,password}) });
      const d = await r.json();
      if (d.success && d.isAdmin) { localStorage.setItem('adminToken',d.token); toast.success('Welcome, Admin!'); router.push('/admin/add'); }
      else toast.error('Invalid admin credentials');
    } catch { toast.error('Login failed'); }
    setLoading(false);
  };

  return (
    <div style={{ minHeight:'calc(100vh - 56px)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div style={{ width:'100%', maxWidth:360, background:'#fff', padding:32, border:'1px solid #e5e7eb', borderRadius:8 }}>
        <h2 style={{ fontSize:20, fontWeight:700, textAlign:'center', marginBottom:24 }}>Admin Login</h2>
        <form onSubmit={login} style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div>
            <label style={{ fontSize:12, fontWeight:600, letterSpacing:1, textTransform:'uppercase', color:'#6b7280', display:'block', marginBottom:4 }}>Email</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@edenrobe.com" className="field" required />
          </div>
          <div>
            <label style={{ fontSize:12, fontWeight:600, letterSpacing:1, textTransform:'uppercase', color:'#6b7280', display:'block', marginBottom:4 }}>Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" className="field" required />
          </div>
          <button type="submit" disabled={loading} className="btn-black"
            style={{ padding:12, marginTop:4, fontSize:12, letterSpacing:2, opacity:loading?0.6:1 }}>
            {loading?'Logging in...':'LOGIN'}
          </button>
        </form>
        <p style={{ fontSize:12, color:'#9ca3af', textAlign:'center', marginTop:16 }}>Default: admin@edenrobe.com / admin123</p>
      </div>
    </div>
  );
}
