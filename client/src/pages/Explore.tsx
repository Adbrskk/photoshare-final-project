import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';
import { usePostModal } from '../context/PostModalContext';
import { useCreatePost } from '../context/CreatePostContext';
import type { Post } from '../types';

export default function Explore() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const { openPost } = usePostModal();
  const { close: closeCreate } = useCreatePost();

  useEffect(() => {
    api
      .get('/posts/explore')
      .then((res) => setPosts(res.data))
      .catch(console.log)
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout variant="centered">
      {loading ? (
        <div className="loading">Завантаження...</div>
      ) : (
        <div className="explore-grid">
          {posts.map((post) => (
            <button
              key={post._id}
              type="button"
              className="explore-item"
              onClick={() => {
                closeCreate();
                openPost(post._id);
              }}
            >
              <img src={post.image} alt="" />
            </button>
          ))}
        </div>
      )}
    </Layout>
  );
}
