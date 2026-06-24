import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

function App() {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [notifCount, setNotifCount] = useState(0);

  // Fetch initial posts from Node API
  useEffect(() => {
    fetch('http://localhost:5000/api/posts')
      .then((res) => res.json())
      .then((data) => setPosts(data))
      .catch((err) => console.error('Error fetching posts:', err));

    // Listen for WebSocket real-time updates
    socket.on('newPost', (newPost) => {
      setPosts((prev) => [newPost, ...prev]);
      triggerNotification('A user published a new post.');
    });

    socket.on('updateLikes', (data) => {
      setPosts((prev) =>
        prev.map((post) => (post.id === data.id ? { ...post, likes: data.likes } : post))
      );
      triggerNotification('A post received a new like.');
    });

    socket.on('newComment', (comment) => {
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id === parseInt(comment.postId)) {
            return { ...post, comments: [...(post.comments || []), comment] };
          }
          return post;
        })
      );
      triggerNotification('A user commented on a post.');
    });

    return () => {
      socket.off('newPost');
      socket.off('updateLikes');
      socket.off('newComment');
    };
  }, []);

  const triggerNotification = (message) => {
    setNotifCount((prev) => prev + 1);
    setNotifications((prev) => [`⚡ ${message}`, ...prev]);
  };

  const handleCreatePost = async () => {
    if (!content.trim()) return;
    await fetch('http://localhost:5000/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, imageUrl }),
    });
    setContent('');
    setImageUrl('');
  };

  const handleLikePost = async (id) => {
    await fetch(`http://localhost:5000/api/posts/${id}/like`, { method: 'POST' });
  };

  const handleAddComment = async (id, textInputId) => {
    const input = document.getElementById(textInputId);
    const text = input.value.trim();
    if (!text) return;

    await fetch(`http://localhost:5000/api/posts/${id}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    input.value = '';
  };

  return (
    <div className="bg-gray-100 min-h-screen font-sans text-gray-800 antialiased">
      {/* Top Navigation Bar */}
      <nav className="bg-blue-600 text-white shadow-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-wide">Rhombix Connect (React MERN)</h1>
          <div className="flex items-center space-x-6">
            <div className="relative cursor-pointer">
              <span className="text-lg">🔔</span>
              {notifCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs w-4 h-4 flex items-center justify-center rounded-full font-bold">
                  {notifCount}
                </span>
              )}
            </div>
            <span className="text-sm font-medium bg-blue-700 px-3 py-1 rounded-full">🌐 Client: React App</span>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Left Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-200 text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full mx-auto flex items-center justify-center text-3xl font-bold text-blue-600 shadow-inner">
              SE
            </div>
            <h3 className="mt-3 text-lg font-bold">Wajahat Ali Kazmi</h3>
            <p className="text-xs text-gray-500 font-medium">Software Engineering Intern</p>
            <div className="mt-4 pt-3 border-t border-gray-100 text-left text-sm space-y-2">
              <p className="text-gray-600">📍 Location: Pakistan</p>
              <p className="text-gray-600">💼 Company: Rhombix Technologies</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-200">
            <h4 className="font-bold text-gray-700 text-sm uppercase tracking-wider border-b pb-2 mb-3">🔒 Privacy Settings</h4>
            <div className="space-y-3 text-sm">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-gray-600">Public Profile</span>
                <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded" />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-gray-600">Show Comments</span>
                <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded" />
              </label>
            </div>
          </div>
        </div>

        {/* Middle Feed Column */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-200">
            <div className="flex space-x-3">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">W</div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-20"
                placeholder="What's on your mind, Wajahat?"
              ></textarea>
            </div>
            <div className="mt-3">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="🔗 Optional Image URL (Multimedia Link)..."
              />
            </div>
            <div className="mt-4 flex justify-between items-center border-t pt-3">
              <span className="text-gray-400 text-xs flex items-center space-x-1">
                <span>🖼️</span> <span>Image sharing enabled</span>
              </span>
              <button onClick={handleCreatePost} className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-5 py-2 rounded-lg transition shadow-sm">
                Share Post
              </button>
            </div>
          </div>

          {/* Feed Stream */}
          <div className="space-y-4">
            {Array.isArray(posts) && posts.map((post) => (
              <div key={post.id} className="bg-white rounded-xl shadow-sm p-5 border border-gray-200 transition duration-300 hover:shadow-md">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600 text-sm">U</div>
                  <div>
                    <p className="text-sm font-bold">User Studio Profile</p>
                    <p className="text-[10px] text-gray-400">Real-time MERN Sync</p>
                  </div>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{post.content}</p>
                {post.imageUrl && (
                  <img src={post.imageUrl} className="mt-3 rounded-lg w-full max-h-64 object-cover border" alt="post attachment" />
                )}

                <div className="flex items-center space-x-4 my-3 pt-2 border-t border-b border-gray-50 pb-2 text-xs">
                  <button onClick={() => handleLikePost(post.id)} className="flex items-center space-x-1 text-gray-500 hover:text-blue-600 font-semibold transition">
                    <span>👍</span> <span>Like ({post.likes})</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {post.comments?.map((c, idx) => (
                    <div key={idx} className="bg-gray-50 text-xs p-2.5 rounded-lg border border-gray-100 text-gray-700">
                      {c.text}
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex space-x-2">
                  <input
                    type="text"
                    id={`com-input-${post.id}`}
                    className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="Write a comment..."
                  />
                  <button
                    onClick={() => handleAddComment(post.id, `com-input-${post.id}`)}
                    className="bg-gray-100 text-gray-700 font-bold text-xs px-3 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition"
                  >
                    Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-200">
            <h4 className="font-bold text-gray-700 text-sm uppercase tracking-wider border-b pb-2 mb-3">👥 Friend Requests</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Ali Ahmed</span>
                <div className="flex space-x-1">
                  <button onClick={() => triggerNotification("Accepted Ali's request")} className="bg-blue-600 text-white px-2 py-1 rounded text-xs hover:bg-blue-700">Accept</button>
                  <button className="bg-gray-200 text-gray-600 px-2 py-1 rounded text-xs hover:bg-gray-300">Ignore</button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-200">
            <h4 className="font-bold text-gray-700 text-sm uppercase tracking-wider border-b pb-2 mb-3">🔔 Live Notifications</h4>
            <div className="space-y-2 text-xs text-gray-600 max-h-48 overflow-y-auto">
              {notifications.length === 0 && <p className="italic text-gray-400">React State listening...</p>}
              {notifications.map((notif, idx) => (
                <p key={idx} className="bg-blue-50 p-2 rounded border-l-2 border-blue-500 animate-pulse">
                  {notif}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;