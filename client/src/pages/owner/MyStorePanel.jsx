import { useState, useEffect } from 'react';
import { apiClient } from '../../services/apiClient';
import StatTile from '../../components/shared/StatTile';
import DataGrid from '../../components/shared/DataGrid';

export default function MyStorePanel() {
  const [storeData, setStoreData] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [isWorking, setIsWorking] = useState(true);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await apiClient('/feedback/my-store');
        setStoreData(response.data.store);
        setRatings(response.data.ratings || []);
      } catch (err) { setProblem(err.message); }
      finally { setIsWorking(false); }
    }
    loadDashboard();
  }, []);

  if (isWorking) return <div className="page-loader"><div className="pulse-loader"></div></div>;

  if (problem) return (
    <div className="page-container">
      <div className="form-alert form-alert-danger">{problem}</div>
    </div>
  );

  const ratingColumns = [
    { key: 'submitted_by', label: 'User', render: (val) => val?.full_name || 'Unknown', sortable: false },
    { key: 'submitted_by_email', label: 'Email', render: (_, row) => row.submitted_by?.email_address || '—', sortable: false },
    { key: 'score', label: 'Rating', render: (val) => '⭐'.repeat(val) },
    { key: 'submitted_at', label: 'Date', render: (val) => new Date(val).toLocaleDateString() },
  ];

  return (
    <div className="page-container" id="my-store-page">
      <div className="page-header">
        <h1 className="page-title">{storeData?.store_name || 'My Store'}</h1>
        <p className="page-desc">Store performance and customer ratings</p>
      </div>
      <div className="stat-grid" id="owner-stats">
        <StatTile icon="⭐" label="Average Rating" value={storeData?.average_rating ?? 'N/A'} accentColor="#FDCB6E" />
        <StatTile icon="📊" label="Total Ratings" value={storeData?.total_ratings ?? 0} accentColor="#6C5CE7" />
      </div>
      <div className="section-divider">
        <h2 className="section-title">Customer Ratings</h2>
      </div>
      <DataGrid columns={ratingColumns} rows={ratings} />
    </div>
  );
}
