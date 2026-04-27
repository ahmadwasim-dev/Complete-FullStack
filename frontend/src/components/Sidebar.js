import React from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SERVANT_EMOJI = {
  plumber:'🔧', electrician:'⚡', ironman:'👔', carpenter:'🪚',
  painter:'🎨', cleaner:'🧹', security:'🛡️', gardener:'🌱', other:'🔨'
};

const NAV = {
  admin: [
    { key:'dashboard',      icon:'', label:'Dashboard' },
    { key:'announcements',  icon:'', label:'Announcements' },
    { key:'meetings',       icon:'', label:'Meetings' },
    { key:'events',         icon:'', label:'Events & Parties' },
    { key:'chat',           icon:'', label:'Community Chat' },
    { key:'services',       icon:'', label:'Services Directory' },
    { key:'members',        icon:'', label:'Manage Members' },
    { key:'profile',        icon:'', label:'My Profile' },
  ],
  member: [
    { key:'dashboard',      icon:'', label:'Home' },
    { key:'announcements',  icon:'', label:'Announcements' },
    { key:'meetings',       icon:'', label:'Meetings' },
    { key:'events',         icon:'', label:'Events & Parties' },
    { key:'chat',           icon:'', label:'Community Chat' },
    { key:'services',       icon:'', label:'Services Directory' },
    { key:'profile',        icon:'', label:'My Profile' },
  ],
  servant: [
    { key:'dashboard',      icon:'', label:'Home' },
    { key:'announcements',  icon:'', label:'Announcements' },
    { key:'chat',           icon:'', label:'Community Chat' },
    { key:'services',       icon:'', label:'Services Directory' },
    { key:'profile',        icon:'', label:'My Profile' },
  ]
};

export default function Sidebar({ active, setActive, mobileOpen, setMobileOpen }) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  const navItems = NAV[user?.role] || NAV.member;
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <>
      {mobileOpen && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:99 }}
          onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>

        <div className="sidebar-logo">
          <h1>Pancha<span>at</span></h1>
          <p>Society Management</p>
        </div>

        <nav className="sidebar-nav">
          {user?.role === 'admin' && <div className="nav-section-title">Admin Panel</div>}

          {navItems.map(item => (
            <button key={item.key}
              className={`nav-item ${active === item.key ? 'active' : ''}`}
              onClick={() => { setActive(item.key); setMobileOpen(false); }}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}

          {user?.role === 'servant' && (
            <>
              <div className="nav-section-title" style={{ marginTop:12 }}>My Status</div>
              <div style={{ padding:'8px 12px' }}>
                <div style={{
                  padding:'10px 12px', borderRadius:8,
                  background: user.isAvailable ? '#D1FAE5' : '#FEE2E2',
                  display:'flex', alignItems:'center', gap:8,
                  fontSize:13, fontWeight:600,
                  color: user.isAvailable ? '#065F46' : '#991B1B'
                }}>
                  <span className={`status-dot ${user.isAvailable ? 'free' : 'busy'}`} />
                  {user.isAvailable ? 'Currently Free' : 'Currently Busy'}
                </div>
                <div style={{ fontSize:11, color:'var(--gray-400)', marginTop:6, paddingLeft:4 }}>
                  {user.servantType && `${SERVANT_EMOJI[user.servantType]} ${user.servantType.charAt(0).toUpperCase()+user.servantType.slice(1)}`}
                </div>
              </div>
            </>
          )}
        </nav>

        {/* Footer with user info + logout */}
        <div className="sidebar-footer">
          <div style={{
            display:'flex', alignItems:'center', gap:10,
            padding:'10px 12px', borderRadius:8,
            background:'rgba(255,255,255,0.06)', marginBottom:10
          }}>
            <div className="user-avatar">{initials}</div>
            <div style={{ flex:1, overflow:'hidden' }}>
              <div style={{ fontSize:13, fontWeight:700, color:'white', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                {user?.name}
              </div>
              <div style={{ fontSize:11, color:'var(--gray-400)', textTransform:'capitalize' }}>
                {user?.role === 'admin' ? ' Admin'
                  : user?.role === 'servant'
                  ? `${SERVANT_EMOJI[user?.servantType]||''} ${user?.servantType||'Servant'}`
                  : ' Member'}
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            style={{
              width:'100%', padding:'11px 16px', borderRadius:8,
              border:'1.5px solid rgba(239,68,68,0.4)',
              background:'rgba(239,68,68,0.12)',
              color:'#FCA5A5', fontWeight:700, fontSize:14,
              cursor:'pointer', display:'flex', alignItems:'center',
              justifyContent:'center', gap:8,
              transition:'all 0.2s', fontFamily:'inherit',
            }}
            onMouseOver={e => { e.currentTarget.style.background='rgba(239,68,68,0.28)'; }}
            onMouseOut={e =>  { e.currentTarget.style.background='rgba(239,68,68,0.12)'; }}
          >
             &nbsp;Logout
          </button>
        </div>

      </aside>
    </>
  );
}