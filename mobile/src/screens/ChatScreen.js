import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, Alert
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { apiGetMessages, apiSendMessage } from '../services/api';
import { io } from 'socket.io-client';
import { COLORS, S } from '../theme';
import { format } from 'date-fns';

const SOCKET_URL = 'http://localhost:5000';

export default function ChatScreen() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText]         = useState('');
  const [type, setType]         = useState('message');
  const [loading, setLoading]   = useState(true);
  const [sending, setSending]   = useState(false);
  const flatRef    = useRef(null);
  const socketRef  = useRef(null);

  useEffect(() => {
    apiGetMessages().then(r => { setMessages(r.data.data); setLoading(false); }).catch(()=>setLoading(false));

    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('join', user._id);
    socketRef.current.on('receiveMessage', (msg) => {
      setMessages(prev => prev.find(m=>m._id===msg._id) ? prev : [...prev, msg]);
    });

    return () => socketRef.current?.disconnect();
  }, []);

  const handleSend = async () => {
    const content = text.trim();
    if (!content) return;
    setSending(true);
    try {
      await apiSendMessage({ content, type });
      setText(''); setType('message');
    } catch { Alert.alert('Error','Failed to send'); }
    finally { setSending(false); }
  };

  const initials = (name) => name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2)||'U';
  const ROLE_COLOR = { admin:'#92400E', member:'#1E40AF', servant:'#065F46' };

  const renderItem = ({ item: msg, index }) => {
    const isOwn = msg.sender?._id === user._id || msg.sender === user._id;
    const senderName = msg.sender?.name || 'Unknown';
    const senderRole = msg.sender?.role || 'member';
    const prevMsg = messages[index - 1];
    const showSender = !isOwn && prevMsg?.sender?._id !== msg.sender?._id;

    return (
      <View style={[styles.msgRow, isOwn && styles.msgRowOwn]}>
        {!isOwn && (
          <View style={styles.avatar}><Text style={styles.avatarText}>{initials(senderName)}</Text></View>
        )}
        <View style={{ maxWidth:'75%' }}>
          {showSender && (
            <Text style={[styles.senderName, { color: ROLE_COLOR[senderRole] }]}>
              {senderName} · {senderRole}
            </Text>
          )}
          <View style={[styles.bubble, isOwn ? styles.ownBubble : styles.otherBubble,
            msg.type==='complaint' && styles.complaintBubble]}>
            {msg.type==='complaint' && <Text style={styles.complaintLabel}>⚠️ COMPLAINT</Text>}
            <Text style={[styles.bubbleText, isOwn && { color: COLORS.white }]}>{msg.content}</Text>
          </View>
          <Text style={[styles.time, isOwn && { textAlign:'right' }]}>
            {format(new Date(msg.createdAt),'hh:mm a')}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) return <View style={S.emptyWrap}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  return (
    <KeyboardAvoidingView style={{ flex:1, backgroundColor: COLORS.gray50 }} behavior={Platform.OS==='ios'?'padding':'height'} keyboardVerticalOffset={90}>

      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(m,i) => m._id || String(i)}
        renderItem={renderItem}
        contentContainerStyle={{ padding:16, paddingBottom:8 }}
        onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated:true })}
        ListEmptyComponent={<View style={S.emptyWrap}><Text style={S.emptyIcon}>💬</Text><Text style={S.emptyText}>No messages yet</Text></View>}
      />

      {/* Input bar */}
      <View style={styles.inputBar}>
        <TouchableOpacity
          style={[styles.typeBtn, type==='complaint' && styles.typeBtnActive]}
          onPress={() => setType(t => t==='message'?'complaint':'message')}>
          <Text style={{ fontSize:11, fontWeight:'700', color: type==='complaint'?COLORS.danger:COLORS.gray500 }}>
            {type==='complaint' ? '⚠️' : '💬'}
          </Text>
        </TouchableOpacity>

        <TextInput
          style={[styles.input, type==='complaint' && { borderColor: COLORS.danger }]}
          placeholder={type==='complaint'?'Describe complaint...':'Message... (tap ➤ to send)'}
          placeholderTextColor={COLORS.gray400}
          value={text} onChangeText={setText}
          multiline maxLength={500}
        />

        <TouchableOpacity style={[S.btn, S.btnPrimary, { paddingHorizontal:14, paddingVertical:10 }]}
          onPress={handleSend} disabled={sending || !text.trim()}>
          {sending ? <ActivityIndicator size="small" color="white" /> : <Text style={{ color:'white', fontSize:16 }}>➤</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  msgRow:     { flexDirection:'row', marginBottom:10, alignItems:'flex-end', gap:8 },
  msgRowOwn:  { flexDirection:'row-reverse' },
  avatar:     { width:30, height:30, borderRadius:15, backgroundColor: COLORS.primaryLight, alignItems:'center', justifyContent:'center' },
  avatarText: { fontSize:11, fontWeight:'700', color: COLORS.primary },
  senderName: { fontSize:11, fontWeight:'700', marginBottom:3 },
  bubble:     { padding:10, borderRadius:14 },
  otherBubble:{ backgroundColor: COLORS.white, borderWidth:1, borderColor: COLORS.gray200, borderBottomLeftRadius:4 },
  ownBubble:  { backgroundColor: COLORS.primary, borderBottomRightRadius:4 },
  complaintBubble: { borderLeftWidth:3, borderLeftColor: COLORS.danger },
  complaintLabel:  { fontSize:10, fontWeight:'700', color: COLORS.danger, marginBottom:4 },
  bubbleText: { fontSize:14, color: COLORS.gray900, lineHeight:20 },
  time:       { fontSize:10, color: COLORS.gray400, marginTop:3 },
  inputBar:   { flexDirection:'row', alignItems:'flex-end', padding:12, backgroundColor: COLORS.white, borderTopWidth:1, borderTopColor: COLORS.gray200, gap:8 },
  typeBtn:    { padding:8, borderRadius:8, borderWidth:1.5, borderColor: COLORS.gray300 },
  typeBtnActive: { borderColor: COLORS.danger, backgroundColor:'#FEE2E2' },
  input:      { flex:1, borderWidth:1.5, borderColor: COLORS.gray300, borderRadius:8, padding:10, fontSize:14, color: COLORS.gray900, maxHeight:90 },
});
