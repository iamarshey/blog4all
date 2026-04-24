import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data } = await axios.get('/api/posts');
        setPosts(data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Error fetching posts');
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  if (loading) return <div className="container text-center mt-4">Loading posts...</div>;
  if (error) return <div className="container text-center mt-4" style={{color: 'var(--danger)'}}>{error}</div>;

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <div className="flex-between">
        <h1 style={{ margin: 0 }}>Latest <span style={{ color: 'var(--accent)' }}>Articles</span></h1>
      </div>
      
      {posts.length === 0 ? (
        <p className="mt-4 text-center">No posts found. Be the first to create one!</p>
      ) : (
        <div className="post-grid">
          {posts.map((post) => (
            <div key={post._id} className="post-card">
              <h2 className="post-title">
                <Link to={`/post/${post._id}`}>{post.title}</Link>
              </h2>
              <div className="post-meta">
                <span>By {post.user?.name || 'Unknown'}</span>
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="post-excerpt">
                {post.content.length > 120 ? post.content.substring(0, 120) + '...' : post.content}
              </p>
              <div className="mt-4">
                <Link to={`/post/${post._id}`} className="btn btn-outline" style={{ display: 'inline-block', width: '100%', textAlign: 'center' }}>
                  Read More
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
