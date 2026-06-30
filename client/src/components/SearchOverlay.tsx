import { useEffect, useState } from 'react';
import { useSearch } from '../context/SearchContext';
import SearchPanel from './SearchPanel';

const ANIMATION_MS = 480;

export default function SearchOverlay() {
  const { isOpen, close } = useSearch();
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

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!mounted) return null;

  return (
    <div
      className={`side-overlay search-overlay ${visible ? 'side-overlay--open' : ''}`}
      role="presentation"
    >
      <button
        type="button"
        className="side-scrim"
        aria-label="Close search"
        onClick={close}
      />
      <SearchPanel onClose={close} />
    </div>
  );
}
