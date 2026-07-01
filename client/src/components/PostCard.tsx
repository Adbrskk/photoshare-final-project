import { Link, useNavigate } from 'react-router-dom';
import Avatar from './Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { usePostModal } from '../context/PostModalContext';
import { useCreatePost } from '../context/CreatePostContext';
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

function textNeedsClamp(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (trimmed.split('\n').length > 2) return true;
  return trimmed.length > 90;
}

export default function PostCard({ post, onLikeToggle, onFollowToggle, onDelete }: PostCardProps) {
  const likesCount = post.likesCount ?? 0;
  const commentsCount = post.commentsCount ?? 0;
  const recentComment = post.recentComment;
  const { user } = useAuth();
  const { openPost } = usePostModal();
  const { close: closeCreate } = useCreatePost();
  const navigate = useNavigate();
  const authorId = post.author._id || post.author.id || '';
  const isOwnPost = (user?._id || user?.id) === authorId;

  const handleOpenPost = (id: string) => {
    closeCreate();
    openPost(id);
  };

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

  const previewText = recentComment?.text ?? '';
  const previewTruncated = previewText.length > 24;
  const captionNeedsMore = post.caption ? textNeedsClamp(post.caption) : false;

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
                  follow
                </button>
              </>
            )
          )}
        </div>
      </div>

      <button
        type="button"
        className="post-image-wrap post-image-btn"
        onClick={() => handleOpenPost(post._id)}
        aria-label="Open post"
      >
        <img src={post.image} alt="" className="post-image" />
      </button>

      <div className="post-actions">
        <div className="post-actions-left">
          <button type="button" className="action-btn" onClick={handleLike} aria-label="Like">
            <img
              src={post.isLiked ? '/img/heart-fill.svg' : '/img/heart.svg'}
              alt=""
              className="action-icon"
            />
          </button>
          <button
            type="button"
            className="action-btn"
            aria-label="Comment"
            onClick={() => handleOpenPost(post._id)}
          >
            <img src="/img/comments-icon.svg" alt="" className="action-icon" />
          </button>
        </div>
      </div>

      <div className="post-likes">{formatLikes(likesCount)} likes</div>

      {post.caption && (
        <div className="post-caption">
          <Link to={`/profile/${post.author.username}`} className="post-caption-user">
            {post.author.username}
          </Link>
          <em
            className={
              captionNeedsMore ? 'post-caption-text post-caption-text--clamped' : 'post-caption-text'
            }
          >
            {post.caption}
          </em>
          {captionNeedsMore && (
            <button
              type="button"
              className="post-caption-more"
              onClick={() => handleOpenPost(post._id)}
            >
              more
            </button>
          )}
        </div>
      )}

      {recentComment && (
        <div className="post-comment-preview">
          <button type="button" className="post-comment-preview-btn" onClick={() => handleOpenPost(post._id)}>
            <strong>{recentComment.username}</strong>{' '}
            {previewTruncated ? truncateText(previewText, 24) : previewText}
            {previewTruncated && <span className="post-comment-more"> more</span>}
          </button>
        </div>
      )}

      {commentsCount > 0 && (
        <button type="button" className="post-view-comments" onClick={() => handleOpenPost(post._id)}>
          View all comments ({commentsCount})
        </button>
      )}
    </article>
  );
}
