import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Modal, StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, S } from '../theme';
import { format } from 'date-fns';

// ─────────────────────────────────────────────
// ANNOUNCEMENTS
// ─────────────────────────────────────────────
import { apiGetAnnouncements, apiCreateAnnouncement } from '../services/api';

export function AnnouncementsScreen() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ title:'', content:'', priority:'medium' });
  const [saving, setSaving]   = useState(false);

  const load = () => apiGetAnnouncements().then(r=>setItems(r.data.data)).catch(()=>{}).finally(()=>setLoading(false));
  useEffect(()=>{ load(); },[]);

  const handleCreate = async () => {
    if (!form.title || !form.content) return Alert.alert('Error','Title and content required');
    setSaving(true);
    try {
      const r = await apiCreateAnnouncement(form);
      setItems(p=>[r.data.data,...p]);
      setModal(false); setForm({ title:'', content:'', priority:'medium' });
      Alert.alert('Posted!','Announcement published successfully');
    } catch (err) { Alert.alert('Error',err.response?.data?.message||'Error'); }
    finally { setSaving(false); }
  };

  const PRIORITY_COLOR = { high: COLORS.danger, medium: COLORS.warning, low: COLORS.success };

  if (loading) return <View style={S.emptyWrap}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  return (
    <View style={{ flex:1, backgroundColor: COLORS.gray50 }}>
      <ScrollView contentContainerStyle={{ padding:16 }}>
        {isAdmin && (
          <TouchableOpacity style={[S.btn, S.btnPrimary, { marginBottom:16 }]} onPress={()=>setModal(true)}>
            <Text style={S.btnText}>+ New Announcement</Text>
          </TouchableOpacity>
        )}

        {items.length === 0 ? (
          <View style={S.emptyWrap}><Text style={S.emptyIcon}>📭</Text><Text style={S.emptyText}>No announcements yet</Text></View>
        ) : items.map(a => (
          <View key={a._id} style={[S.card, { borderLeftWidth:4, borderLeftColor: PRIORITY_COLOR[a.priority] }]}>
            <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6 }}>
              <Text style={{ fontWeight:'800', fontSize:15, flex:1, color: COLORS.gray900 }}>{a.title}</Text>
              <View style={[styles.pBadge, { backgroundColor: a.priority==='high'?'#FEE2E2':a.priority==='medium'?'#FEF3C7':'#D1FAE5' }]}>
                <Text style={{ fontSize:10, fontWeight:'700', color: PRIORITY_COLOR[a.priority], textTransform:'capitalize' }}>{a.priority}</Text>
              </View>
            </View>
            <Text style={{ fontSize:13, color: COLORS.gray600, lineHeight:19 }}>{a.content}</Text>
            <Text style={{ fontSize:11, color: COLORS.gray400, marginTop:8 }}>
              👤 {a.postedBy?.name||'Admin'}  ·  📅 {format(new Date(a.createdAt),'dd MMM yyyy')}
            </Text>
          </View>
        ))}
        <View style={{ height:20 }} />
      </ScrollView>

      {/* Create Modal */}
      <Modal visible={modal} animationType="slide" presentationStyle="pageSheet" onRequestClose={()=>setModal(false)}>
        <View style={{ flex:1, backgroundColor: COLORS.white }}>
          <View style={styles.modalHeader}>
            <Text style={{ fontSize:17, fontWeight:'800' }}>New Announcement</Text>
            <TouchableOpacity onPress={()=>setModal(false)}><Text style={{ fontSize:22, color: COLORS.gray400 }}>✕</Text></TouchableOpacity>
          </View>
          <ScrollView style={{ padding:20 }} keyboardShouldPersistTaps="handled">
            <Text style={S.label}>Title</Text>
            <TextInput style={S.input} placeholder="Announcement title" placeholderTextColor={COLORS.gray400} value={form.title} onChangeText={v=>setForm(p=>({...p,title:v}))} />
            <Text style={S.label}>Content</Text>
            <TextInput style={[S.input,{height:100,textAlignVertical:'top'}]} multiline placeholder="Details..." placeholderTextColor={COLORS.gray400} value={form.content} onChangeText={v=>setForm(p=>({...p,content:v}))} />
            <Text style={S.label}>Priority</Text>
            <View style={{ flexDirection:'row', gap:8, marginBottom:20 }}>
              {['low','medium','high'].map(p=>(
                <TouchableOpacity key={p} style={[styles.pBtn, form.priority===p && styles.pBtnActive]} onPress={()=>setForm(prev=>({...prev,priority:p}))}>
                  <Text style={[styles.pBtnText, form.priority===p && { color: COLORS.primary }]}>{p.charAt(0).toUpperCase()+p.slice(1)}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={[S.btn, S.btnPrimary]} onPress={handleCreate} disabled={saving}>
              {saving ? <ActivityIndicator color="white" /> : <Text style={S.btnText}>Post Announcement</Text>}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

// ─────────────────────────────────────────────
// MEETINGS
// ─────────────────────────────────────────────
import { apiGetMeetings } from '../services/api';

export function MeetingsScreen() {
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    apiGetMeetings().then(r=>setItems(r.data.data)).catch(()=>{}).finally(()=>setLoading(false));
  },[]);

  if (loading) return <View style={S.emptyWrap}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  return (
    <ScrollView style={S.container} contentContainerStyle={{ padding:16 }}>
      {items.length === 0 ? (
        <View style={S.emptyWrap}><Text style={S.emptyIcon}>📅</Text><Text style={S.emptyText}>No meetings scheduled</Text></View>
      ) : items.map(m => (
        <View key={m._id} style={[S.card, { flexDirection:'row', gap:12 }]}>
          <View style={styles.dateBox}>
            <Text style={styles.dateDay}>{format(new Date(m.date),'dd')}</Text>
            <Text style={styles.dateMon}>{format(new Date(m.date),'MMM')}</Text>
          </View>
          <View style={{ flex:1 }}>
            <Text style={{ fontWeight:'800', fontSize:15, color: COLORS.gray900 }}>{m.title}</Text>
            <Text style={{ fontSize:12, color: COLORS.gray500, marginTop:4 }}>⏰ {m.time}  📍 {m.venue}</Text>
            <Text style={{ fontSize:12, color: COLORS.gray500, marginTop:2 }}>📅 {format(new Date(m.date),'EEEE, dd MMMM yyyy')}</Text>
            {m.description ? <Text style={{ fontSize:12, color: COLORS.gray600, marginTop:6 }}>{m.description}</Text> : null}
          </View>
        </View>
      ))}
      <View style={{ height:20 }} />
    </ScrollView>
  );
}

// ─────────────────────────────────────────────
// EVENTS
// ─────────────────────────────────────────────
import { apiGetEvents } from '../services/api';
const CAT_EMOJI = { festival:'🪔', party:'🎊', sports:'⚽', cultural:'🎭', other:'🎉' };

export function EventsScreen() {
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    apiGetEvents().then(r=>setItems(r.data.data)).catch(()=>{}).finally(()=>setLoading(false));
  },[]);

  if (loading) return <View style={S.emptyWrap}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  return (
    <ScrollView style={S.container} contentContainerStyle={{ padding:16 }}>
      {items.length === 0 ? (
        <View style={S.emptyWrap}><Text style={S.emptyIcon}>🎉</Text><Text style={S.emptyText}>No events this month</Text></View>
      ) : items.map(ev => (
        <View key={ev._id} style={[S.card, { flexDirection:'row', gap:12 }]}>
          <View style={[styles.dateBox, { backgroundColor:'#FEF3C7' }]}>
            <Text style={[styles.dateDay, { color:'#92400E' }]}>{format(new Date(ev.date),'dd')}</Text>
            <Text style={[styles.dateMon, { color:'#92400E' }]}>{format(new Date(ev.date),'MMM')}</Text>
          </View>
          <View style={{ flex:1 }}>
            <Text style={{ fontWeight:'800', fontSize:15, color: COLORS.gray900 }}>
              {CAT_EMOJI[ev.category]} {ev.title}
            </Text>
            <Text style={{ fontSize:12, color: COLORS.gray500, marginTop:4 }}>⏰ {ev.time}  📍 {ev.venue}</Text>
            <Text style={{ fontSize:12, color: COLORS.gray500, marginTop:2 }}>📅 {format(new Date(ev.date),'EEEE, dd MMMM yyyy')}</Text>
            {ev.description ? <Text style={{ fontSize:12, color: COLORS.gray600, marginTop:6 }}>{ev.description}</Text> : null}
          </View>
        </View>
      ))}
      <View style={{ height:20 }} />
    </ScrollView>
  );
}

// Shared styles
const styles = StyleSheet.create({
  pBadge:   { paddingHorizontal:8, paddingVertical:3, borderRadius:10 },
  pBtn:     { flex:1, padding:10, borderRadius:8, borderWidth:1.5, borderColor: COLORS.gray300, alignItems:'center' },
  pBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  pBtnText: { fontSize:13, fontWeight:'600', color: COLORS.gray500 },
  modalHeader: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', padding:20, borderBottomWidth:1, borderBottomColor: COLORS.gray200 },
  dateBox:  { width:52, height:58, backgroundColor: COLORS.primaryLight, borderRadius:10, alignItems:'center', justifyContent:'center' },
  dateDay:  { fontSize:20, fontWeight:'800', color: COLORS.primary },
  dateMon:  { fontSize:10, fontWeight:'700', color: COLORS.primary, textTransform:'uppercase' },
});

export default AnnouncementsScreen;
