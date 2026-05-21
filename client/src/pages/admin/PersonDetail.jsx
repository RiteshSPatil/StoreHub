import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient } from '../../services/apiClient';

// Detail view for admin users showing user info
export default function PersonDetail() {
  const { personId } = useParams();
  const navigate = useNavigate();
  const [person, setPerson] = useState(null);
  const [isWorking, setIsWorking] = useState(true);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    async function loadPerson() {
      try {
        const response = await apiClient(`/platform/people/${personId}`);
        setPerson(response.data);
      } catch (err) {
        setProblem(err.message);
      } finally {
        setIsWorking(false);
      }
    }
    loadPerson();
  }, [personId]);

  if (isWorking) {
    return (
      <div className="page-loader">
        <div className="pulse-loader"></div>
      </div>
    );
  }

  if (problem) {
    return (
      <div className="page-container">
        <div className="form-alert form-alert-danger">{problem}</div>
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  return (
    <div className="page-container" id="person-detail-page">
      <button className="btn btn-ghost back-btn" onClick={() => navigate(-1)} id="back-button">
        ← Back to Users
      </button>

      <div className="detail-card" id="person-detail-card">
        <div className="detail-avatar">
          {person?.full_name?.charAt(0)?.toUpperCase()}
        </div>
        <h2 className="detail-name">{person?.full_name}</h2>
        <span className={`role-badge role-${person?.account_role?.toLowerCase()}`}>
          {person?.account_role}
        </span>

        <div className="detail-fields">
          <div className="detail-row">
            <span className="detail-label">Email</span>
            <span className="detail-value">{person?.email_address}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Address</span>
            <span className="detail-value">{person?.street_address}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Role</span>
            <span className="detail-value">{person?.account_role}</span>
          </div>

          {person?.account_role === 'OWNER' && person?.ownedStore && (
            <>
              <hr className="detail-divider" />
              <h3 className="detail-section-title">Store Information</h3>
              <div className="detail-row">
                <span className="detail-label">Store Name</span>
                <span className="detail-value">{person.ownedStore.store_name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Store Rating</span>
                <span className="detail-value">
                  {person.ownedStore.average_rating
                    ? `⭐ ${person.ownedStore.average_rating}/5`
                    : 'No ratings yet'}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
