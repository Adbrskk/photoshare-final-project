import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useSearch } from '../context/SearchContext';

export default function SearchRedirect() {
  const { open } = useSearch();

  useEffect(() => {
    open();
  }, [open]);

  return <Navigate to="/" replace />;
}
