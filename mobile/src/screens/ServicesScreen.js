import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, ActivityIndicator, Alert, ScrollView
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { apiGetServants, apiToggleAvail } from '../services/api';
import { COLORS, SERVANT_EMOJI, TYPE_LABELS, SERVANT_TYPES, S } from '../theme';

export default function ServicesScreen() {
  const { user, updateUser } = useAuth();
  const [grouped, setGrouped]   = useState({});
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(true);
  const [toggling, setToggling] = useState(false);

  const load = useCallback((q='') => {
    const params = q ? { search: q } : {};
    apiGetServants(params)
      .then(r => setGrouped(r.data.grouped))
      .catch(()=>{})
      .finally(()=>setLoading(false));
  }, []);

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleToggle = async () => {
    setToggling(true);
    try {
      const r = await apiToggleAvail();
      updateUser({ isAvailable: r.data.data.isAvailable });
      Alert.alert('Status Updated', r.data.message);
      load(search);
    } catch { Alert.alert('Error','Failed'); }
    finally { setToggling(false); }
  };

  const totalFree = Object.values(grouped).flat().filter(s=>s.isAvailable).length;
  const total     = Object.values(grouped).flat().length;

  if (loading) return <View style={S.emptyWrap}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  return (
    <ScrollView style={S.container} contentContainerStyle={{ padding:16 }}>

      {/* Header */}
      <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
        <View>
          <Text style={S.title}>🔧 Services</Text>
          <Text style={S.subtitle}>{totalFree} available · {total} total</Text>
        </View>
        {user?.role === 'servant' && (
          <TouchableOpacity
            style={[styles.toggleBtn, user.isAvailable ? styles.free : styles.busy]}
            onPress={handleToggle} disabled={toggling}>
            {toggling
              ? <ActivityIndicator size="small" color={user.isAvailable?COLORS.success:COLORS.danger} />
              : <Text style={[styles.toggleText, { color: user.isAvailable?COLORS.success:COLORS.danger }]}>
                  {user.isAvailable ? '→ Mark Busy' : '→ Mark Free'}
                </Text>
            }
          </TouchableOpacity>
        )}
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Text style={{ fontSize:16 }}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name..."
          placeholderTextColor={COLORS.gray400}
          value={search} onChangeText={setSearch}
        />
        {search !== '' && (
          <TouchableOpacity onPress={()=>setSearch('')}>
            <Text style={{ color: COLORS.gray400, fontSize:16 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Grouped servant list */}
      {Object.keys(grouped).length === 0 ? (
        <View style={S.emptyWrap}>
          <Text style={S.emptyIcon}>🔍</Text>
          <Text style={S.emptyText}>{search ? `No results for "${search}"` : 'No service workers registered yet'}</Text>
        </View>
      ) : (
        SERVANT_TYPES.filter(t => grouped[t]?.length > 0).map(type => (
          <View key={type} style={{ marginBottom:20 }}>
            {/* Section title */}
            <View style={styles.sectionTitle}>
              <Text style={{ fontSize:16 }}>{SERVANT_EMOJI[type]}</Text>
              <Text style={styles.sectionTitleText}>{TYPE_LABELS[type]}</Text>
              <Text style={styles.sectionCount}>
                {grouped[type].filter(s=>s.isAvailable).length} free / {grouped[type].length}
              </Text>
            </View>

            {grouped[type].map(servant => (
              <View key={servant._id} style={styles.servantCard}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{servant.name?.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={{ flex:1 }}>
                  <Text style={{ fontWeight:'700', fontSize:14, color: COLORS.gray900 }}>{servant.name}</Text>
                  <Text style={{ fontSize:12, color: COLORS.gray500, marginTop:2 }}>📞 {servant.phone}</Text>
                </View>
                <View style={[styles.statusBadge, servant.isAvailable ? styles.freeBadge : styles.busyBadge]}>
                  <View style={[styles.dot, { backgroundColor: servant.isAvailable?COLORS.success:COLORS.danger }]} />
                  <Text style={[styles.statusText, { color: servant.isAvailable?COLORS.success:COLORS.danger }]}>
                    {servant.isAvailable ? 'Free' : 'Busy'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ))
      )}

      <View style={{ height:20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  toggleBtn:    { paddingHorizontal:14, paddingVertical:9, borderRadius:20, borderWidth:1.5 },
  free:         { backgroundColor:'#D1FAE5', borderColor:'#A7F3D0' },
  busy:         { backgroundColor:'#FEE2E2', borderColor:'#FCA5A5' },
  toggleText:   { fontSize:12, fontWeight:'700' },
  searchBar:    { flexDirection:'row', alignItems:'center', gap:10, backgroundColor: COLORS.white, borderWidth:1.5, borderColor: COLORS.gray300, borderRadius:10, padding:12, marginBottom:16 },
  searchInput:  { flex:1, fontSize:14, color: COLORS.gray900 },
  sectionTitle: { flexDirection:'row', alignItems:'center', gap:8, paddingBottom:8, marginBottom:8, borderBottomWidth:2, borderBottomColor: COLORS.gray200 },
  sectionTitleText: { fontSize:14, fontWeight:'700', color: COLORS.gray700, flex:1 },
  sectionCount: { fontSize:11, color: COLORS.gray400 },
  servantCard:  { backgroundColor: COLORS.white, borderRadius:10, padding:14, marginBottom:8, flexDirection:'row', alignItems:'center', gap:12, borderWidth:1, borderColor: COLORS.gray200 },
  avatar:       { width:42, height:42, borderRadius:21, backgroundColor: COLORS.primaryLight, alignItems:'center', justifyContent:'center' },
  avatarText:   { fontSize:16, fontWeight:'700', color: COLORS.primary },
  statusBadge:  { flexDirection:'row', alignItems:'center', gap:4, paddingHorizontal:8, paddingVertical:4, borderRadius:12 },
  freeBadge:    { backgroundColor:'#D1FAE5' },
  busyBadge:    { backgroundColor:'#FEE2E2' },
  dot:          { width:6, height:6, borderRadius:3 },
  statusText:   { fontSize:11, fontWeight:'700' },
});
