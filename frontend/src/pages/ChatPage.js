import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMessages, sendMessage } from '../services/api';
import { io } from 'socket.io-client';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const SOCKET_URL = 'http://localhost:5000';

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText]         = useState('');
  const [type, setType]         = useState('message');
  const [loading, setLoading]   = useState(true);
  const [sending, setSending]   = useState(false);
  const bottomRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    // Load history
    getMessages().then(r => {
      setMessages(r.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));

    // Socket connection
    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('join', user._id);

    socketRef.current.on('receiveMessage', (msg) => {
      setMessages(prev => {
        // Avoid duplicates (our own message already added via HTTP)
        if (prev.find(m => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    });

    return () => socketRef.current?.disconnect();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const content = text.trim();
    if (!content) return;
    setSending(true);
    try {
      await sendMessage({ content, type });
      setText('');
      setType('message');
    } catch { toast.error('Failed to send message'); }
    finally { setSending(false); }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const initials = (name) => name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'U';

  const ROLE_COLOR = { admin:'#92400E', member:'#1E40AF', servant:'#065F46' };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ marginBottom:16 }}>
        <h2 style={{ fontSize:22, fontWeight:800 }}>💬 Community Chat</h2>
        <p style={{ fontSize:13, color:'var(--gray-500)', marginTop:2 }}>Talk to your society members, raise complaints, share updates</p>
      </div>

      <div className="card chat-container">
        {/* Messages */}
        <div className="chat-messages">
          {messages.length === 0 && (
            <div className="empty-state"><div className="icon">💬</div><p>No messages yet. Say hello!</p></div>
          )}
          {messages.map((msg, idx) => {
            const isOwn = msg.sender?._id === user._id || msg.sender === user._id;
            const senderName = msg.sender?.name || 'Unknown';
            const senderRole = msg.sender?.role || 'member';
            const showSender = !isOwn && (idx === 0 || messages[idx-1]?.sender?._id !== msg.sender?._id);

            return (
              <div key={msg._id || idx} className={`chat-message ${isOwn?'own':''}`}>
                {!isOwn && (
                  <div style={{
                    width:32, height:32, borderRadius:'50%',
                    background:'var(--primary-light)', flexShrink:0,
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:12, fontWeight:700, color:'var(--primary)'
                  }}>
                    {initials(senderName)}
                  </div>
                )}
                <div>
                  {showSender && (
                    <div className="chat-sender" style={{ color: ROLE_COLOR[senderRole] }}>
                      {senderName} · {senderRole}
                    </div>
                  )}
                  <div className={`chat-bubble ${msg.type==='complaint'?'complaint':''}`}>
                    {msg.type === 'complaint' && <div style={{ fontSize:11, fontWeight:700, color:'var(--danger)', marginBottom:4 }}>⚠️ COMPLAINT</div>}
                    {msg.content}
                  </div>
                  <div className={`chat-time`} style={{ textAlign: isOwn?'right':'left' }}>
                    {format(new Date(msg.createdAt), 'hh:mm a')}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <div className="chat-input-bar">
          {/* Message type toggle */}
          <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
            <button
              onClick={() => setType(t => t==='message'?'complaint':'message')}
              style={{
                padding:'6px 10px', borderRadius:6, fontSize:11, fontWeight:600, border:'1.5px solid',
                borderColor: type==='complaint'?'var(--danger)':'var(--gray-300)',
                background: type==='complaint'?'#FEE2E2':'white',
                color: type==='complaint'?'var(--danger)':'var(--gray-500)',
                cursor:'pointer', transition:'all 0.2s', whiteSpace:'nowrap'
              }}>
              {type === 'complaint' ? '⚠️ Complaint' : '💬 Message'}
            </button>
          </div>

          <textarea
            placeholder={type==='complaint'?'Describe your complaint...':'Type a message... (Enter to send)'}
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            style={{ borderColor: type==='complaint'?'var(--danger)':undefined }}
          />

          <button className="btn btn-primary" onClick={handleSend} disabled={sending || !text.trim()}
            style={{ padding:'10px 16px', flexShrink:0 }}>
            {sending ? '⏳' : '➤'}
          </button>
        </div>
      </div>
    </div>
  );
}
