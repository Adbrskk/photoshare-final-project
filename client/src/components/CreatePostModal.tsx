import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmojiPicker, { type EmojiClickData, Theme } from 'emoji-picker-react';
import Avatar from './Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

interface CreatePostModalProps {
  onClose: () => void;
}

const CAPTION_MAX = 2200;

export default function CreatePostModal({ onClose }: CreatePostModalProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const captionRef = useRef<HTMLTextAreaElement>(null);
  const emojiWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!emojiOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (emojiWrapRef.current && !emojiWrapRef.current.contains(e.target as Node)) {
        setEmojiOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [emojiOpen]);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const insertEmoji = (emoji: string) => {
    const el = captionRef.current;
    if (!el) {
      setCaption((prev) => (prev + emoji).slice(0, CAPTION_MAX));
      return;
    }

    const start = el.selectionStart ?? caption.length;
    const end = el.selectionEnd ?? caption.length;
    const next = caption.slice(0, start) + emoji + caption.slice(end);
    setCaption(next.slice(0, CAPTION_MAX));

    requestAnimationFrame(() => {
      el.focus();
      const pos = Math.min(start + emoji.length, CAPTION_MAX);
      el.setSelectionRange(pos, pos);
    });
  };

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    insertEmoji(emojiData.emoji);
    setEmojiOpen(false);
  };

  useEffect(() => {
    if (!shared) return;

    const timer = window.setTimeout(() => {
      onClose();
      navigate('/', { replace: true });
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [shared, onClose, navigate]);

  const handleSubmit = async () => {
    if (!image) {
      setError('Select a photo to share');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await api.post('/posts', { image, caption });
      setShared(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not create post');
    } finally {
      setLoading(false);
    }
  };

  if (shared) {
    return (
      <div className="create-post-modal create-post-modal--success">
        <div className="create-post-success">
          <img
            src="/img/illo-confirm-refresh-light.png"
            alt=""
            className="create-post-success-img"
          />
          <h2>Your post has been shared.</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="create-post-modal">
      <div className="create-post-header">
        <h2>Create new post</h2>
        <button
          type="button"
          className="create-post-share"
          onClick={handleSubmit}
          disabled={!image || loading}
        >
          {loading ? 'Sharing...' : 'Share'}
        </button>
      </div>

      <div className="create-post-body">
        <div className="create-post-upload">
          {!image ? (
            <label className="create-post-upload-label">
              <span className="create-post-upload-icon" aria-hidden="true">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <path
                    d="M24 8V28M24 8L18 14M24 8L30 14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10 32V36C10 38.2091 11.7909 40 14 40H34C36.2091 40 38 38.2091 38 36V32"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="create-post-upload-text">Drag photos here</span>
              <span className="create-post-upload-btn">Select from computer</span>
              <input type="file" accept="image/*" onChange={handleImage} />
            </label>
          ) : (
            <img src={image} alt="" className="create-post-preview" />
          )}
        </div>

        <div className="create-post-side">
          <div className="create-post-user">
            <Avatar src={user?.avatar} username={user?.username} size={28} />
            <span>{user?.username}</span>
          </div>

          <textarea
            ref={captionRef}
            className="create-post-caption"
            placeholder="Write a caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value.slice(0, CAPTION_MAX))}
            rows={6}
          />

          <div className="create-post-caption-bar">
            <div className="create-post-emoji-wrap" ref={emojiWrapRef}>
              <button
                type="button"
                className="create-post-emoji-btn"
                aria-label="Add emoji"
                aria-expanded={emojiOpen}
                onClick={() => setEmojiOpen((open) => !open)}
              >
                <span aria-hidden="true">🙂</span>
              </button>
              {emojiOpen && (
                <div className="create-post-emoji-picker">
                  <EmojiPicker
                    onEmojiClick={handleEmojiClick}
                    theme={Theme.LIGHT}
                    width={320}
                    height={360}
                    searchPlaceholder="Search emoji"
                    previewConfig={{ showPreview: false }}
                  />
                </div>
              )}
            </div>
            <span className="create-post-count">
              {caption.length.toLocaleString()}/{CAPTION_MAX.toLocaleString()}
            </span>
          </div>

          {error && <p className="create-post-error">{error}</p>}
        </div>
      </div>
    </div>
  );
}
