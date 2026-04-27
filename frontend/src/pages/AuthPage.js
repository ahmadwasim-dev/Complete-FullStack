import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SERVANT_TYPES = ['plumber','electrician','ironman','carpenter','painter','cleaner','security','gardener','other'];

export default function AuthPage() {
  const [mode, setMode]     = useState('login'); // 'login' | 'register'
  const [role, setRole]     = useState('member');
  const [loading, setLoading] = useState(false);
  const [form, setForm]     = useState({
    name:'', email:'', phone:'', password:'', servantType:'plumber', flatNumber:'', societyBlock:''
  });

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const u = await login(form.email, form.password);
        toast.success(`Welcome back, ${u.name}!`);
        navigate('/dashboard');
      } else {
        const payload = { ...form, role };
        const u = await register(payload);
        toast.success(`Account created! Welcome, ${u.name}!`);
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <h1>Pancha<span>at</span></h1>
          <p>Your Society, Connected </p>
        </div>

        <div className="auth-tabs">
          <button className={`auth-tab ${mode==='login'?'active':''}`} onClick={() => setMode('login')}>Sign In</button>
          <button className={`auth-tab ${mode==='register'?'active':''}`} onClick={() => setMode('register')}>Create Account</button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label">I am a</label>
                <div style={{ display:'flex', gap:8 }}>
                  {['member','servant','admin'].map(r => (
                    <button key={r} type="button"
                      onClick={() => setRole(r)}
                      style={{
                        flex:1, padding:'9px 0', borderRadius:8, border:'1.5px solid',
                        borderColor: role===r ? 'var(--primary)':'var(--gray-300)',
                        background: role===r ? 'var(--primary-light)':'white',
                        color: role===r ? 'var(--primary)':'var(--gray-600)',
                        fontWeight:600, fontSize:13, cursor:'pointer', textTransform:'capitalize'
                      }}>
                      {r === 'member' ? ' Member' : r === 'servant' ? ' Servant' : ' Admin'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" placeholder="Your full name"
                  value={form.name} onChange={e => set('name', e.target.value)} required />
              </div>

              {role === 'servant' && (
                <div className="form-group">
                  <label className="form-label">Servant Type</label>
                  <select className="form-select" value={form.servantType} onChange={e => set('servantType', e.target.value)}>
                    {SERVANT_TYPES.map(t => <option key={t} value={t} style={{textTransform:'capitalize'}}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                  </select>
                </div>
              )}

              {role === 'member' && (
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <div className="form-group">
                    <label className="form-label">Flat / House No.</label>
                    <input className="form-input" placeholder="e.g. A-101"
                      value={form.flatNumber} onChange={e => set('flatNumber', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Block / Wing</label>
                    <input className="form-input" placeholder="e.g. Block A"
                      value={form.societyBlock} onChange={e => set('societyBlock', e.target.value)} />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" placeholder="03XX-XXXXXXX" type="tel"
                  value={form.phone} onChange={e => set('phone', e.target.value)} required />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" placeholder="you@example.com" type="email"
              value={form.email} onChange={e => set('email', e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" placeholder={mode==='login'?'Your password':'Min. 6 characters'} type="password"
              value={form.password} onChange={e => set('password', e.target.value)} required />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width:'100%', padding:'12px', fontSize:15, marginTop:8 }} disabled={loading}>
            {loading ? ' Please wait...' : mode === 'login' ? ' Sign In' : ' Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          {mode === 'login'
            ? <>Don't have an account? <a href="#" onClick={() => setMode('register')}>Register here</a></>
            : <>Already have an account? <a href="#" onClick={() => setMode('login')}>Sign in</a></>
          }
        </div>
      </div>
    </div>
  );
}
