import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import UsersTab from '../components/UsersTab';
import ChartsTab from '../components/ChartsTab';
import websocketService from '../services/websocket';
import './Dashboard.css';

function Dashboard() {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    websocketService.connect();
    return () => {
      websocketService.disconnect();
    };
  }, []);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1 className="dashboard-title">Админ Панель</h1>
        <button onClick={logout} className="dashboard-logout">
          Выйти
        </button>
      </header>
      <nav className="dashboard-nav">
        <button
          className={`dashboard-nav-item ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Пользователи
        </button>
        <button
          className={`dashboard-nav-item ${activeTab === 'charts' ? 'active' : ''}`}
          onClick={() => setActiveTab('charts')}
        >
          Графики
        </button>
      </nav>
      <main className="dashboard-content">
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'charts' && <ChartsTab />}
      </main>
    </div>
  );
}

export default Dashboard;

