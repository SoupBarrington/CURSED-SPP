import React, { useState } from 'react';
import api from '../services/api';
import './UserModal.css';

function UserModal({ user, onClose, onUpdate }) {
  const [activeAction, setActiveAction] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleAction = async (action, data = {}) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      let res;
      switch (action) {
        case 'delete':
          if (!window.confirm(`Вы уверены, что хотите удалить пользователя ${user.username}?`)) {
            setLoading(false);
            return;
          }
          res = await api.delete(`/admin-panel/users/${user.id}`);
          setSuccess('Пользователь удален');
          setTimeout(() => {
            onUpdate();
            onClose();
          }, 1000);
          break;

        case 'email':
          res = await api.put(`/admin-panel/users/${user.id}/email`, { email: formData.email });
          setSuccess('Email обновлен');
          break;

        case 'username':
          res = await api.put(`/admin-panel/users/${user.id}/username`, { username: formData.username });
          setSuccess('Имя обновлено');
          break;

        case 'password':
          res = await api.put(`/admin-panel/users/${user.id}/password`, { password: formData.password });
          setSuccess('Пароль обновлен');
          setFormData({ ...formData, password: '' });
          break;

        case 'logout':
          res = await api.post(`/admin-panel/users/${user.id}/logout`);
          setSuccess('Пользователь разлогинен');
          break;

        case 'role':
          res = await api.put(`/admin-panel/users/${user.id}/role`, { role: formData.role });
          setSuccess('Роль обновлена');
          break;

        default:
          break;
      }
      if (action !== 'delete') {
        setTimeout(() => {
          setActiveAction(null);
          setFormData({});
          onUpdate();
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка выполнения действия');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-modal-overlay" onClick={onClose}>
      <div className="user-modal" onClick={(e) => e.stopPropagation()}>
        <div className="user-modal-header">
          <h3>Управление пользователем</h3>
          <button onClick={onClose} className="user-modal-close">×</button>
        </div>

        <div className="user-modal-info">
          <div className="user-modal-avatar">
            {(user.avatar || user.AvatarURL) ? (
              <img src={user.avatar || user.AvatarURL} alt={user.username || user.Username || 'User'} />
            ) : (
              <div className="user-modal-avatar-placeholder">
                {(user.username || user.Username)?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            {user.is_online && <div className="user-modal-online-indicator" />}
          </div>
          <div className="user-modal-details">
            <div className="user-modal-name">
              {user.username || user.Username || 'Без имени'}
              {user.role === 'admin' && <span className="user-modal-badge">Admin</span>}
            </div>
            <div className="user-modal-email">{user.email || user.Email || ''}</div>
            <div className="user-modal-status">
              {user.is_online ? (
                <span className="user-modal-online">В сети</span>
              ) : (
                <span className="user-modal-offline">Не в сети</span>
              )}
            </div>
          </div>
        </div>

        {error && <div className="user-modal-error">{error}</div>}
        {success && <div className="user-modal-success">{success}</div>}

        <div className="user-modal-actions">
          {activeAction === 'email' ? (
            <div className="user-modal-form">
              <input
                type="email"
                placeholder="Новый email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="user-modal-input"
              />
              <div className="user-modal-form-buttons">
                <button
                  onClick={() => handleAction('email')}
                  disabled={loading || !formData.email}
                  className="user-modal-button user-modal-button-primary"
                >
                  Сохранить
                </button>
                <button
                  onClick={() => setActiveAction(null)}
                  className="user-modal-button"
                >
                  Отмена
                </button>
              </div>
            </div>
          ) : activeAction === 'username' ? (
            <div className="user-modal-form">
              <input
                type="text"
                placeholder="Новое имя"
                value={formData.username || ''}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="user-modal-input"
              />
              <div className="user-modal-form-buttons">
                <button
                  onClick={() => handleAction('username')}
                  disabled={loading || !formData.username}
                  className="user-modal-button user-modal-button-primary"
                >
                  Сохранить
                </button>
                <button
                  onClick={() => setActiveAction(null)}
                  className="user-modal-button"
                >
                  Отмена
                </button>
              </div>
            </div>
          ) : activeAction === 'password' ? (
            <div className="user-modal-form">
              <input
                type="password"
                placeholder="Новый пароль"
                value={formData.password || ''}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="user-modal-input"
              />
              <div className="user-modal-form-buttons">
                <button
                  onClick={() => handleAction('password')}
                  disabled={loading || !formData.password || formData.password.length < 6}
                  className="user-modal-button user-modal-button-primary"
                >
                  Сохранить
                </button>
                <button
                  onClick={() => setActiveAction(null)}
                  className="user-modal-button"
                >
                  Отмена
                </button>
              </div>
            </div>
          ) : activeAction === 'role' ? (
            <div className="user-modal-form">
              <select
                value={formData.role || user.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="user-modal-input"
              >
                <option value="user">Пользователь</option>
                <option value="admin">Администратор</option>
              </select>
              <div className="user-modal-form-buttons">
                <button
                  onClick={() => handleAction('role')}
                  disabled={loading}
                  className="user-modal-button user-modal-button-primary"
                >
                  Сохранить
                </button>
                <button
                  onClick={() => setActiveAction(null)}
                  className="user-modal-button"
                >
                  Отмена
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                onClick={() => setActiveAction('email')}
                className="user-modal-action-button"
              >
                Изменить почту
              </button>
              <button
                onClick={() => setActiveAction('username')}
                className="user-modal-action-button"
              >
                Изменить имя
              </button>
              <button
                onClick={() => setActiveAction('password')}
                className="user-modal-action-button"
              >
                Изменить пароль
              </button>
              <button
                onClick={() => handleAction('logout')}
                disabled={loading}
                className="user-modal-action-button"
              >
                Разлогинить
              </button>
              <button
                onClick={() => setActiveAction('role')}
                className="user-modal-action-button"
              >
                {user.role === 'admin' ? 'Убрать админ права' : 'Добавить админ права'}
              </button>
              <button
                onClick={() => handleAction('delete')}
                disabled={loading}
                className="user-modal-action-button user-modal-action-button-danger"
              >
                Удалить аккаунт
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserModal;

