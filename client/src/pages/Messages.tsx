import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import Layout from '../components/Layout';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import type { Message, User } from '../types';

interface Conversation {
  user: User;
  lastMessage: Message;
}

export default function Messages() {
  const { token, user } = useAuth();
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get('/messages/conversations').then((res) => setConversations(res.data)).catch(console.log);
  }, []);

  useEffect(() => {
    const userId = searchParams.get('user');
    if (!userId) return;

    const load = async () => {
      const userRes = await api.get(`/users/${userId}`);
      setActiveUser(userRes.data);
      const msgRes = await api.get(`/messages/${userId}`);
      setMessages(msgRes.data);
    };

    load().catch(console.log);
  }, [searchParams]);

  useEffect(() => {
    if (!token) return;

    const socket = io('http://localhost:5000', { auth: { token } });
    socketRef.current = socket;

    socket.on('message', (msg: Message) => {
      const senderId = msg.sender._id || msg.sender.id;
      const receiverId = msg.receiver._id || msg.receiver.id;
      const myId = user?._id || user?.id;
      const otherId = senderId === myId ? receiverId : senderId;

      if (activeUser && (otherId === activeUser._id || otherId === activeUser.id)) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      }

      setConversations((prev) => {
        const chatUser = senderId === myId ? msg.receiver : msg.sender;
        const chatUserId = chatUser._id || chatUser.id;
        const filtered = prev.filter((c) => (c.user._id || c.user.id) !== chatUserId);
        return [{ user: chatUser, lastMessage: msg }, ...filtered];
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [token, activeUser, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const openChat = async (chatUser: User) => {
    setActiveUser(chatUser);
    const res = await api.get(`/messages/${chatUser._id || chatUser.id}`);
    setMessages(res.data);
  };

  const sendMessage = () => {
    if (!text.trim() || !activeUser || !socketRef.current) return;

    const msgText = text.trim();
    socketRef.current.emit('message', {
      receiverId: activeUser._id || activeUser.id,
      text: msgText,
    });
    setText('');
  };

  return (
    <Layout>
      <div className="messages-layout">
        <div className="conversations-list">
          {conversations.length === 0 ? (
            <div className="empty-state" style={{ padding: 20 }}>Немає повідомлень</div>
          ) : (
            conversations.map((c) => (
              <div
                key={c.user._id || c.user.id}
                className={`conversation-item ${activeUser?._id === c.user._id ? 'active' : ''}`}
                onClick={() => openChat(c.user)}
              >
                <Avatar src={c.user.avatar} username={c.user.username} size={44} />
                <div>
                  <div className="suggestion-username">{c.user.username}</div>
                  <div className="suggestion-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 }}>
                    {c.lastMessage.text}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="chat-area">
          {activeUser ? (
            <>
              <div className="chat-header">{activeUser.username}</div>
              <div className="chat-messages">
                {messages.map((m) => {
                  const isOwn = (m.sender._id || m.sender.id) === (user?._id || user?.id);
                  return (
                    <div key={m._id} className={`chat-message ${isOwn ? 'own' : ''}`}>
                      <span className="bubble">{m.text}</span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
              <div className="chat-input-wrap">
                <input
                  className="chat-input"
                  placeholder="Напишіть повідомлення..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                />
                <button type="button" className="follow-btn" onClick={sendMessage}>
                  Надіслати
                </button>
              </div>
            </>
          ) : (
            <div className="empty-state" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              Оберіть чат
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
