import { useState, useEffect } from 'react';
import { apiClient } from '../../services/apiClient';
import StarPicker from '../../components/shared/StarPicker';

export default function BrowseStores() {
  const [outlets, setOutlets] = useState([]);
  const [isWorking, setIsWorking] = useState(true);
  const [problem, setProblem] = useState('');
  const [searchName, setSearchName] = useState('');
  const [searchAddr, setSearchAddr] = useState('');
  const [ratingMsg, setRatingMsg] = useState('');

  async function loadOutlets() {
    setIsWorking(true);
    try {
      const params = new URLSearchParams();
      if (searchName.trim()) params.append('search_name', searchName.trim());
      if (searchAddr.trim()) params.append('search_address', searchAddr.trim());
      const response = await apiClient(`/outlets${params.toString() ? '?' + params.toString() : ''}`);
      setOutlets(response.data || []);
    } catch (err) { setProblem(err.message); }
    finally { setIsWorking(false); }
  }

  useEffect(() => { loadOutlets(); }, []);

  async function handleRate(storeId, score) {
    setRatingMsg('');
    try {
      const response = await apiClient('/feedback', { method: 'POST', body: { store_id: storeId, score } });
      setRatingMsg(response.message);
      loadOutlets();
    } catch (err) { setRatingMsg(err.message); }
  }

  return (
    <div className="page-container" id="browse-stores-page">
      <div className="page-header">
        <h1 className="page-title">Browse Stores</h1>
        <p className="page-desc">Discover and rate stores on the platform</p>
      </div>
      <div className="filter-panel">
        <div className="filter-row">
          <input type="text" className="filter-input" placeholder="Search by store name..." value={searchName} onChange={(e) => setSearchName(e.target.value)} id="user-search-name" />
          <input type="text" className="filter-input" placeholder="Search by address..." value={searchAddr} onChange={(e) => setSearchAddr(e.target.value)} id="user-search-address" />
          <button className="btn btn-secondary" onClick={loadOutlets} id="user-search-btn">Search</button>
        </div>
      </div>
      {ratingMsg && <div className="form-alert form-alert-success">{ratingMsg}</div>}
      {problem && <div className="form-alert form-alert-danger">{problem}</div>}
      {isWorking ? (
        <div className="page-loader"><div className="pulse-loader"></div></div>
      ) : (
        <div className="store-card-grid" id="store-cards">
          {outlets.length === 0 ? (
            <div className="empty-state-card"><p>No stores found.</p></div>
          ) : (
            outlets.map((store) => (
              <div className="store-card" key={store.id} id={`store-card-${store.id}`}>
                <div className="store-card-header">
                  <h3 className="store-card-name">{store.store_name}</h3>
                  <div className="store-card-rating">
                    {store.overall_rating ? `⭐ ${store.overall_rating}` : 'Unrated'}
                  </div>
                </div>
                <p className="store-card-address">{store.street_address}</p>
                <div className="store-card-footer">
                  <div className="my-rating-section">
                    <span className="my-rating-label">{store.my_rating ? 'Your Rating:' : 'Rate this store:'}</span>
                    <StarPicker currentScore={store.my_rating || 0} onScoreSelect={(score) => handleRate(store.id, score)} />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
