import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getServants, toggleAvailability, setServantStatus } from '../services/api';
import toast from 'react-hot-toast';

const SERVANT_TYPES = ['plumber','electrician','ironman','carpenter','painter','cleaner','security','gardener','other'];

const SERVANT_EMOJI = {
  plumber:'', electrician:'', ironman:'', carpenter:'',
  painter:'', cleaner:'', security:'', gardener:'', other:''
};

const TYPE_LABELS = {
  plumber:'Plumbers', electrician:'Electricians', ironman:'Iron Men',
  carpenter:'Carpenters', painter:'Painters', cleaner:'Cleaners',
  security:'Security Guards', gardener:'Gardeners', other:'Others'
};

export default function ServicesPage() {
  const { user, updateUser } = useAuth();
  const isAdmin   = user?.role === 'admin';
  const isServant = user?.role === 'servant';

  const [grouped, setGrouped]   = useState({});
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('');
  const [loading, setLoading]   = useState(true);
  const [toggling, setToggling] = useState(false);

  const load = useCallback(() => {
    const params = {};
    if (search) params.search = search;
    if (filter) params.type   = filter;
    getServants(params)
      .then(r => setGrouped(r.data.grouped))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, filter]);

  useEffect(() => { setLoading(true); load(); }, [load]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(load, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleMyToggle = async () => {
    setToggling(true);
    try {
      const r = await toggleAvailability();
      updateUser({ isAvailable: r.data.data.isAvailable });
      toast.success(r.data.message);
      load();
    } catch { toast.error('Failed'); }
    finally { setToggling(false); }
  };

  const handleAdminToggle = async (servantId, current) => {
    try {
      await setServantStatus(servantId, !current);
      toast.success('Status updated');
      load();
    } catch { toast.error('Failed'); }
  };

  const totalCount = Object.values(grouped).flat().length;
  const freeCount  = Object.values(grouped).flat().filter(s=>s.isAvailable).length;

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:800 }}>🔧 Services Directory</h2>
          <p style={{ fontSize:13, color:'var(--gray-500)', marginTop:2 }}>
            {totalCount} service workers · {freeCount} available now
          </p>
        </div>

        {/* Servant: own toggle */}
        {isServant && (
          <button
            onClick={handleMyToggle} disabled={toggling}
            className={`toggle-btn ${user.isAvailable?'free':'busy'}`}
            style={{ fontSize:13, padding:'10px 18px' }}>
            <span className={`status-dot ${user.isAvailable?'free':'busy'}`} />
            {toggling ? 'Updating...' : user.isAvailable ? 'Mark as Busy' : 'Mark as Free'}
          </button>
        )}
      </div>

      {/* Search + Filter bar */}
      <div style={{ display:'flex', gap:12, marginBottom:20 }}>
        <div className="search-bar" style={{ flex:1, margin:0 }}>
          <span className="search-icon">🔍</span>
          <input placeholder="Search by name..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button style={{ background:'none', border:'none', cursor:'pointer', color:'var(--gray-400)' }} onClick={()=>setSearch('')}>✕</button>}
        </div>
        <select className="form-select" style={{ width:180 }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Types</option>
          {SERVANT_TYPES.map(t => <option key={t} value={t}>{SERVANT_EMOJI[t]} {TYPE_LABELS[t]}</option>)}
        </select>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="empty-state">
          <div className="icon">🔍</div>
          <p>{search ? `No results for "${search}"` : 'No service workers registered yet'}</p>
        </div>
      ) : (
        SERVANT_TYPES.filter(t => grouped[t]?.length > 0).map(type => (
          <div key={type} className="servant-section">
            <div className="servant-section-title">
              <span>{SERVANT_EMOJI[type]}</span>
              {TYPE_LABELS[type]}
              <span style={{ marginLeft:'auto', fontSize:11, fontWeight:500, color:'var(--gray-400)' }}>
                {grouped[type].filter(s=>s.isAvailable).length} free / {grouped[type].length} total
              </span>
            </div>

            <div className="servant-grid">
              {grouped[type].map(servant => (
                <div key={servant._id} className="servant-card">
                  <div className="servant-avatar">{servant.name?.charAt(0).toUpperCase()}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:700, fontSize:14, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                      {servant.name}
                    </div>
                    <div style={{ fontSize:12, color:'var(--gray-500)', marginTop:2 }}>📞 {servant.phone}</div>
                    <div style={{ marginTop:6 }}>
                      <span className={`badge badge-${servant.isAvailable?'free':'busy'}`}>
                        <span className={`status-dot ${servant.isAvailable?'free':'busy'}`} />
                        {servant.isAvailable ? 'Free' : 'Busy'}
                      </span>
                    </div>
                  </div>

                  {/* Admin can toggle any servant's status */}
                  {isAdmin && (
                    <button
                      onClick={() => handleAdminToggle(servant._id, servant.isAvailable)}
                      className={`toggle-btn ${servant.isAvailable?'free':'busy'}`}
                      style={{ fontSize:11, padding:'5px 10px', flexShrink:0 }}>
                      {servant.isAvailable ? '→ Busy' : '→ Free'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
