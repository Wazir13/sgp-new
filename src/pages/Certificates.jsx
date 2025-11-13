import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Calendar, Users, Download, Eye, Loader } from 'lucide-react';
import './Certificates.css';

const Certificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    fetchCertificates();
  }, [navigate]);

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required. Please login again.');
        navigate('/login');
        return;
      }

      const response = await fetch('http://localhost:5000/api/certificates', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError('Session expired. Please login again.');
          localStorage.removeItem('isLoggedIn');
          localStorage.removeItem('token');
          navigate('/login');
          return;
        }
        throw new Error('Failed to fetch certificates');
      }

      const data = await response.json();
      setCertificates(data);
    } catch (err) {
      console.error('Error fetching certificates:', err);
      setError(err.message || 'Failed to load certificates. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="certificates-container">
        <div className="loading-state">
          <Loader className="spinner" size={48} />
          <p>Loading your certificates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="certificates-container">
      <div className="certificates-header">
        <div>
          <h1>My Certificates</h1>
          <p>View and manage all your generated certificates</p>
        </div>
        <button
          className="action-button primary"
          onClick={() => navigate('/certificate')}
        >
          Create New Certificate
        </button>
      </div>

      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <button onClick={fetchCertificates}>Retry</button>
        </div>
      )}

      {certificates.length === 0 ? (
        <div className="empty-state">
          <FileText size={64} color="#9CA3AF" />
          <h3>No Certificates Found</h3>
          <p>You haven't created any certificates yet. Start by creating your first certificate!</p>
          <button
            className="action-button primary"
            onClick={() => navigate('/certificate')}
          >
            Create Certificate
          </button>
        </div>
      ) : (
        <div className="certificates-grid">
          {certificates.map((cert) => (
            <div key={cert._id} className="certificate-card">
              <div className="certificate-header">
                <div className="certificate-icon">
                  <FileText size={24} />
                </div>
                <div className="certificate-title-group">
                  <h3>{cert.name}</h3>
                  <span className="certificate-type">{cert.type}</span>
                </div>
              </div>

              <div className="certificate-details">
                <div className="detail-row">
                  <Calendar size={16} />
                  <span>Created: {formatDate(cert.createdAt)}</span>
                </div>
                <div className="detail-row">
                  <FileText size={16} />
                  <span>Template: {cert.templateUsed}</span>
                </div>
                <div className="detail-row">
                  <Users size={16} />
                  <span>
                    {Array.isArray(cert.certificates) 
                      ? `${cert.certificates.length} Certificate${cert.certificates.length !== 1 ? 's' : ''}`
                      : '0 Certificates'}
                  </span>
                </div>
                {Array.isArray(cert.studentData) && cert.studentData.length > 0 && (
                  <div className="detail-row">
                    <Users size={16} />
                    <span>{cert.studentData.length} Student{cert.studentData.length !== 1 ? 's' : ''}</span>
                  </div>
                )}
              </div>

              <div className="certificate-actions">
                <button
                  className="action-btn view"
                  onClick={() => {
                    // Navigate to view certificate details
                    navigate(`/certificate/${cert._id}`);
                  }}
                >
                  <Eye size={16} />
                  View
                </button>
                <button
                  className="action-btn download"
                  onClick={() => {
                    // Handle download
                    console.log('Download certificate:', cert._id);
                  }}
                >
                  <Download size={16} />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Certificates;

