import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { apiGetAnnouncements, apiGetMeetings, apiGetEvents, apiGetServants, apiToggleAvail } from '../services/api';
import { COLORS, SERVANT_EMOJI, S } from '../theme';
import { format, isToday, isTomorrow, differenceInDays } from 'date-fns';

export default function HomeScreen({ navigation }) {
  const { user, updateUser } = useAuth();
  const [data, setData]       = useState({ announcements:[], meetings:[], events:[], servants:[] });
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    Promise.all([apiGetAnnouncements(), apiGetMeetings(), apiGetEvents(), apiGetServants()])
      .then(([a, m, e, s]) => setData({
        announcements: a.data.data.slice(0,3),
        meetings:      m.data.data.slice(0,3),
        events:        e.data.data.slice(0,3),
        servants:      s.data.data,
      }))
      .catch(()=>{})
      .finally(()=>setLoading(false));
  }, []);

  const handleToggle = async () => {
    setToggling(true);
    try {
      const r = await apiToggleAvail();
      updateUser({ isAvailable: r.data.data.isAvailable });
      Alert.alert('Status Updated', r.data.message);
    } catch { Alert.alert('Error','Could not update status'); }
    finally { setToggling(false); }
  };

  const dateLabel = (d) => {
    const dt = new Date(d);
    if (isToday(dt)) return '🔴 Today';
    if (isTomorrow(dt)) return '🟡 Tomorrow';
    return `in ${differenceInDays(dt, new Date())} days`;
  };

  const freeCount = data.servants.filter(s=>s.isAvailable).length;

  if (loading) return <View style={S.emptyWrap}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  return (
    <ScrollView style={S.container} contentContainerStyle={{ padding:16 }}>

      {/* Welcome banner */}
      <View style={styles.banner}>
        <View>
          <Text style={styles.bannerTitle}>
            {user?.role==='admin'?'👑':user?.role==='servant'?'🔧':'🏠'} Hi, {user?.name?.split(' ')[0]}!
          </Text>
          <Text style={styles.bannerSub}>
            {user?.role==='member' ? `${user.flatNumber||'Society'} Member` :
             user?.role==='servant' ? `${user.servantType?.charAt(0).toUpperCase()+user.servantType?.slice(1)||'Servant'}` :
             'Society Admin'}
          </Text>
        </View>
        {user?.role==='servant' && (
          <TouchableOpacity style={[styles.toggleBtn, user.isAvailable ? styles.free : styles.busy]} onPress={handleToggle} disabled={toggling}>
            {toggling
              ? <ActivityIndicator size="small" color={user.isAvailable?COLORS.success:COLORS.danger} />
              : <Text style={[styles.toggleBtnText, { color: user.isAvailable?COLORS.success:COLORS.danger }]}>
                  {user.isAvailable ? '→ Busy' : '→ Free'}
                </Text>
            }
          </TouchableOpacity>
        )}
      </View>

      {/* Stats row */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom:16 }}>
        {[
          { icon:'📢', value: data.announcements.length, label:'Notices',  color:'#EDE8FA' },
          { icon:'📅', value: data.meetings.length,      label:'Meetings', color:'#DBEAFE' },
          { icon:'🎉', value: data.events.length,        label:'Events',   color:'#FEF3C7' },
          { icon:'✅', value: freeCount,                 label:'Available',color:'#D1FAE5' },
        ].map((s,i) => (
          <View key={i} style={[styles.statCard, { marginRight:10 }]}>
            <View style={[styles.statIcon, { backgroundColor: s.color }]}><Text style={{ fontSize:18 }}>{s.icon}</Text></View>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Latest Announcements */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={S.sectionTitle}>📢 Announcements</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Announcements')}>
            <Text style={styles.seeAll}>See All →</Text>
          </TouchableOpacity>
        </View>
        {data.announcements.length === 0
          ? <Text style={{ color: COLORS.gray400, fontSize:13 }}>No announcements yet</Text>
          : data.announcements.map(a => (
            <View key={a._id} style={[styles.annCard, { borderLeftColor: a.priority==='high'?COLORS.danger:a.priority==='medium'?COLORS.warning:COLORS.success }]}>
              <Text style={{ fontWeight:'700', fontSize:14, color: COLORS.gray900 }}>{a.title}</Text>
              <Text style={{ fontSize:12, color: COLORS.gray600, marginTop:3 }} numberOfLines={2}>{a.content}</Text>
              <Text style={{ fontSize:11, color: COLORS.gray400, marginTop:4 }}>{format(new Date(a.createdAt),'dd MMM yyyy')}</Text>
            </View>
          ))
        }
      </View>

      {/* Upcoming Events */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={S.sectionTitle}>🎉 This Month</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Events')}>
            <Text style={styles.seeAll}>See All →</Text>
          </TouchableOpacity>
        </View>
        {data.events.length === 0
          ? <Text style={{ color: COLORS.gray400, fontSize:13 }}>No events this month</Text>
          : data.events.map(ev => (
            <View key={ev._id} style={[S.card, { flexDirection:'row', gap:12 }]}>
              <View style={styles.dateBox}>
                <Text style={styles.dateDay}>{format(new Date(ev.date),'dd')}</Text>
                <Text style={styles.dateMon}>{format(new Date(ev.date),'MMM')}</Text>
              </View>
              <View style={{ flex:1 }}>
                <Text style={{ fontWeight:'700', fontSize:14 }}>{ev.title}</Text>
                <Text style={{ fontSize:12, color: COLORS.gray500, marginTop:2 }}>⏰ {ev.time}  📍 {ev.venue}</Text>
                <Text style={{ fontSize:11, color: COLORS.primary, fontWeight:'700', marginTop:4 }}>{dateLabel(ev.date)}</Text>
              </View>
            </View>
          ))
        }
      </View>

      {/* Upcoming Meetings */}
      {data.meetings.length > 0 && (
        <View style={styles.section}>
          <Text style={S.sectionTitle}>📅 Upcoming Meetings</Text>
          {data.meetings.map(m => (
            <View key={m._id} style={[S.card, { flexDirection:'row', gap:12 }]}>
              <View style={[styles.dateBox, { backgroundColor:'#DBEAFE' }]}>
                <Text style={[styles.dateDay, { color:'#1E40AF' }]}>{format(new Date(m.date),'dd')}</Text>
                <Text style={[styles.dateMon, { color:'#1E40AF' }]}>{format(new Date(m.date),'MMM')}</Text>
              </View>
              <View style={{ flex:1 }}>
                <Text style={{ fontWeight:'700', fontSize:14 }}>{m.title}</Text>
                <Text style={{ fontSize:12, color: COLORS.gray500, marginTop:2 }}>⏰ {m.time}  📍 {m.venue}</Text>
                <Text style={{ fontSize:11, color: COLORS.primary, fontWeight:'700', marginTop:4 }}>{dateLabel(m.date)}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={{ height:20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: COLORS.primary, borderRadius:14, padding:20, marginBottom:16,
    flexDirection:'row', alignItems:'center', justifyContent:'space-between',
  },
  bannerTitle: { fontSize:20, fontWeight:'800', color: COLORS.white },
  bannerSub:   { fontSize:13, color:'rgba(255,255,255,0.75)', marginTop:2 },
  toggleBtn:   { paddingHorizontal:14, paddingVertical:8, borderRadius:20, borderWidth:1.5 },
  free:        { backgroundColor:'#D1FAE5', borderColor:'#A7F3D0' },
  busy:        { backgroundColor:'#FEE2E2', borderColor:'#FCA5A5' },
  toggleBtnText: { fontSize:12, fontWeight:'700' },
  statCard:    { backgroundColor: COLORS.white, borderRadius:12, padding:14, width:90, alignItems:'center', borderWidth:1, borderColor: COLORS.gray200 },
  statIcon:    { width:40, height:40, borderRadius:10, alignItems:'center', justifyContent:'center', marginBottom:6 },
  statValue:   { fontSize:20, fontWeight:'800', color: COLORS.gray900 },
  statLabel:   { fontSize:11, color: COLORS.gray500, marginTop:2 },
  section:     { marginBottom:20 },
  sectionHeader:{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:10 },
  seeAll:      { fontSize:13, color: COLORS.primary, fontWeight:'600' },
  annCard:     { backgroundColor: COLORS.white, borderRadius:10, padding:14, marginBottom:10, borderLeftWidth:4, borderWidth:1, borderColor: COLORS.gray200 },
  dateBox:     { width:52, height:58, backgroundColor: COLORS.primaryLight, borderRadius:10, alignItems:'center', justifyContent:'center' },
  dateDay:     { fontSize:20, fontWeight:'800', color: COLORS.primary },
  dateMon:     { fontSize:10, fontWeight:'700', color: COLORS.primary, textTransform:'uppercase' },
});
