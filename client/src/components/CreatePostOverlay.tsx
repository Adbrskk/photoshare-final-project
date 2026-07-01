import { useEffect, useState } from 'react';
import { useCreatePost } from '../context/CreatePostContext';
import CreatePostModal from './CreatePostModal';

const ANIMATION_MS = 300;

export default function CreatePostOverlay() {
  const { isOpen, close } = useCreatePost();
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

  if (!mounted) return null;

  return (
    <div
      className={`create-post-overlay ${visible ? 'create-post-overlay--open' : ''}`}
      role="presentation"
    >
      <button
        type="button"
        className="create-post-scrim"
        aria-label="Close create post"
        onClick={close}
      />
      <div className="create-post-wrap" role="dialog" aria-modal="true">
        <CreatePostModal onClose={close} />
      </div>
    </div>
  );
}
