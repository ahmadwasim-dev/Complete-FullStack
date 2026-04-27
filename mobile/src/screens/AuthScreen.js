import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, SERVANT_TYPES, S } from '../theme';

const ROLES = [
  { key:'member',  label:'🏠 Member' },
  { key:'servant', label:'🔧 Servant' },
  { key:'admin',   label:'👑 Admin' },
];

export default function AuthScreen() {
  const [mode, setMode]     = useState('login');
  const [role, setRole]     = useState('member');
  const [loading, setLoading] = useState(false);
  const [form, setForm]     = useState({ name:'', email:'', phone:'', password:'', servantType:'plumber', flatNumber:'', societyBlock:'' });
  const { login, register } = useAuth();

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register({ ...form, role });
      }
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex:1, backgroundColor: COLORS.dark }} behavior={Platform.OS==='ios'?'padding':undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Logo */}
        <View style={styles.logo}>
          <Text style={styles.logoText}>Pancha<Text style={{ color: COLORS.secondary }}>at</Text></Text>
          <Text style={styles.logoSub}>Your Society, Connected 🏘️</Text>
        </View>

        <View style={styles.card}>
          {/* Tabs */}
          <View style={styles.tabs}>
            {['login','register'].map(m => (
              <TouchableOpacity key={m} style={[styles.tab, mode===m && styles.tabActive]} onPress={()=>setMode(m)}>
                <Text style={[styles.tabText, mode===m && styles.tabTextActive]}>
                  {m === 'login' ? 'Sign In' : 'Create Account'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Register fields */}
          {mode === 'register' && (
            <>
              <Text style={S.label}>I am a</Text>
              <View style={styles.roleRow}>
                {ROLES.map(r => (
                  <TouchableOpacity key={r.key} style={[styles.roleBtn, role===r.key && styles.roleBtnActive]}
                    onPress={() => setRole(r.key)}>
                    <Text style={[styles.roleBtnText, role===r.key && styles.roleBtnTextActive]}>{r.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={S.label}>Full Name</Text>
              <TextInput style={S.input} placeholder="Your full name" placeholderTextColor={COLORS.gray400}
                value={form.name} onChangeText={v=>set('name',v)} />

              {role === 'servant' && (
                <>
                  <Text style={S.label}>Servant Type</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom:14 }}>
                    {SERVANT_TYPES.map(t => (
                      <TouchableOpacity key={t} style={[styles.typeChip, form.servantType===t && styles.typeChipActive]}
                        onPress={() => set('servantType', t)}>
                        <Text style={[styles.typeChipText, form.servantType===t && styles.typeChipTextActive]}>
                          {t.charAt(0).toUpperCase()+t.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </>
              )}

              {role === 'member' && (
                <View style={styles.row2}>
                  <View style={{ flex:1, marginRight:8 }}>
                    <Text style={S.label}>Flat No.</Text>
                    <TextInput style={S.input} placeholder="A-101" placeholderTextColor={COLORS.gray400}
                      value={form.flatNumber} onChangeText={v=>set('flatNumber',v)} />
                  </View>
                  <View style={{ flex:1 }}>
                    <Text style={S.label}>Block</Text>
                    <TextInput style={S.input} placeholder="Block A" placeholderTextColor={COLORS.gray400}
                      value={form.societyBlock} onChangeText={v=>set('societyBlock',v)} />
                  </View>
                </View>
              )}

              <Text style={S.label}>Phone Number</Text>
              <TextInput style={S.input} placeholder="03XX-XXXXXXX" placeholderTextColor={COLORS.gray400}
                keyboardType="phone-pad" value={form.phone} onChangeText={v=>set('phone',v)} />
            </>
          )}

          <Text style={S.label}>Email Address</Text>
          <TextInput style={S.input} placeholder="you@example.com" placeholderTextColor={COLORS.gray400}
            keyboardType="email-address" autoCapitalize="none"
            value={form.email} onChangeText={v=>set('email',v)} />

          <Text style={S.label}>Password</Text>
          <TextInput style={S.input} placeholder={mode==='login'?'Your password':'Min. 6 characters'}
            placeholderTextColor={COLORS.gray400} secureTextEntry
            value={form.password} onChangeText={v=>set('password',v)} />

          <TouchableOpacity style={[S.btn, S.btnPrimary, { marginTop:4 }]} onPress={handleSubmit} disabled={loading}>
            {loading
              ? <ActivityIndicator color="white" />
              : <Text style={S.btnText}>{mode==='login' ? '🔓 Sign In' : '✅ Create Account'}</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={{ marginTop:16, alignItems:'center' }} onPress={()=>setMode(mode==='login'?'register':'login')}>
            <Text style={{ fontSize:13, color: COLORS.gray500 }}>
              {mode==='login' ? "Don't have an account? " : 'Already have an account? '}
              <Text style={{ color: COLORS.primary, fontWeight:'700' }}>
                {mode==='login' ? 'Register' : 'Sign in'}
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll:    { flexGrow:1, justifyContent:'center', padding:20 },
  logo:      { alignItems:'center', marginBottom:28 },
  logoText:  { fontSize:40, fontWeight:'800', color: COLORS.white },
  logoSub:   { fontSize:14, color: COLORS.gray400, marginTop:4 },
  card:      { backgroundColor: COLORS.white, borderRadius:20, padding:24 },
  tabs:      { flexDirection:'row', borderWidth:1.5, borderColor: COLORS.gray200, borderRadius:8, overflow:'hidden', marginBottom:20 },
  tab:       { flex:1, padding:10, alignItems:'center', backgroundColor: COLORS.white },
  tabActive: { backgroundColor: COLORS.primary },
  tabText:   { fontSize:13, fontWeight:'600', color: COLORS.gray500 },
  tabTextActive: { color: COLORS.white },
  roleRow:   { flexDirection:'row', gap:8, marginBottom:16 },
  roleBtn:   { flex:1, padding:9, borderRadius:8, borderWidth:1.5, borderColor: COLORS.gray300, alignItems:'center', backgroundColor: COLORS.white },
  roleBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  roleBtnText:   { fontSize:11, fontWeight:'600', color: COLORS.gray600 },
  roleBtnTextActive: { color: COLORS.primary },
  typeChip:  { paddingHorizontal:14, paddingVertical:7, borderRadius:20, borderWidth:1.5, borderColor: COLORS.gray300, marginRight:8, backgroundColor: COLORS.white },
  typeChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  typeChipText:   { fontSize:12, fontWeight:'600', color: COLORS.gray600 },
  typeChipTextActive: { color: COLORS.primary },
  row2:      { flexDirection:'row' },
});
