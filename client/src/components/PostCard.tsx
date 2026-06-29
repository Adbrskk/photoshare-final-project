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

  const handleShare = async () => {
    const url = `${window.location.origin}/post/${post._id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt('Copy link:', url);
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
        <div className="post-header-left">
          <Link to={`/profile/${post.author.username}`}>
            <Avatar src={post.author.avatar} username={post.author.username} size={32} />
          </Link>
          <Link to={`/profile/${post.author.username}`} className="post-username">
            {post.author.username}
          </Link>
        </div>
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

      <Link to={`/post/${post._id}`} className="post-image-wrap">
        <img src={post.image} alt="" className="post-image" />
      </Link>

      <div className="post-actions">
        <div className="post-actions-left">
          <button
            type="button"
            className="action-btn"
            onClick={handleLike}
            aria-label="Like"
          >
            <img
              src={post.isLiked ? '/img/heart-fill.svg' : '/img/heart.svg'}
              alt=""
              className="action-icon"
            />
          </button>
          <Link to={`/post/${post._id}`} className="action-btn" aria-label="Comment">
            <img src="/img/comments-icon.svg" alt="" className="action-icon" />
          </Link>
          <button type="button" className="action-btn" aria-label="Share" onClick={handleShare}>
            <img src="/img/like-con.svg" alt="" className="action-icon" />
          </button>
        </div>
      </div>

      {post.likesCount !== undefined && post.likesCount > 0 && (
        <div className="post-likes">{formatLikes(post.likesCount)} likes</div>
      )}

      {post.caption && (
        <div className="post-caption">
          <strong>{post.author.username}</strong>
          {post.caption}
        </div>
      )}
    </article>
  );
}
