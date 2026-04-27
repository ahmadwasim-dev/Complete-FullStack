import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import AnnouncementsPage from './pages/AnnouncementsPage';
import { MeetingsPage, EventsPage } from './pages/MeetingsEventsPage';
import ChatPage from './pages/ChatPage';
import ServicesPage from './pages/ServicesPage';
import ProfilePage from './pages/ProfilePage';
import MembersPage from './pages/MembersPage';
import AuthPage from './pages/AuthPage';
import './index.css';

function AppShell() {
  const { user, loading } = useAuth();
  const [active, setActive]       = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--gray-50)' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:42, marginBottom:12 }}>🏘️</div>
        <div className="spinner" style={{ margin:'0 auto' }} />
        <p style={{ marginTop:12, color:'var(--gray-500)', fontSize:14 }}>Loading Panchaat...</p>
      </div>
    </div>
  );

  if (!user) return <AuthPage />;

  const PAGE_TITLES = {
    dashboard:     { title: user.role==='admin' ? 'Admin Dashboard' : 'Home',    subtitle: 'Welcome to Panchaat' },
    announcements: { title: 'Announcements',   subtitle: 'Society updates & notices' },
    meetings:      { title: 'Meetings',         subtitle: 'Scheduled society meetings' },
    events:        { title: 'Events & Parties', subtitle: 'Upcoming functions this month' },
    chat:          { title: 'Community Chat',   subtitle: 'Talk to society members' },
    services:      { title: 'Services Directory', subtitle: 'Find plumbers, electricians & more' },
    members:       { title: 'Manage Members',   subtitle: 'All society members & servants' },
    profile:       { title: 'My Profile',       subtitle: 'Your account details' },
  };

  const current = PAGE_TITLES[active] || PAGE_TITLES.dashboard;

  const renderPage = () => {
    switch (active) {
      case 'dashboard':     return <Dashboard setActive={setActive} />;
      case 'announcements': return <AnnouncementsPage />;
      case 'meetings':      return <MeetingsPage />;
      case 'events':        return <EventsPage />;
      case 'chat':          return <ChatPage />;
      case 'services':      return <ServicesPage />;
      case 'members':       return user.role === 'admin' ? <MembersPage /> : <Dashboard setActive={setActive} />;
      case 'profile':       return <ProfilePage />;
      default:              return <Dashboard setActive={setActive} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar active={active} setActive={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="main-content">
        {/* Topbar */}
        <div className="topbar">
          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            style={{ display:'none', background:'none', border:'none', fontSize:22, cursor:'pointer', marginRight:12 }}
            className="hamburger">
            ☰
          </button>

          <div>
            <div className="topbar-title">{current.title}</div>
            <div className="topbar-subtitle">{current.subtitle}</div>
          </div>

          {/* Profile icon top-right */}
          <button
            onClick={() => setActive('profile')}
            style={{
              width:40, height:40, borderRadius:'50%',
              background: active==='profile' ? 'var(--primary)' : 'var(--primary-light)',
              border:'none', cursor:'pointer', fontSize:16, fontWeight:700,
              color: active==='profile' ? 'white' : 'var(--primary)',
              display:'flex', alignItems:'center', justifyContent:'center',
              transition:'var(--transition)', flexShrink:0
            }}
            title="My Profile">
            {user?.name?.charAt(0).toUpperCase()}
          </button>
        </div>

        {/* Page content */}
        <div className="page-content">
          {renderPage()}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/*" element={<AppShell />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: { borderRadius: 10, fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 500 },
          success: { iconTheme: { primary: '#10B981', secondary: 'white' } },
          error:   { iconTheme: { primary: '#EF4444', secondary: 'white' } },
        }}
      />
    </AuthProvider>
  );
}
