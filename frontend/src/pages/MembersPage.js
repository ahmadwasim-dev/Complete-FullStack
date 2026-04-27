import React, { useEffect, useState } from 'react';
import { getAllUsers, toggleUserStatus, deleteUser } from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const SERVANT_EMOJI = {
  plumber:'🔧', electrician:'⚡', ironman:'👔', carpenter:'🪚',
  painter:'🎨', cleaner:'🧹', security:'🛡️', gardener:'🌱', other:'🔨'
};

export default function MembersPage() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const load = () => getAllUsers().then(r => setUsers(r.data.data)).catch(()=>{}).finally(()=>setLoading(false));
  useEffect(() => { load(); }, []);

  const handleToggle = async (id, current) => {
    try {
      await toggleUserStatus(id, !current);
      setUsers(p => p.map(u => u._id===id ? {...u, isApproved:!current} : u));
      toast.success(current ? 'User suspended' : 'User reactivated');
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this user?')) return;
    try {
      await deleteUser(id);
      setUsers(p => p.filter(u => u._id !== id));
      toast.success('User deleted');
    } catch { toast.error('Could not delete'); }
  };

  const filtered = users.filter(u => {
    const matchSearch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole   = !roleFilter || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const memberCount  = users.filter(u=>u.role==='member').length;
  const servantCount = users.filter(u=>u.role==='servant').length;

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontSize:22, fontWeight:800 }}>👥 Manage Members</h2>
        <p style={{ fontSize:13, color:'var(--gray-500)', marginTop:2 }}>
          {memberCount} members · {servantCount} service workers
        </p>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom:20 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background:'#DBEAFE' }}>🏠</div>
          <div className="stat-info"><div className="value">{memberCount}</div><div className="label">Society Members</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background:'#D1FAE5' }}>🔧</div>
          <div className="stat-info"><div className="value">{servantCount}</div><div className="label">Service Workers</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background:'#FEE2E2' }}>🚫</div>
          <div className="stat-info"><div className="value">{users.filter(u=>!u.isApproved).length}</div><div className="label">Suspended</div></div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:12, marginBottom:16 }}>
        <div className="search-bar" style={{ flex:1, margin:0 }}>
          <span className="search-icon">🔍</span>
          <input placeholder="Search by name or email..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width:160 }} value={roleFilter} onChange={e=>setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="member">🏠 Members</option>
          <option value="servant">🔧 Servants</option>
        </select>
      </div>

      {/* Table */}
      <div className="card">
        <div style={{ overflowX:'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Contact</th>
                <th>Role / Type</th>
                <th>Details</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign:'center', padding:32, color:'var(--gray-400)' }}>No users found</td></tr>
              ) : filtered.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{
                        width:34, height:34, borderRadius:'50%', background:'var(--primary-light)',
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:13, fontWeight:700, color:'var(--primary)', flexShrink:0
                      }}>
                        {u.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight:600, fontSize:13 }}>{u.name}</div>
                        <div style={{ fontSize:11, color:'var(--gray-400)' }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize:13 }}>📞 {u.phone}</td>
                  <td>
                    <span className={`badge badge-${u.role}`} style={{ textTransform:'capitalize' }}>
                      {u.role === 'servant' ? `${SERVANT_EMOJI[u.servantType]||'🔧'} ${u.servantType||'servant'}` : u.role}
                    </span>
                  </td>
                  <td style={{ fontSize:12, color:'var(--gray-500)' }}>
                    {u.role === 'member' ? `${u.flatNumber||'—'} · ${u.societyBlock||'—'}` :
                     u.role === 'servant' ? (
                       <span className={`badge badge-${u.isAvailable?'free':'busy'}`}>
                         {u.isAvailable ? '✅ Free' : '🔴 Busy'}
                       </span>
                     ) : '—'}
                  </td>
                  <td>
                    <span className={`badge ${u.isApproved ? 'badge-free' : 'badge-busy'}`}>
                      {u.isApproved ? '✅ Active' : '🚫 Suspended'}
                    </span>
                  </td>
                  <td style={{ fontSize:12, color:'var(--gray-500)' }}>
                    {format(new Date(u.createdAt), 'dd MMM yyyy')}
                  </td>
                  <td>
                    <div style={{ display:'flex', gap:4 }}>
                      <button
                        className={`btn btn-sm ${u.isApproved ? 'btn-secondary' : 'btn-success'}`}
                        onClick={() => handleToggle(u._id, u.isApproved)}
                        title={u.isApproved ? 'Suspend' : 'Reactivate'}>
                        {u.isApproved ? '🚫' : '✅'}
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(u._id)} title="Delete">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
