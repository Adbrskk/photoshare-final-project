import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { usePostModal } from '../context/PostModalContext';

export default function PostModalRedirect() {
  const { id } = useParams();
  const { openPost } = usePostModal();

  useEffect(() => {
    if (id) openPost(id);
  }, [id, openPost]);

  return <Navigate to="/" replace />;
}
