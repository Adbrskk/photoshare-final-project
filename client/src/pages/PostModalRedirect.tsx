import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { usePostModal } from '../context/PostModalContext';
import { useCreatePost } from '../context/CreatePostContext';

export default function PostModalRedirect() {
  const { id } = useParams();
  const { openPost } = usePostModal();
  const { close: closeCreate } = useCreatePost();

  useEffect(() => {
    if (id) {
      closeCreate();
      openPost(id);
    }
  }, [id, openPost, closeCreate]);

  return <Navigate to="/" replace />;
}
