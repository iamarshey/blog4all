import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const PostDetail = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const { data } = await axios.get(`/api/posts/${id}`);
      setPost(data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching post');
      setLoading(false);
    }
  };

  const commentSubmitHandler = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      };

      await axios.post(`/api/posts/${id}/comments`, { text: commentText }, config);
      setCommentText('');
      fetchPost();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding comment');
    }
  };

  if (loading) return <div className="container mt-4 text-center">Loading...</div>;
  if (error) return <div className="container mt-4 text-center" style={{color: 'var(--danger)'}}>{error}</div>;
  if (!post) return <div className="container mt-4 text-center">Post not found</div>;

  return (
    <div className="container">
      <div className="post-detail">
        <Link to="/" className="btn btn-outline mb-4">&larr; Back to Home</Link>
        
        <div className="post-detail-header">
          <h1>{post.title}</h1>
          <div className="post-meta" style={{ marginBottom: 0 }}>
            <span>By <strong>{post.user?.name || 'Unknown'}</strong></span>
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        
        <div className="post-content">
          {post.content}
        </div>

        <div className="comments-section">
          <h3>Comments ({post.comments?.length || 0})</h3>
          
          {user ? (
            <form onSubmit={commentSubmitHandler} style={{ marginTop: '1.5rem', marginBottom: '2rem' }}>
              <div className="form-group">
                <textarea
                  className="form-control"
                  style={{ minHeight: '80px' }}
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  required
                ></textarea>
              </div>
              <button type="submit" className="btn btn-primary">Submit Comment</button>
            </form>
          ) : (
            <div className="my-4" style={{ padding: '1rem', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem' }}>
              Please <Link to="/login" style={{ textDecoration: 'underline' }}>log in</Link> to leave a comment.
            </div>
          )}

          <div className="comments-list">
            {post.comments && post.comments.length > 0 ? (
              post.comments.map((comment) => (
                <div key={comment._id} className="comment">
                  <div className="comment-header">
                    <span className="comment-author">{comment.name}</span>
                    <span className="comment-date">{new Date(comment.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="comment-body">
                    {comment.text}
                  </div>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-secondary)' }}>No comments yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
