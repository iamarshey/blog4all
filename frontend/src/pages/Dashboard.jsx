import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      fetchMyPosts();
    }
  }, [user, navigate]);

  const fetchMyPosts = async () => {
    try {
      const { data } = await axios.get('/api/posts');
      // Filter posts for this user (simple client side filter for demo purposes, backend filtering could also be added)
      setPosts(data.filter(p => p.user && p.user._id === user._id));
    } catch (err) {
      console.error(err);
    }
  };

  const createPostHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      };

      await axios.post('/api/posts', { title, content }, config);
      setTitle('');
      setContent('');
      fetchMyPosts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const deletePostHandler = async (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };
        await axios.delete(`/api/posts/${id}`, config);
        fetchMyPosts();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete post');
      }
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <h1>My <span style={{ color: 'var(--primary-color)' }}>Dashboard</span></h1>

      <div className="form-container" style={{ margin: '2rem 0', maxWidth: '100%' }}>
        <h3>Create New Post</h3>
        {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error}</div>}
        <form onSubmit={createPostHandler}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              className="form-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Post title"
            />
          </div>
          <div className="form-group">
            <label>Content</label>
            <textarea
              className="form-control"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              placeholder="Write your blog post here..."
            ></textarea>
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Publishing...' : 'Publish Post'}
          </button>
        </form>
      </div>

      <h2 className="mt-4">My Posts</h2>
      {posts.length === 0 ? (
        <p>You haven't created any posts yet.</p>
      ) : (
        <div className="post-grid">
          {posts.map((post) => (
            <div key={post._id} className="post-card">
              <h2 className="post-title"><Link to={`/post/${post._id}`}>{post.title}</Link></h2>
              <div className="post-meta">
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="post-excerpt">
                {post.content.length > 100 ? post.content.substring(0, 100) + '...' : post.content}
              </p>
              <div className="mt-4 flex-between">
                <Link to={`/post/${post._id}`} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem' }}>View</Link>
                <button onClick={() => deletePostHandler(post._id)} className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
