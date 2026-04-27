import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const EMPTY = { title:'', content:'', priority:'medium' };

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [saving, setSaving]     = useState(false);

  const load = () => getAnnouncements().then(r => setItems(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };
  const openEdit   = (a)  => { setEditing(a); setForm({ title:a.title, content:a.content, priority:a.priority }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.title || !form.content) return toast.error('Title and content are required');
    setSaving(true);
    try {
      if (editing) {
        const r = await updateAnnouncement(editing._id, form);
        setItems(p => p.map(i => i._id === editing._id ? r.data.data : i));
        toast.success('Announcement updated');
      } else {
        const r = await createAnnouncement(form);
        setItems(p => [r.data.data, ...p]);
        toast.success('Announcement posted!');
      }
      setShowModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await deleteAnnouncement(id);
      setItems(p => p.filter(i => i._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Could not delete'); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:800 }}> Announcements</h2>
          <p style={{ fontSize:13, color:'var(--gray-500)', marginTop:2 }}>{items.length} announcements from society admin</p>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={openCreate}>+ New Announcement</button>}
      </div>

      {items.length === 0 ? (
        <div className="empty-state"><div className="icon"></div><p>No announcements yet</p></div>
      ) : (
        items.map(a => (
          <div key={a._id} className={`announcement-card ${a.priority}`}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
                  <span style={{ fontWeight:700, fontSize:16 }}>{a.title}</span>
                  <span className={`badge badge-${a.priority}`}>{a.priority}</span>
                </div>
                <p style={{ fontSize:14, color:'var(--gray-700)', lineHeight:1.6 }}>{a.content}</p>
                <div style={{ marginTop:10, fontSize:12, color:'var(--gray-400)', display:'flex', gap:16 }}>
                  <span> {a.postedBy?.name || 'Admin'}</span>
                  <span> {format(new Date(a.createdAt), 'dd MMM yyyy · hh:mm a')}</span>
                </div>
              </div>
              {isAdmin && (
                <div style={{ display:'flex', gap:6, marginLeft:12 }}>
                  <button className="btn btn-sm btn-secondary" onClick={() => openEdit(a)}></button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(a._id)}></button>
                </div>
              )}
            </div>
          </div>
        ))
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editing ? 'Edit Announcement' : 'New Announcement'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Title</label>
                <input className="form-input" placeholder="Announcement title"
                  value={form.title} onChange={e => setForm(p => ({...p, title:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Content</label>
                <textarea className="form-input" rows={4} placeholder="Write announcement details..."
                  value={form.content} onChange={e => setForm(p => ({...p, content:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-select" value={form.priority} onChange={e => setForm(p => ({...p, priority:e.target.value}))}>
                  <option value="low">🟢 Low</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="high">🔴 High</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Update' : 'Post Announcement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
