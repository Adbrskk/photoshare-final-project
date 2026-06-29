import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { Post, Comment } from '../types';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState<Post & { comments?: Comment[] } | null>(null);
  const [commentText, setCommentText] = useState('');
  const [editCaption, setEditCaption] = useState(false);
  const [captionDraft, setCaptionDraft] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPost();
  }, [id]);

  const loadPost = async () => {
    try {
      const res = await api.get(`/posts/${id}`);
      setPost(res.data);
      setCaptionDraft(res.data.caption || '');
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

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

  const handleComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const res = await api.post(`/comments/${id}`, { text: commentText });
      setPost({
        ...post!,
        comments: [res.data, ...(post?.comments || [])],
      });
      setCommentText('');
    } catch (err) {
      console.log(err);
    }
  };

  const handleSaveCaption = async () => {
    if (!post) return;
    try {
      await api.put(`/posts/${post._id}`, { caption: captionDraft });
      setPost({ ...post, caption: captionDraft });
      setEditCaption(false);
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async () => {
    if (!post || !window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      navigate('/');
    } catch (err) {
      console.log(err);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt('Copy link:', url);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;
  if (!post) return <Layout><div className="empty-state">Post not found</div></Layout>;

  return (
    <Layout>
      <div className="post-detail">
        <div className="post-detail-image">
          <img src={post.image} alt="" />
        </div>
        <div className="post-detail-side">
          <div className="post-header">
            <Link to={`/profile/${post.author.username}`}>
              <Avatar src={post.author.avatar} username={post.author.username} size={32} />
            </Link>
            <Link to={`/profile/${post.author.username}`} className="post-username">
              {post.author.username}
            </Link>
            {isOwnPost && (
              <div className="post-detail-actions">
                <button type="button" className="post-follow-btn" onClick={() => setEditCaption(!editCaption)}>
                  {editCaption ? 'Cancel' : 'Edit'}
                </button>
                <button type="button" className="post-follow-btn" onClick={handleDelete}>
                  Delete
                </button>
              </div>
            )}
          </div>

          <div className="post-detail-comments">
            {editCaption ? (
              <div className="comment-edit">
                <textarea
                  value={captionDraft}
                  onChange={(e) => setCaptionDraft(e.target.value)}
                  rows={3}
                />
                <button type="button" className="auth-btn" onClick={handleSaveCaption}>
                  Save
                </button>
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
            {post.comments?.map((c) => (
              <div key={c._id} className="comment-item">
                <Avatar src={c.user.avatar} username={c.user.username} size={32} />
                <div>
                  <strong>{c.user.username}</strong> {c.text}
                </div>
              </div>
            ))}
          </div>

          <div className="post-actions">
            <button type="button" className="action-btn" onClick={handleLike} aria-label="Like">
              <img
                src={post.isLiked ? '/img/heart-fill.svg' : '/img/heart.svg'}
                alt=""
                className="action-icon"
              />
            </button>
            <button type="button" className="action-btn" onClick={handleShare} aria-label="Share">
              <img src="/img/like-con.svg" alt="" className="action-icon" />
            </button>
          </div>

          {post.likesCount !== undefined && post.likesCount > 0 && (
            <div className="post-likes">{post.likesCount} likes</div>
          )}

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
    </Layout>
  );
}
