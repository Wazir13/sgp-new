import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Calendar, Shield, Edit2, Save, X } from 'lucide-react';
import './Profile.css';

const Profile = () => {
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    createdAt: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    // Load user data from localStorage
    const userName = localStorage.getItem('userName') || 'User';
    const userEmail = localStorage.getItem('userEmail') || sessionStorage.getItem('loggedInUser') || '';
    
    setUserData({
      name: userName,
      email: userEmail,
      createdAt: new Date().toLocaleDateString() // In a real app, fetch from API
    });
    setEditedName(userName);
    setLoading(false);
  }, [navigate]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedName(userData.name);
  };

  const handleSave = async () => {
    // In a real app, you would update the user data via API
    setUserData({ ...userData, name: editedName });
    localStorage.setItem('userName', editedName);
    setIsEditing(false);
    
    // Dispatch event to update Navbar
    window.dispatchEvent(new Event('loginStateChanged'));
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>My Profile</h1>
        <p>Manage your account information</p>
      </div>

      <div className="profile-content">
        <div className="profile-card">
          <div className="profile-avatar">
            <div className="avatar-circle">
              <User size={48} />
            </div>
            <h2>{userData.name}</h2>
          </div>

          <div className="profile-details">
            <div className="detail-section">
              <div className="detail-item">
                <div className="detail-label">
                  <User size={20} />
                  <span>Full Name</span>
                </div>
                {isEditing ? (
                  <div className="edit-input-group">
                    <input
                      type="text"
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      className="edit-input"
                      autoFocus
                    />
                    <button
                      onClick={handleSave}
                      className="icon-button save"
                      title="Save"
                    >
                      <Save size={18} />
                    </button>
                    <button
                      onClick={handleCancel}
                      className="icon-button cancel"
                      title="Cancel"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ) : (
                  <div className="detail-value-group">
                    <span className="detail-value">{userData.name}</span>
                    <button
                      onClick={handleEdit}
                      className="icon-button edit"
                      title="Edit name"
                    >
                      <Edit2 size={18} />
                    </button>
                  </div>
                )}
              </div>

              <div className="detail-item">
                <div className="detail-label">
                  <Mail size={20} />
                  <span>Email Address</span>
                </div>
                <span className="detail-value">{userData.email || 'Not set'}</span>
              </div>

              <div className="detail-item">
                <div className="detail-label">
                  <Calendar size={20} />
                  <span>Member Since</span>
                </div>
                <span className="detail-value">{userData.createdAt}</span>
              </div>

              <div className="detail-item">
                <div className="detail-label">
                  <Shield size={20} />
                  <span>Account Status</span>
                </div>
                <span className="detail-value status-active">Active</span>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-actions">
          <button
            className="action-button primary"
            onClick={() => navigate('/certificates')}
          >
            View My Certificates
          </button>
          <button
            className="action-button secondary"
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;

