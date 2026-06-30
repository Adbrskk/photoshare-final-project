import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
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
  const [post, setPost] = useState<Post & { comments?: Comment[] } | null>(null);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/posts/${postId}`)
      .then((res) => setPost(res.data))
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
    if (!post || !window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      onClose();
    } catch (err) {
      console.log(err);
    }
  };

  if (loading) {
    return <div className="post-modal-loading">Loading...</div>;
  }

  if (!post) {
    return <div className="post-modal-loading">Post not found</div>;
  }

  return (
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
            <button type="button" className="post-follow-btn" onClick={handleDelete}>
              Delete
            </button>
          ) : (
            !post.isFollowingAuthor && (
              <button type="button" className="post-follow-btn" onClick={handleFollow}>
                Follow
              </button>
            )
          )}
        </div>

        <div className="post-detail-comments">
          {post.caption && (
            <div className="comment-item">
              <Avatar src={post.author.avatar} username={post.author.username} size={32} />
              <div>
                <strong>{post.author.username}</strong> {post.caption}
              </div>
            </div>
          )}
          {post.comments?.map((c) => (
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
  );
}
