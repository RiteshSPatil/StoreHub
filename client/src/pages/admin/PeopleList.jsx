import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../services/apiClient';
import DataGrid from '../../components/shared/DataGrid';

// Listing page for users in admin dashboard
export default function PeopleList() {
  const [people, setPeople] = useState([]);
  const [isWorking, setIsWorking] = useState(true);
  const [problem, setProblem] = useState('');
  const [filters, setFilters] = useState({
    search_name: '',
    search_email: '',
    search_address: '',
    search_role: '',
  });

  const navigate = useNavigate();

  async function loadPeople() {
    setIsWorking(true);
    setProblem('');
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val.trim()) params.append(key, val.trim());
      });

      const queryStr = params.toString();
      const endpoint = `/platform/people${queryStr ? '?' + queryStr : ''}`;
      const response = await apiClient(endpoint);
      setPeople(response.data || []);
    } catch (err) {
      setProblem(err.message);
    } finally {
      setIsWorking(false);
    }
  }

  useEffect(() => {
    loadPeople();
  }, []);

  function handleFilterChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleApplyFilters() {
    loadPeople();
  }

  function handleClearFilters() {
    setFilters({ search_name: '', search_email: '', search_address: '', search_role: '' });
    // Will re-fetch on next apply
  }

  const columns = [
    { key: 'full_name', label: 'Name' },
    { key: 'email_address', label: 'Email' },
    { key: 'street_address', label: 'Address' },
    {
      key: 'account_role',
      label: 'Role',
      render: (val) => (
        <span className={`role-badge role-${val?.toLowerCase()}`}>{val}</span>
      ),
    },
  ];

  return (
    <div className="page-container" id="people-list-page">
      <div className="page-header">
        <h1 className="page-title">Users Directory</h1>
        <p className="page-desc">View and manage platform users</p>
      </div>

      <div className="filter-panel" id="people-filters">
        <div className="filter-row">
          <input
            type="text"
            className="filter-input"
            placeholder="Filter by name..."
            value={filters.search_name}
            onChange={(e) => handleFilterChange('search_name', e.target.value)}
            id="filter-name"
          />
          <input
            type="text"
            className="filter-input"
            placeholder="Filter by email..."
            value={filters.search_email}
            onChange={(e) => handleFilterChange('search_email', e.target.value)}
            id="filter-email"
          />
          <input
            type="text"
            className="filter-input"
            placeholder="Filter by address..."
            value={filters.search_address}
            onChange={(e) => handleFilterChange('search_address', e.target.value)}
            id="filter-address"
          />
          <select
            className="filter-input filter-select"
            value={filters.search_role}
            onChange={(e) => handleFilterChange('search_role', e.target.value)}
            id="filter-role"
          >
            <option value="">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="USER">User</option>
            <option value="OWNER">Owner</option>
          </select>
          <button className="btn btn-secondary" onClick={handleApplyFilters} id="apply-filters">
            Apply
          </button>
          <button className="btn btn-ghost" onClick={handleClearFilters} id="clear-filters">
            Clear
          </button>
        </div>
      </div>

      {problem && (
        <div className="form-alert form-alert-danger">{problem}</div>
      )}

      {isWorking ? (
        <div className="page-loader">
          <div className="pulse-loader"></div>
        </div>
      ) : (
        <DataGrid
          columns={columns}
          rows={people}
          onRowAction={(row) => (
            <button
              className="btn btn-small btn-outline"
              onClick={() => navigate(`/admin/people/${row.id}`)}
              id={`view-person-${row.id}`}
            >
              View Details
            </button>
          )}
        />
      )}
    </div>
  );
}
