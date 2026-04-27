import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { apiUpdateProfile } from '../services/api';
import { COLORS, SERVANT_EMOJI, S } from '../theme';

export default function ProfileScreen() {
  const { user, updateUser, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [form, setForm]       = useState({ name:user?.name||'', phone:user?.phone||'', flatNumber:user?.flatNumber||'', societyBlock:user?.societyBlock||'' });

  const set = (k,v) => setForm(p=>({...p,[k]:v}));
  const initials = user?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2)||'U';

  const handleSave = async () => {
    setSaving(true);
    try {
      const r = await apiUpdateProfile(form);
      updateUser(r.data.data);
      setEditing(false);
      Alert.alert('Success','Profile updated!');
    } catch (err) { Alert.alert('Error', err.response?.data?.message||'Error'); }
    finally { setSaving(false); }
  };

  const handleLogout = () => {
    Alert.alert('Logout','Are you sure you want to logout?',[
      { text:'Cancel', style:'cancel' },
      { text:'Logout', style:'destructive', onPress: logout },
    ]);
  };

  const ROLE_LABEL = {
    admin:   '👑 Society Admin',
    member:  '🏠 Society Member',
    servant: `${SERVANT_EMOJI[user?.servantType]||'🔧'} ${user?.servantType?.charAt(0).toUpperCase()+user?.servantType?.slice(1)||'Servant'}`
  };

  const INFO_ROWS = [
    { label:'Full Name',    value: user?.name },
    { label:'Email',        value: user?.email },
    { label:'Phone',        value: user?.phone },
    user?.role==='member' && { label:'Flat No.',  value: user?.flatNumber||'—' },
    user?.role==='member' && { label:'Block',     value: user?.societyBlock||'—' },
    user?.role==='servant' && { label:'Service', value: user?.servantType?.charAt(0).toUpperCase()+user?.servantType?.slice(1) },
    user?.role==='servant' && { label:'Status',  value: user?.isAvailable ? '✅ Free' : '🔴 Busy' },
  ].filter(Boolean);

  return (
    <ScrollView style={S.container} contentContainerStyle={{ padding:16 }}>

      {/* Header card */}
      <View style={styles.header}>
        <View style={styles.avatarLg}><Text style={styles.avatarText}>{initials}</Text></View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.role}>{ROLE_LABEL[user?.role]}</Text>
        {user?.role==='servant' && (
          <View style={[styles.statusPill, user.isAvailable?styles.freeP:styles.busyP]}>
            <Text style={[styles.statusPillText, { color: user.isAvailable?'#6EE7B7':'#FCA5A5' }]}>
              {user.isAvailable ? '● Available' : '● Busy'}
            </Text>
          </View>
        )}
      </View>

      {/* Info card */}
      <View style={S.card}>
        <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
          <Text style={[S.sectionTitle, { marginBottom:0 }]}>Account Details</Text>
          <TouchableOpacity onPress={() => setEditing(!editing)}>
            <Text style={{ color: COLORS.primary, fontWeight:'700', fontSize:13 }}>{editing ? '✕ Cancel' : '✏️ Edit'}</Text>
          </TouchableOpacity>
        </View>

        {!editing ? (
          INFO_ROWS.map(row => (
            <View key={row.label} style={styles.infoRow}>
              <Text style={styles.infoLabel}>{row.label}</Text>
              <Text style={styles.infoValue}>{row.value}</Text>
            </View>
          ))
        ) : (
          <>
            <Text style={S.label}>Full Name</Text>
            <TextInput style={S.input} value={form.name} onChangeText={v=>set('name',v)} placeholderTextColor={COLORS.gray400} />
            <Text style={S.label}>Phone</Text>
            <TextInput style={S.input} value={form.phone} onChangeText={v=>set('phone',v)} keyboardType="phone-pad" placeholderTextColor={COLORS.gray400} />
            {user?.role==='member' && <>
              <Text style={S.label}>Flat No.</Text>
              <TextInput style={S.input} value={form.flatNumber} onChangeText={v=>set('flatNumber',v)} placeholderTextColor={COLORS.gray400} />
              <Text style={S.label}>Block / Wing</Text>
              <TextInput style={S.input} value={form.societyBlock} onChangeText={v=>set('societyBlock',v)} placeholderTextColor={COLORS.gray400} />
            </>}
            <TouchableOpacity style={[S.btn, S.btnPrimary]} onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator color="white" /> : <Text style={S.btnText}>Save Changes</Text>}
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Logout */}
      <TouchableOpacity style={[S.btn, { borderWidth:1.5, borderColor: COLORS.danger, backgroundColor:'#FEF2F2', marginTop:8 }]} onPress={handleLogout}>
        <Text style={{ color: COLORS.danger, fontWeight:'700', fontSize:14 }}>🚪 Logout</Text>
      </TouchableOpacity>

      <View style={{ height:30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header:      { backgroundColor: COLORS.primary, borderRadius:16, padding:24, alignItems:'center', marginBottom:16 },
  avatarLg:    { width:72, height:72, borderRadius:36, backgroundColor:'rgba(255,255,255,0.2)', borderWidth:3, borderColor:'rgba(255,255,255,0.4)', alignItems:'center', justifyContent:'center', marginBottom:12 },
  avatarText:  { fontSize:28, fontWeight:'800', color: COLORS.white },
  name:        { fontSize:22, fontWeight:'800', color: COLORS.white },
  role:        { fontSize:14, color:'rgba(255,255,255,0.8)', marginTop:4 },
  statusPill:  { marginTop:10, paddingHorizontal:14, paddingVertical:5, borderRadius:20 },
  freeP:       { backgroundColor:'rgba(16,185,129,0.2)' },
  busyP:       { backgroundColor:'rgba(239,68,68,0.2)' },
  statusPillText: { fontSize:12, fontWeight:'700' },
  infoRow:     { flexDirection:'row', paddingVertical:10, borderBottomWidth:1, borderBottomColor: COLORS.gray100 },
  infoLabel:   { width:110, fontSize:13, fontWeight:'600', color: COLORS.gray500 },
  infoValue:   { flex:1, fontSize:13, color: COLORS.gray900 },
});
