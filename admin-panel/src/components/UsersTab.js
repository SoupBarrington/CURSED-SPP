import React, { useState, useEffect } from 'react';
import api from '../services/api';
import websocketService from '../services/websocket';
import UserModal from './UserModal';
import './UsersTab.css';

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  useEffect(() => {
    fetchUsers();

    const unsubscribe = websocketService.subscribe((data) => {
      if (data.type === 'user_status') {
        setOnlineUsers((prev) => {
          const newSet = new Set(prev);
          if (data.is_online) {
            newSet.add(data.user_id);
          } else {
            newSet.delete(data.user_id);
          }
          return newSet;
        });
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const timeoutId = setTimeout(() => {
        searchUsers();
      }, 300);
      return () => clearTimeout(timeoutId);
    } else {
      fetchUsers();
    }
  }, [searchQuery]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin-panel/users');
      const usersList = Array.isArray(res.data) ? res.data : (res.data.users || []);
      setUsers(usersList);
      const onlineSet = new Set();
      usersList.forEach((user) => {
        const userId = user.id || user.ID;
        if (user.is_online) {
          onlineSet.add(userId);
        }
      });
      setOnlineUsers(onlineSet);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      console.error('Response:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const searchUsers = async () => {
    if (!searchQuery.trim()) {
      fetchUsers();
      return;
    }
    setLoading(true);
    try {
      const res = await api.get(`/admin-panel/users/search?q=${encodeURIComponent(searchQuery)}`);
      setUsers(res.data || []);
    } catch (err) {
      console.error('Failed to search users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUserClick = async (user) => {
    try {
      const userId = user.id || user.ID;
      const res = await api.get(`/admin-panel/users/${userId}`);
      setSelectedUser(res.data);
    } catch (err) {
      console.error('Failed to fetch user details:', err);
    }
  };

  const handleUserUpdated = () => {
    fetchUsers();
    setSelectedUser(null);
  };

  return (
    <div className="users-tab">
      <div className="users-header">
        <h2>Пользователи</h2>
        <div className="users-search">
          <input
            type="text"
            placeholder="Поиск по имени или email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="users-search-input"
          />
        </div>
      </div>

      {loading ? (
        <div className="users-loading">Загрузка...</div>
      ) : (
        <div className="users-list">
          {users.map((user) => {
            const userId = user.id || user.ID;
            return (
            <div
              key={userId}
              className="users-item"
              onClick={() => handleUserClick(user)}
            >
              <div className="users-item-avatar">
                {(user.avatar || user.AvatarURL) ? (
                  <img src={user.avatar || user.AvatarURL} alt={user.username || user.Username || 'User'} />
                ) : (
                  <div className="users-item-avatar-placeholder">
                    {(user.username || user.Username)?.[0]?.toUpperCase() || 'U'}
                  </div>
                )}
                {onlineUsers.has(user.id || user.ID) && (
                  <div className="users-item-online-indicator" />
                )}
              </div>
              <div className="users-item-info">
                <div className="users-item-name">
                  {user.username || user.Username || 'Без имени'}
                  {user.role === 'admin' && (
                    <span className="users-item-badge">Admin</span>
                  )}
                </div>
                <div className="users-item-email">{user.email || user.Email || ''}</div>
              </div>
              <div className="users-item-status">
                {onlineUsers.has(userId) ? (
                  <span className="users-item-online">В сети</span>
                ) : (
                  <span className="users-item-offline">Не в сети</span>
                )}
              </div>
            </div>
            );
          })}
        </div>
      )}

      {selectedUser && (
        <UserModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          onUpdate={handleUserUpdated}
        />
      )}
    </div>
  );
}

export default UsersTab;

