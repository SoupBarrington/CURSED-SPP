import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import api from '../services/api';
import './ChartsTab.css';

const COLORS = ['#8e2de2', '#4a00e0', '#a855f7', '#c084fc', '#e9d5ff'];

function ChartsTab() {
  const [stats, setStats] = useState(null);
  const [userStats, setUserStats] = useState([]);
  const [postStats, setPostStats] = useState([]);
  const [activityStats, setActivityStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllStats();
  }, []);

  const fetchAllStats = async () => {
    setLoading(true);
    try {
      const [statsRes, userStatsRes, postStatsRes, activityRes] = await Promise.all([
        api.get('/admin-panel/stats'),
        api.get('/admin-panel/stats/users'),
        api.get('/admin-panel/stats/posts'),
        api.get('/admin-panel/stats/activity'),
      ]);

      setStats(statsRes.data);
      setUserStats(userStatsRes.data || []);
      setPostStats(postStatsRes.data || []);
      setActivityStats(activityRes.data || []);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="charts-loading">Загрузка статистики...</div>;
  }

  const pieData = [
    { name: 'Пользователи', value: stats?.total_users || 0 },
    { name: 'Посты', value: stats?.total_posts || 0 },
    { name: 'Комментарии', value: stats?.total_comments || 0 },
    { name: 'Сообщения', value: stats?.total_messages || 0 },
  ];

  return (
    <div className="charts-tab">
      <h2 className="charts-title">Статистика приложения</h2>

      <div className="charts-stats-grid">
        <div className="charts-stat-card">
          <div className="charts-stat-label">Всего пользователей</div>
          <div className="charts-stat-value">{stats?.total_users || 0}</div>
        </div>
        <div className="charts-stat-card">
          <div className="charts-stat-label">Онлайн</div>
          <div className="charts-stat-value charts-stat-value-online">
            {stats?.online_users || 0}
          </div>
        </div>
        <div className="charts-stat-card">
          <div className="charts-stat-label">Всего постов</div>
          <div className="charts-stat-value">{stats?.total_posts || 0}</div>
        </div>
        <div className="charts-stat-card">
          <div className="charts-stat-label">Всего комментариев</div>
          <div className="charts-stat-value">{stats?.total_comments || 0}</div>
        </div>
        <div className="charts-stat-card">
          <div className="charts-stat-label">Всего лайков</div>
          <div className="charts-stat-value">{stats?.total_likes || 0}</div>
        </div>
        <div className="charts-stat-card">
          <div className="charts-stat-label">Всего сообщений</div>
          <div className="charts-stat-value">{stats?.total_messages || 0}</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="charts-chart-card">
          <h3>Регистрация пользователей (последние 30 дней)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={userStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="date" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip
                contentStyle={{
                  background: '#1a1a1a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#8e2de2"
                strokeWidth={2}
                name="Пользователи"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="charts-chart-card">
          <h3>Создание постов (последние 30 дней)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={postStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="date" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip
                contentStyle={{
                  background: '#1a1a1a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  color: '#ffffff',
                }}
                itemStyle={{ color: '#ffffff' }}
                labelStyle={{ color: '#ffffff' }}
              />
              <Legend 
                wrapperStyle={{ color: '#ffffff' }}
              />
              <Bar dataKey="count" fill="#4a00e0" name="Посты" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="charts-chart-card">
          <h3>Распределение контента</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#1a1a1a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="charts-chart-card">
          <h3>Активность по часам (последние 7 дней)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={activityStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="hour" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip
                contentStyle={{
                  background: '#1a1a1a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="posts"
                stroke="#8e2de2"
                strokeWidth={2}
                name="Посты"
              />
              <Line
                type="monotone"
                dataKey="comments"
                stroke="#4a00e0"
                strokeWidth={2}
                name="Комментарии"
              />
              <Line
                type="monotone"
                dataKey="messages"
                stroke="#a855f7"
                strokeWidth={2}
                name="Сообщения"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default ChartsTab;

