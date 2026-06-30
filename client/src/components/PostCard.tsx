import { Link, useNavigate } from 'react-router-dom';
import Avatar from './Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { Post } from '../types';

interface PostCardProps {
  post: Post;
  onLikeToggle?: (postId: string, liked: boolean) => void;
  onFollowToggle?: (authorId: string, following: boolean) => void;
  onDelete?: (postId: string) => void;
}

function formatLikes(n: number) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function timeAgo(date: string) {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (days < 7) return days <= 1 ? '1 d' : `${days} d`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? '1 wk' : `${weeks} wk`;
}

function truncateText(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}...`;
}

export default function PostCard({ post, onLikeToggle, onFollowToggle, onDelete }: PostCardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const authorId = post.author._id || post.author.id || '';
  const isOwnPost = (user?._id || user?.id) === authorId;

  const handleLike = async () => {
    try {
      const res = await api.post(`/likes/${post._id}`);
      onLikeToggle?.(post._id, res.data.liked);
    } catch (err) {
      console.log(err);
    }
  };

  const handleFollow = async () => {
    if (!authorId) return;
    try {
      const res = await api.post(`/follow/${authorId}`);
      onFollowToggle?.(authorId, res.data.following);
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete?.(post._id);
      if (!onDelete) navigate('/');
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <article className="post-card">
      <div className="post-header">
        <Link to={`/profile/${post.author.username}`} className="post-header-avatar">
          <Avatar src={post.author.avatar} username={post.author.username} size={32} />
        </Link>
        <div className="post-header-meta">
          <Link to={`/profile/${post.author.username}`} className="post-username">
            {post.author.username}
          </Link>
          <span className="post-header-sep">·</span>
          <span className="post-time">{timeAgo(post.createdAt)}</span>
          {isOwnPost ? (
            <>
              <span className="post-header-sep">·</span>
              <button type="button" className="post-follow-inline" onClick={handleDelete}>
                Delete
              </button>
            </>
          ) : (
            !post.isFollowingAuthor && (
              <>
                <span className="post-header-sep">·</span>
                <button type="button" className="post-follow-inline" onClick={handleFollow}>
                  Follow
                </button>
              </>
            )
          )}
        </div>
      </div>

      <Link to={`/post/${post._id}`} className="post-image-wrap">
        <img src={post.image} alt="" className="post-image" />
      </Link>

      <div className="post-actions">
        <div className="post-actions-left">
          <button type="button" className="action-btn" onClick={handleLike} aria-label="Like">
            <img
              src={post.isLiked ? '/img/heart-fill.svg' : '/img/heart.svg'}
              alt=""
              className="action-icon"
            />
          </button>
          <Link to={`/post/${post._id}`} className="action-btn" aria-label="Comment">
            <img src="/img/comments-icon.svg" alt="" className="action-icon" />
          </Link>
        </div>
      </div>

      <div className="post-likes">{formatLikes(post.likesCount || 0)} likes</div>

      {post.caption && (
        <div className="post-caption">
          <Link to={`/profile/${post.author.username}`} className="post-caption-user">
            {post.author.username}
          </Link>
          <em>{post.caption}</em>
        </div>
      )}

      {post.recentComment && (
        <div className="post-comment-preview">
          <Link to={`/post/${post._id}`}>
            <strong>{post.recentComment.username}</strong>{' '}
            {truncateText(post.recentComment.text, 24)}
            {post.recentComment.text.length > 24 && (
              <span className="post-comment-more"> more</span>
            )}
          </Link>
        </div>
      )}

      {(post.commentsCount ?? 0) > 0 && (
        <Link to={`/post/${post._id}`} className="post-view-comments">
          View all comments ({post.commentsCount})
        </Link>
      )}
    </article>
  );
}
