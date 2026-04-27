import { StyleSheet } from 'react-native';

export const COLORS = {
  primary:      '#6C3DD3',
  primaryDark:  '#5429B3',
  primaryLight: '#EDE8FA',
  secondary:    '#F59E0B',
  success:      '#10B981',
  danger:       '#EF4444',
  warning:      '#F59E0B',
  dark:         '#1E1B2E',
  gray900:      '#111827',
  gray700:      '#374151',
  gray600:      '#4B5563',
  gray500:      '#6B7280',
  gray400:      '#9CA3AF',
  gray300:      '#D1D5DB',
  gray200:      '#E5E7EB',
  gray100:      '#F3F4F6',
  gray50:       '#F9FAFB',
  white:        '#FFFFFF',
};

export const SERVANT_EMOJI = {
  plumber:'🔧', electrician:'⚡', ironman:'👔', carpenter:'🪚',
  painter:'🎨', cleaner:'🧹', security:'🛡️', gardener:'🌱', other:'🔨'
};

export const TYPE_LABELS = {
  plumber:'Plumbers', electrician:'Electricians', ironman:'Iron Men',
  carpenter:'Carpenters', painter:'Painters', cleaner:'Cleaners',
  security:'Security Guards', gardener:'Gardeners', other:'Others'
};

export const SERVANT_TYPES = ['plumber','electrician','ironman','carpenter','painter','cleaner','security','gardener','other'];

export const S = StyleSheet.create({
  container:   { flex:1, backgroundColor: COLORS.gray50 },
  screen:      { flex:1, backgroundColor: COLORS.gray50, padding:16 },
  card: {
    backgroundColor: COLORS.white, borderRadius:12,
    borderWidth:1, borderColor: COLORS.gray200,
    padding:16, marginBottom:12,
    shadowColor:'#000', shadowOffset:{width:0,height:1},
    shadowOpacity:0.06, shadowRadius:3, elevation:2,
  },
  title:       { fontSize:20, fontWeight:'800', color: COLORS.gray900 },
  subtitle:    { fontSize:13, color: COLORS.gray500, marginTop:2 },
  sectionTitle:{ fontSize:16, fontWeight:'700', color: COLORS.gray900, marginBottom:10 },
  label:       { fontSize:13, fontWeight:'600', color: COLORS.gray700, marginBottom:6 },
  input: {
    borderWidth:1.5, borderColor: COLORS.gray300, borderRadius:8,
    padding:12, fontSize:14, color: COLORS.gray900,
    backgroundColor: COLORS.white, marginBottom:14,
  },
  inputFocused:{ borderColor: COLORS.primary },
  btn: {
    borderRadius:8, padding:12, alignItems:'center', justifyContent:'center',
    flexDirection:'row', gap:6,
  },
  btnPrimary:  { backgroundColor: COLORS.primary },
  btnSecondary:{ backgroundColor: COLORS.gray100 },
  btnDanger:   { backgroundColor: COLORS.danger },
  btnText:     { fontSize:14, fontWeight:'700', color: COLORS.white },
  btnTextDark: { fontSize:14, fontWeight:'700', color: COLORS.gray700 },
  badge: {
    paddingHorizontal:8, paddingVertical:3, borderRadius:20,
    fontSize:11, fontWeight:'700',
  },
  row:         { flexDirection:'row', alignItems:'center' },
  spacer:      { height:16 },
  divider:     { height:1, backgroundColor: COLORS.gray200, marginVertical:12 },
  emptyWrap:   { flex:1, alignItems:'center', justifyContent:'center', padding:40 },
  emptyIcon:   { fontSize:48, marginBottom:12 },
  emptyText:   { fontSize:15, color: COLORS.gray400, textAlign:'center' },
});
