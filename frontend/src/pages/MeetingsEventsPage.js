import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const CATEGORY_EMOJI = { festival:'🪔', party:'🎊', sports:'⚽', cultural:'🎭', other:'🎉' };

function ItemPage({ title, icon, fetchFn, createFn, updateFn, deleteFn, fields, isEvent }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState({});
  const [saving, setSaving]   = useState(false);

  const emptyForm = () => {
    const obj = {};
    fields.forEach(f => obj[f.key] = f.default || '');
    return obj;
  };

  const load = () => fetchFn().then(r => setItems(r.data.data)).catch(()=>{}).finally(()=>setLoading(false));
  useEffect(()=>{ load(); },[]);

  const openCreate = () => { setEditing(null); setForm(emptyForm()); setShowModal(true); };
  const openEdit   = (item) => { setEditing(item); setForm(Object.fromEntries(fields.map(f=>[f.key, item[f.key]||'']))); setShowModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) {
        const r = await updateFn(editing._id, form);
        setItems(p => p.map(i => i._id===editing._id ? r.data.data : i));
        toast.success('Updated successfully');
      } else {
        const r = await createFn(form);
        setItems(p => [...p, r.data.data].sort((a,b)=>new Date(a.date)-new Date(b.date)));
        toast.success('Created successfully!');
      }
      setShowModal(false);
    } catch (err) { toast.error(err.response?.data?.message||'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try { await deleteFn(id); setItems(p=>p.filter(i=>i._id!==id)); toast.success('Deleted'); }
    catch { toast.error('Could not delete'); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:800 }}>{icon} {title}</h2>
          <p style={{ fontSize:13, color:'var(--gray-500)', marginTop:2 }}>
            {isEvent ? 'Events & parties happening this month' : 'All scheduled society meetings'}
          </p>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={openCreate}>+ Add {isEvent?'Event':'Meeting'}</button>}
      </div>

      {items.length === 0 ? (
        <div className="empty-state"><div className="icon">{icon}</div><p>No {title.toLowerCase()} scheduled</p></div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {items.map(item => (
            <div key={item._id} className="card">
              <div className="card-body" style={{ padding:'20px 24px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div style={{ display:'flex', gap:16, alignItems:'flex-start', flex:1 }}>
                    <div className="event-date-box">
                      <div className="day">{format(new Date(item.date),'dd')}</div>
                      <div className="month">{format(new Date(item.date),'MMM')}</div>
                    </div>
                    <div>
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                        <span style={{ fontWeight:700, fontSize:16 }}>
                          {isEvent && CATEGORY_EMOJI[item.category]} {item.title}
                        </span>
                        {isEvent && <span className="badge badge-member" style={{ textTransform:'capitalize' }}>{item.category}</span>}
                      </div>
                      {item.description && <p style={{ fontSize:13, color:'var(--gray-600)', marginBottom:8 }}>{item.description}</p>}
                      <div style={{ display:'flex', gap:16, fontSize:13, color:'var(--gray-500)' }}>
                        <span>⏰ {item.time}</span>
                        <span>📍 {item.venue}</span>
                        <span>📅 {format(new Date(item.date),'EEEE, dd MMMM yyyy')}</span>
                      </div>
                    </div>
                  </div>
                  {isAdmin && (
                    <div style={{ display:'flex', gap:6 }}>
                      <button className="btn btn-sm btn-secondary" onClick={()=>openEdit(item)}>✏️</button>
                      <button className="btn btn-sm btn-danger" onClick={()=>handleDelete(item._id)}>🗑️</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editing?'Edit':'New'} {isEvent?'Event':'Meeting'}</span>
              <button className="modal-close" onClick={()=>setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              {fields.map(f => (
                <div className="form-group" key={f.key}>
                  <label className="form-label">{f.label}</label>
                  {f.type === 'textarea' ? (
                    <textarea className="form-input" rows={3} placeholder={f.placeholder||''}
                      value={form[f.key]||''} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))} />
                  ) : f.type === 'select' ? (
                    <select className="form-select" value={form[f.key]||''} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))}>
                      {f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : (
                    <input className="form-input" type={f.type||'text'} placeholder={f.placeholder||''}
                      value={form[f.key]||''} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))} />
                  )}
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={()=>setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving?'Saving...':editing?'Update':'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Meetings Page
import { getMeetings, createMeeting, updateMeeting, deleteMeeting } from '../services/api';
export function MeetingsPage() {
  return <ItemPage
    title="Meetings" icon="📅"
    fetchFn={getMeetings} createFn={createMeeting} updateFn={updateMeeting} deleteFn={deleteMeeting}
    isEvent={false}
    fields={[
      { key:'title',       label:'Meeting Title',   placeholder:'e.g. Monthly General Meeting', required:true },
      { key:'date',        label:'Date',             type:'date', required:true },
      { key:'time',        label:'Time',             type:'time', required:true },
      { key:'venue',       label:'Venue',            placeholder:'e.g. Community Hall' },
      { key:'description', label:'Description',      type:'textarea', placeholder:'What will be discussed...' },
    ]}
  />;
}

// ── Events Page
import { getEvents, createEvent, updateEvent, deleteEvent } from '../services/api';
export function EventsPage() {
  return <ItemPage
    title="Events & Parties" icon="🎉"
    fetchFn={getEvents} createFn={createEvent} updateFn={updateEvent} deleteFn={deleteEvent}
    isEvent={true}
    fields={[
      { key:'title',    label:'Event Title',   placeholder:'e.g. Diwali Celebration', required:true },
      { key:'category', label:'Category',      type:'select', default:'other', options:[
        {value:'festival',label:'🪔 Festival'},{value:'party',label:'🎊 Party'},
        {value:'sports',label:'⚽ Sports'},{value:'cultural',label:'🎭 Cultural'},{value:'other',label:'🎉 Other'}
      ]},
      { key:'date',     label:'Date',          type:'date', required:true },
      { key:'time',     label:'Time',          type:'time', required:true },
      { key:'venue',    label:'Venue',         placeholder:'e.g. Rooftop Garden' },
      { key:'description', label:'Description', type:'textarea', placeholder:'Describe the event...' },
    ]}
  />;
}
