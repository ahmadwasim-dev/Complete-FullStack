import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/api';
import toast from 'react-hot-toast';

const SERVANT_EMOJI = {
  plumber:'', electrician:'', ironman:'', carpenter:'',
  painter:'', cleaner:'', security:'', gardener:'', other:''
};

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm]       = useState({ name: user?.name||'', phone: user?.phone||'', flatNumber: user?.flatNumber||'', societyBlock: user?.societyBlock||'' });
  const [saving, setSaving]   = useState(false);

  const initials = user?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'U';

  const handleSave = async () => {
    setSaving(true);
    try {
      const r = await updateProfile(form);
      updateUser(r.data.data);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const ROLE_LABEL = { admin:' Society Admin', member:' Society Member', servant:`${SERVANT_EMOJI[user?.servantType]||''} ${user?.servantType?.charAt(0).toUpperCase()+user?.servantType?.slice(1)||'Servant'}` };

  return (
    <div style={{ maxWidth:600 }}>
      <h2 style={{ fontSize:22, fontWeight:800, marginBottom:20 }}>👤 My Profile</h2>

      {/* Profile header */}
      <div className="profile-header">
        <div className="profile-avatar-lg">{initials}</div>
        <div>
          <div className="profile-name">{user?.name}</div>
          <div className="profile-role">{ROLE_LABEL[user?.role]}</div>
          {user?.role === 'member' && user?.flatNumber && (
            <div style={{ fontSize:13, opacity:0.8, marginTop:4 }}>
              🏢 {user.flatNumber} {user.societyBlock && `· ${user.societyBlock}`}
            </div>
          )}
          {user?.role === 'servant' && (
            <div style={{ marginTop:8 }}>
              <span style={{
                padding:'4px 12px', borderRadius:12, fontSize:12, fontWeight:600,
                background: user.isAvailable ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
                color: user.isAvailable ? '#6EE7B7' : '#FCA5A5'
              }}>
                <span className={`status-dot ${user.isAvailable?'free':'busy'}`} />
                {user.isAvailable ? 'Available' : 'Busy'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Details card */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Account Details</span>
          <button className="btn btn-sm btn-outline" onClick={() => setEditing(!editing)}>
            {editing ? '✕ Cancel' : ' Edit Profile'}
          </button>
        </div>
        <div className="card-body">
          {!editing ? (
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {[
                { label:'Full Name',    value: user?.name },
                { label:'Email',        value: user?.email },
                { label:'Phone',        value: user?.phone },
                user?.role === 'member' && { label:'Flat / House No.', value: user?.flatNumber || '—' },
                user?.role === 'member' && { label:'Block / Wing',     value: user?.societyBlock || '—' },
                { label:'Role',         value: user?.role?.charAt(0).toUpperCase()+user?.role?.slice(1) },
                user?.role === 'servant' && { label:'Service Type', value: user?.servantType?.charAt(0).toUpperCase()+user?.servantType?.slice(1) },
                user?.role === 'servant' && { label:'Status', value: user?.isAvailable ? '✅ Free / Available' : '🔴 Busy' },
              ].filter(Boolean).map(({ label, value }) => (
                <div key={label} style={{ display:'flex', gap:16 }}>
                  <div style={{ width:140, fontSize:13, fontWeight:600, color:'var(--gray-500)', flexShrink:0 }}>{label}</div>
                  <div style={{ fontSize:14, color:'var(--gray-900)' }}>{value}</div>
                </div>
              ))}
            </div>
          ) : (
            <div>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" value={form.phone} onChange={e => setForm(p=>({...p,phone:e.target.value}))} />
              </div>
              {user?.role === 'member' && (
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <div className="form-group">
                    <label className="form-label">Flat / House No.</label>
                    <input className="form-input" placeholder="e.g. A-101" value={form.flatNumber} onChange={e => setForm(p=>({...p,flatNumber:e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Block / Wing</label>
                    <input className="form-input" placeholder="e.g. Block A" value={form.societyBlock} onChange={e => setForm(p=>({...p,societyBlock:e.target.value}))} />
                  </div>
                </div>
              )}
              <div style={{ display:'flex', gap:10 }}>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving?'Saving...':'Save Changes'}</button>
                <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
