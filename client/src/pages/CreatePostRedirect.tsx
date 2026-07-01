import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useCreatePost } from '../context/CreatePostContext';

export default function CreatePostRedirect() {
  const { open } = useCreatePost();

  useEffect(() => {
    open();
  }, [open]);

  return <Navigate to="/" replace />;
}
