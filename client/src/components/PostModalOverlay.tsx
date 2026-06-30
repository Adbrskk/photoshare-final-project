import { useEffect, useState } from 'react';
import { usePostModal } from '../context/PostModalContext';
import PostModalContent from './PostModalContent';

const ANIMATION_MS = 300;

export default function PostModalOverlay() {
  const { isOpen, postId, closePost } = usePostModal();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setVisible(false);
      const timer = window.setTimeout(() => setVisible(true), 20);
      return () => window.clearTimeout(timer);
    }

    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), ANIMATION_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  if (!mounted || !postId) return null;

  return (
    <div
      className={`post-modal-overlay ${visible ? 'post-modal-overlay--open' : ''}`}
      role="presentation"
    >
      <button
        type="button"
        className="post-modal-scrim"
        aria-label="Close post"
        onClick={closePost}
      />
      <div className="post-modal" role="dialog" aria-modal="true">
        <PostModalContent postId={postId} onClose={closePost} />
      </div>
    </div>
  );
}
