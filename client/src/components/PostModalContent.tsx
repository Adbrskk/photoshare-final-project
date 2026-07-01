import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Avatar from './Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { Post, Comment } from '../types';

interface PostModalContentProps {
  postId: string;
  onClose: () => void;
}

function timeAgo(date: string) {
  const hours = Math.floor((Date.now() - new Date(date).getTime()) / 3600000);
  if (hours < 24) return `${hours || 1} h.`;
  const days = Math.floor(hours / 24);
  return days === 1 ? '1 d.' : `${days} d.`;
}

export default function PostModalContent({ postId, onClose }: PostModalContentProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post & { comments?: Comment[] } | null>(null);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editCaption, setEditCaption] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/posts/${postId}`)
      .then((res) => {
        setPost(res.data);
        setEditCaption(res.data.caption || '');
      })
      .catch(console.log)
      .finally(() => setLoading(false));
  }, [postId]);

  const isOwnPost =
    post && (post.author._id || post.author.id) === (user?._id || user?.id);

  const handleLike = async () => {
    if (!post) return;
    const res = await api.post(`/likes/${post._id}`);
    setPost({
      ...post,
      isLiked: res.data.liked,
      likesCount: (post.likesCount || 0) + (res.data.liked ? 1 : -1),
    });
  };

  const handleFollow = async () => {
    if (!post) return;
    const authorId = post.author._id || post.author.id;
    if (!authorId) return;
    try {
      const res = await api.post(`/follow/${authorId}`);
      if (res.data.following) {
        setPost({ ...post, isFollowingAuthor: true });
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !post) return;

    try {
      const res = await api.post(`/comments/${postId}`, { text: commentText });
      setPost({
        ...post,
        comments: [res.data, ...(post.comments || [])],
        commentsCount: (post.commentsCount || 0) + 1,
      });
      setCommentText('');
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async () => {
    if (!post) return;
    setMenuOpen(false);
    try {
      await api.delete(`/posts/${post._id}`);
      onClose();
      navigate('/');
    } catch (err) {
      console.log(err);
    }
  };

  const handleSaveEdit = async () => {
    if (!post) return;
    setSaving(true);
    try {
      const res = await api.put(`/posts/${post._id}`, { caption: editCaption });
      setPost({ ...post, caption: res.data.caption });
      setEditing(false);
      setMenuOpen(false);
    } catch (err) {
      console.log(err);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyLink = async () => {
    if (!post) return;
    const url = `${window.location.origin}/post/${post._id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      console.log('copy failed');
    }
    setMenuOpen(false);
  };

  const handleGoToPost = () => {
    if (!post) return;
    setMenuOpen(false);
    navigate(`/post/${post._id}`);
  };

  if (loading) {
    return <div className="post-modal-loading">Loading...</div>;
  }

  if (!post) {
    return <div className="post-modal-loading">Post not found</div>;
  }

  return (
    <>
      <div className="post-detail post-modal-detail">
        <div className="post-detail-image">
          <img src={post.image} alt="" />
        </div>
        <div className="post-detail-side">
          <div className="post-header post-modal-header">
            <Link to={`/profile/${post.author.username}`} onClick={onClose}>
              <Avatar src={post.author.avatar} username={post.author.username} size={32} />
            </Link>
            <Link
              to={`/profile/${post.author.username}`}
              className="post-username"
              onClick={onClose}
            >
              {post.author.username}
            </Link>
            {isOwnPost ? (
              <button
                type="button"
                className="post-menu-btn"
                aria-label="Post options"
                onClick={() => setMenuOpen(true)}
              >
                ···
              </button>
            ) : (
              !post.isFollowingAuthor && (
                <button type="button" className="post-follow-btn" onClick={handleFollow}>
                  Follow
                </button>
              )
            )}
          </div>

          <div className={`post-detail-comments ${editing ? 'post-detail-comments--editing' : ''}`}>
            {editing ? (
              <div className="post-edit-caption">
                <textarea
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  maxLength={2200}
                  placeholder="Write a caption..."
                />
                <div className="post-edit-actions">
                  <button type="button" onClick={() => setEditing(false)} disabled={saving}>
                    Cancel
                  </button>
                  <button type="button" onClick={handleSaveEdit} disabled={saving}>
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            ) : (
              post.caption && (
                <div className="comment-item">
                  <Avatar src={post.author.avatar} username={post.author.username} size={32} />
                  <div>
                    <strong>{post.author.username}</strong> {post.caption}
                  </div>
                </div>
              )
            )}
            {!editing &&
              post.comments?.map((c) => (
              <div key={c._id} className="comment-item">
                <Link to={`/profile/${c.user.username}`} onClick={onClose}>
                  <Avatar src={c.user.avatar} username={c.user.username} size={32} />
                </Link>
                <div>
                  <Link to={`/profile/${c.user.username}`} onClick={onClose}>
                    <strong>{c.user.username}</strong>
                  </Link>{' '}
                  {c.text}
                  <div className="comment-time">{timeAgo(c.createdAt)}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="post-modal-footer">
            <div className="post-actions">
              <button type="button" className="action-btn" onClick={handleLike} aria-label="Like">
                <img
                  src={post.isLiked ? '/img/heart-fill.svg' : '/img/heart.svg'}
                  alt=""
                  className="action-icon"
                />
              </button>
              <button type="button" className="action-btn" aria-label="Comment">
                <img src="/img/comments-icon.svg" alt="" className="action-icon" />
              </button>
            </div>

            <div className="post-likes">{post.likesCount || 0} likes</div>
            <div className="post-modal-time">{timeAgo(post.createdAt)}</div>

            <form className="comment-form" onSubmit={handleComment}>
              <input
                placeholder="Add a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button type="submit" disabled={!commentText.trim()}>
                Post
              </button>
            </form>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="post-actions-overlay" role="presentation">
          <button
            type="button"
            className="post-actions-scrim"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <div className="post-actions-menu" role="menu">
            <button type="button" className="post-actions-item post-actions-item--danger" onClick={handleDelete}>
              Delete
            </button>
            <button
              type="button"
              className="post-actions-item"
              onClick={() => {
                setMenuOpen(false);
                setEditing(true);
              }}
            >
              Edit
            </button>
            <button type="button" className="post-actions-item" onClick={handleGoToPost}>
              Go to post
            </button>
            <button type="button" className="post-actions-item" onClick={handleCopyLink}>
              Copy link
            </button>
            <button type="button" className="post-actions-item" onClick={() => setMenuOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}
