import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAnnouncements, getMeetings, getEvents, getServants, toggleAvailability } from '../services/api';
import toast from 'react-hot-toast';
import { format, isToday, isTomorrow, differenceInDays } from 'date-fns';

export default function Dashboard({ setActive }) {
  const { user, updateUser } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [meetings, setMeetings]           = useState([]);
  const [events, setEvents]               = useState([]);
  const [servants, setServants]           = useState([]);
  const [loading, setLoading]             = useState(true);

  useEffect(() => {
    Promise.all([getAnnouncements(), getMeetings(), getEvents(), getServants()])
      .then(([a, m, e, s]) => {
        setAnnouncements(a.data.data.slice(0, 3));
        setMeetings(m.data.data.slice(0, 3));
        setEvents(e.data.data.slice(0, 3));
        setServants(s.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async () => {
    try {
      const res = await toggleAvailability();
      updateUser({ isAvailable: res.data.data.isAvailable });
      toast.success(res.data.message);
    } catch { toast.error('Failed to update status'); }
  };

  const freeServants = servants.filter(s => s.isAvailable).length;
  const busyServants = servants.filter(s => !s.isAvailable).length;

  const dateLabel = (d) => {
    const dt = new Date(d);
    if (isToday(dt)) return '🔴 Today';
    if (isTomorrow(dt)) return '🟡 Tomorrow';
    const diff = differenceInDays(dt, new Date());
    return `in ${diff} days`;
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      {/* Welcome banner */}
      <div style={{
        background:'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
        borderRadius:'var(--radius-lg)', padding:'28px 32px', marginBottom:24,
        color:'white', display:'flex', alignItems:'center', justifyContent:'space-between'
      }}>
        <div>
          <h2 style={{ fontSize:24, fontWeight:800, marginBottom:4 }}>
            {user?.role === 'admin' ? '' : user?.role === 'servant' ? '' : ''} Welcome, {user?.name?.split(' ')[0]}!
          </h2>
          <p style={{ opacity:0.85, fontSize:14 }}>
            {user?.role === 'admin' && 'Manage your society from one place.'}
            {user?.role === 'member' && `Flat ${user?.flatNumber || '—'} · ${user?.societyBlock || 'Society Member'}`}
            {user?.role === 'servant' && `${user?.servantType?.charAt(0).toUpperCase()+user?.servantType?.slice(1)} · Society Services`}
          </p>
        </div>

        {/* Servant: availability toggle on dashboard */}
        {user?.role === 'servant' && (
          <button
            onClick={handleToggle}
            className={`toggle-btn ${user.isAvailable ? 'free' : 'busy'}`}
            style={{ fontSize:14, padding:'10px 20px' }}>
            <span className={`status-dot ${user.isAvailable?'free':'busy'}`} />
            {user.isAvailable ? 'Mark Busy' : 'Mark Free'}
          </button>
        )}

        {user?.role !== 'servant' && (
          <div style={{ textAlign:'right', fontSize:13, opacity:0.8 }}>
            <div>{format(new Date(), 'EEEE')}</div>
            <div style={{ fontSize:22, fontWeight:700 }}>{format(new Date(), 'dd MMM yyyy')}</div>
          </div>
        )}
      </div>

      {/* Stats row */}
      <div className="stats-grid" style={{ marginBottom:24 }}>
        <div className="stat-card" onClick={() => setActive('announcements')} style={{ cursor:'pointer' }}>
          <div className="stat-icon" style={{ background:'#EDE8FA' }}>📢</div>
          <div className="stat-info">
            <div className="value">{announcements.length}</div>
            <div className="label">Announcements</div>
          </div>
        </div>
        <div className="stat-card" onClick={() => setActive('meetings')} style={{ cursor:'pointer' }}>
          <div className="stat-icon" style={{ background:'#DBEAFE' }}>📅</div>
          <div className="stat-info">
            <div className="value">{meetings.length}</div>
            <div className="label">Upcoming Meetings</div>
          </div>
        </div>
        <div className="stat-card" onClick={() => setActive('events')} style={{ cursor:'pointer' }}>
          <div className="stat-icon" style={{ background:'#FEF3C7' }}>🎉</div>
          <div className="stat-info">
            <div className="value">{events.length}</div>
            <div className="label">Events This Month</div>
          </div>
        </div>
        <div className="stat-card" onClick={() => setActive('services')} style={{ cursor:'pointer' }}>
          <div className="stat-icon" style={{ background:'#D1FAE5' }}>✅</div>
          <div className="stat-info">
            <div className="value">{freeServants}</div>
            <div className="label">Servants Available</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Latest Announcements */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📢 Latest Announcements</span>
            <button className="btn btn-sm btn-outline" onClick={() => setActive('announcements')}>View All</button>
          </div>
          <div className="card-body" style={{ padding:'12px 20px' }}>
            {announcements.length === 0 ? (
              <div className="empty-state"><div className="icon">📭</div><p>No announcements yet</p></div>
            ) : announcements.map(a => (
              <div key={a._id} className={`announcement-card ${a.priority}`}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:4 }}>
                  <span style={{ fontWeight:700, fontSize:14 }}>{a.title}</span>
                  <span className={`badge badge-${a.priority}`}>{a.priority}</span>
                </div>
                <p style={{ fontSize:13, color:'var(--gray-600)', marginBottom:6 }}>{a.content.slice(0,100)}{a.content.length>100?'…':''}</p>
                <span style={{ fontSize:11, color:'var(--gray-400)' }}>{format(new Date(a.createdAt),'dd MMM yyyy')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🎉 Upcoming This Month</span>
            <button className="btn btn-sm btn-outline" onClick={() => setActive('events')}>View All</button>
          </div>
          <div className="card-body" style={{ padding:'12px 20px' }}>
            {events.length === 0 ? (
              <div className="empty-state"><div className="icon">📭</div><p>No events this month</p></div>
            ) : events.map(ev => (
              <div key={ev._id} className="event-card">
                <div className="event-date-box">
                  <div className="day">{format(new Date(ev.date),'dd')}</div>
                  <div className="month">{format(new Date(ev.date),'MMM')}</div>
                </div>
                <div>
                  <div style={{ fontWeight:700, fontSize:14 }}>{ev.title}</div>
                  <div style={{ fontSize:12, color:'var(--gray-500)', marginTop:2 }}>⏰ {ev.time} · 📍 {ev.venue}</div>
                  <div style={{ fontSize:11, color:'var(--primary)', marginTop:4, fontWeight:600 }}>{dateLabel(ev.date)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Meetings */}
      {meetings.length > 0 && (
        <div className="card" style={{ marginTop:20 }}>
          <div className="card-header">
            <span className="card-title">📅 Upcoming Meetings</span>
            <button className="btn btn-sm btn-outline" onClick={() => setActive('meetings')}>View All</button>
          </div>
          <div className="card-body" style={{ padding:'12px 20px' }}>
            {meetings.map(m => (
              <div key={m._id} className="event-card">
                <div className="event-date-box">
                  <div className="day">{format(new Date(m.date),'dd')}</div>
                  <div className="month">{format(new Date(m.date),'MMM')}</div>
                </div>
                <div>
                  <div style={{ fontWeight:700, fontSize:14 }}>{m.title}</div>
                  <div style={{ fontSize:12, color:'var(--gray-500)', marginTop:2 }}>⏰ {m.time} · 📍 {m.venue}</div>
                  {m.description && <div style={{ fontSize:12, color:'var(--gray-600)', marginTop:4 }}>{m.description}</div>}
                </div>
                <div style={{ marginLeft:'auto', fontSize:11, color:'var(--primary)', fontWeight:600, whiteSpace:'nowrap' }}>{dateLabel(m.date)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
