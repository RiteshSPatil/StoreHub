import { useState, useEffect } from 'react';
import { apiClient } from '../../services/apiClient';
import StatTile from '../../components/shared/StatTile';

// Dashboard overview page for administrative controls
export default function Overview() {
  const [stats, setStats] = useState(null);
  const [isWorking, setIsWorking] = useState(true);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    async function loadSnapshot() {
      try {
        const response = await apiClient('/platform/snapshot');
        setStats(response.data);
      } catch (err) {
        setProblem(err.message);
      } finally {
        setIsWorking(false);
      }
    }
    loadSnapshot();
  }, []);

  if (isWorking) {
    return (
      <div className="page-loader" id="overview-loading">
        <div className="pulse-loader"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (problem) {
    return (
      <div className="page-error" id="overview-error">
        <p>⚠️ {problem}</p>
      </div>
    );
  }

  return (
    <div className="page-container" id="admin-overview-page">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-desc">Platform overview and statistics</p>
      </div>

      <div className="stat-grid" id="stats-grid">
        <StatTile
          icon="👥"
          label="Total Users"
          value={stats?.total_users ?? 0}
          accentColor="#6C5CE7"
        />
        <StatTile
          icon="🏪"
          label="Total Stores"
          value={stats?.total_stores ?? 0}
          accentColor="#00B894"
        />
        <StatTile
          icon="⭐"
          label="Total Ratings"
          value={stats?.total_ratings ?? 0}
          accentColor="#FDCB6E"
        />
      </div>
    </div>
  );
}
