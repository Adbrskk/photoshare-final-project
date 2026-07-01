import { useEffect, useState, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import Layout from '../components/Layout';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { useMessagesBadge } from '../context/MessagesContext';
import api from '../api/axios';
import type { Message, User } from '../types';

interface Conversation {
  user: User;
  lastMessage: Message;
  unreadCount?: number;
}

function timeAgoShort(date: string) {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (days < 7) return days <= 1 ? '1 d' : `${days} d`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? '1 wk' : `${weeks} wk`;
}

function formatChatDate(date: string) {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function sameDay(a: string, b: string) {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

export default function Messages() {
  const { token, user } = useAuth();
  const { refreshUnread } = useMessagesBadge();
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadConversations = async () => {
    const res = await api.get('/messages/conversations');
    setConversations(res.data);
  };

  useEffect(() => {
    loadConversations().catch(console.log);
  }, []);

  useEffect(() => {
    const userId = searchParams.get('user');
    if (!userId) return;

    const load = async () => {
      const userRes = await api.get(`/users/${userId}`);
      await openChat(userRes.data);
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

      loadConversations().catch(console.log);
      refreshUnread();
    });

    return () => {
      socket.disconnect();
    };
  }, [token, activeUser, user, refreshUnread]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const openChat = async (chatUser: User) => {
    setActiveUser(chatUser);
    const res = await api.get(`/messages/${chatUser._id || chatUser.id}`);
    setMessages(res.data);
    await loadConversations();
    await refreshUnread();
  };

  const sendMessage = () => {
    if (!text.trim() || !activeUser || !socketRef.current) return;

    socketRef.current.emit('message', {
      receiverId: activeUser._id || activeUser.id,
      text: text.trim(),
    });
    setText('');
  };

  return (
    <Layout variant="messages">
      <div className="messages-page">
        <div className="messages-layout">
          <div className="conversations-list">
            <div className="conversations-header">{user?.username}</div>
            {conversations.length === 0 ? (
              <div className="empty-state conversations-empty">No messages yet</div>
            ) : (
              conversations.map((c) => {
                const isActive =
                  activeUser?._id === c.user._id || activeUser?.id === c.user.id;
                return (
                  <button
                    key={c.user._id || c.user.id}
                    type="button"
                    className={`conversation-item ${isActive ? 'active' : ''}`}
                    onClick={() => openChat(c.user)}
                  >
                    <Link
                      to={`/profile/${c.user.username}`}
                      className="chat-avatar-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Avatar src={c.user.avatar} username={c.user.username} size={56} />
                    </Link>
                    <div className="conversation-info">
                      <div className="conversation-top">
                        <span className="conversation-username">{c.user.username}</span>
                        {(c.unreadCount ?? 0) > 0 && (
                          <span className="conversation-unread-dot" />
                        )}
                      </div>
                      <div className="conversation-preview">
                        {c.user.username.charAt(0).toUpperCase() + c.user.username.slice(1)} sent a
                        message. · {timeAgoShort(c.lastMessage.createdAt)}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="chat-area">
            {activeUser ? (
              <>
                <div className="chat-header">
                  <Link to={`/profile/${activeUser.username}`} className="chat-header-link">
                    <Avatar src={activeUser.avatar} username={activeUser.username} size={28} />
                    <span>{activeUser.username}</span>
                  </Link>
                </div>

                <div className="chat-messages">
                  <div className="chat-profile-intro">
                    <Link to={`/profile/${activeUser.username}`} className="chat-avatar-link">
                      <Avatar src={activeUser.avatar} username={activeUser.username} size={96} />
                    </Link>
                    <div className="chat-profile-name">{activeUser.username}</div>
                    <div className="chat-profile-meta">
                      {activeUser.username} · ICHgram
                    </div>
                    <Link
                      to={`/profile/${activeUser.username}`}
                      className="chat-view-profile-btn"
                    >
                      View profile
                    </Link>
                  </div>

                  {messages.map((m, index) => {
                    const isOwn = (m.sender._id || m.sender.id) === (user?._id || user?.id);
                    const showDate =
                      index === 0 ||
                      !sameDay(m.createdAt, messages[index - 1].createdAt);

                    return (
                      <div key={m._id}>
                        {showDate && (
                          <div className="chat-date-separator">
                            {formatChatDate(m.createdAt)}
                          </div>
                        )}
                        <div className={`chat-message-row ${isOwn ? 'own' : ''}`}>
                          {!isOwn && (
                            <Link
                              to={`/profile/${m.sender.username}`}
                              className="chat-avatar-link"
                            >
                              <Avatar
                                src={m.sender.avatar}
                                username={m.sender.username}
                                size={28}
                              />
                            </Link>
                          )}
                          <span className="chat-bubble">{m.text}</span>
                          {isOwn && (
                            <Link
                              to={`/profile/${m.sender.username}`}
                              className="chat-avatar-link"
                            >
                              <Avatar
                                src={m.sender.avatar}
                                username={m.sender.username}
                                size={28}
                              />
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <div className="chat-input-wrap">
                  <input
                    className="chat-input"
                    placeholder="Write message"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  />
                </div>
              </>
            ) : (
              <div className="chat-empty">
                <p>Select a conversation to start messaging</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
