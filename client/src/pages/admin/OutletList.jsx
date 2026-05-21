import { useState, useEffect } from 'react';
import { apiClient } from '../../services/apiClient';
import DataGrid from '../../components/shared/DataGrid';

export default function OutletList() {
  const [outlets, setOutlets] = useState([]);
  const [isWorking, setIsWorking] = useState(true);
  const [problem, setProblem] = useState('');
  const [filters, setFilters] = useState({ search_name: '', search_address: '' });

  async function loadOutlets() {
    setIsWorking(true);
    setProblem('');
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v.trim()) params.append(k, v.trim()); });
      const response = await apiClient(`/outlets${params.toString() ? '?' + params.toString() : ''}`);
      setOutlets(response.data || []);
    } catch (err) { setProblem(err.message); }
    finally { setIsWorking(false); }
  }

  useEffect(() => { loadOutlets(); }, []);

  const columns = [
    { key: 'store_name', label: 'Store Name' },
    { key: 'email_contact', label: 'Email' },
    { key: 'street_address', label: 'Address' },
    { key: 'overall_rating', label: 'Rating', render: (val) => (val ? `⭐ ${val}/5` : 'No ratings') },
  ];

  return (
    <div className="page-container" id="outlet-list-page">
      <div className="page-header">
        <h1 className="page-title">Stores Directory</h1>
        <p className="page-desc">All registered stores on the platform</p>
      </div>
      <div className="filter-panel" id="store-filters">
        <div className="filter-row">
          <input type="text" className="filter-input" placeholder="Search by name..." value={filters.search_name}
            onChange={(e) => setFilters((p) => ({ ...p, search_name: e.target.value }))} id="store-filter-name" />
          <input type="text" className="filter-input" placeholder="Search by address..." value={filters.search_address}
            onChange={(e) => setFilters((p) => ({ ...p, search_address: e.target.value }))} id="store-filter-address" />
          <button className="btn btn-secondary" onClick={loadOutlets} id="store-apply-filters">Search</button>
        </div>
      </div>
      {problem && <div className="form-alert form-alert-danger">{problem}</div>}
      {isWorking ? <div className="page-loader"><div className="pulse-loader"></div></div> : <DataGrid columns={columns} rows={outlets} />}
    </div>
  );
}
