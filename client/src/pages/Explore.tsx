import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api/axios';
import type { Post } from '../types';

export default function Explore() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/posts/explore')
      .then((res) => setPosts(res.data))
      .catch(console.log)
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      {loading ? (
        <div className="loading">Завантаження...</div>
      ) : (
        <div className="explore-grid">
          {posts.map((post) => (
            <Link key={post._id} to={`/post/${post._id}`} className="explore-item">
              <img src={post.image} alt="" />
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}
