import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { getToken } from "../utils/auth";
import "../styles/UserProfile.css";

const UserProfile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState("profile");
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
    location: "",
    dateOfBirth: "",
    preferences: {
      notifications: true,
      darkMode: false,
      language: "en"
    }
  });

  const token = getToken();

  const navigateToDashboard = () => {
    navigate('/dashboard');
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8080/api/user/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(response.data);
      setFormData({
        name: response.data.name || "",
        email: response.data.email || "",
        phone: response.data.phone || "",
        bio: response.data.bio || "",
        location: response.data.location || "",
        dateOfBirth: response.data.dateOfBirth || "",
        preferences: {
          notifications: response.data.preferences?.notifications ?? true,
          darkMode: response.data.preferences?.darkMode ?? false,
          language: response.data.preferences?.language || "en"
        }
      });
      setError("");
    } catch (err) {
      setError("Failed to fetch profile data.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('preferences.')) {
      const prefName = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          [prefName]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await axios.put("http://localhost:8080/api/user/profile", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser({ ...user, ...formData });
      setEditing(false);
      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
      setError("");
    } catch (err) {
      setError("Failed to update profile.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("New passwords don't match.");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    try {
      setSaving(true);
      await axios.put("http://localhost:8080/api/user/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
      setSuccess("Password changed successfully!");
      setTimeout(() => setSuccess(""), 3000);
      setError("");
    } catch (err) {
      setError("Failed to change password. Please check your current password.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    return new Date(dateString).toLocaleDateString();
  };

  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : "U";
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-wrapper">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-hero">
            <div className="hero-background"></div>
            <div className="profile-header-actions">
              <button 
                className="back-to-dashboard-btn"
                onClick={navigateToDashboard}
                title="Back to Dashboard"
              >
                <span className="back-icon">←</span>
                Back
              </button>
            </div>
            <div className="profile-avatar-section">
              <div className="profile-avatar-large">
                {getInitials(user?.name)}
              </div>
              <div className="profile-basic-info">
                <h1 className="profile-name">{user?.name}</h1>
                <p className="profile-email">{user?.email}</p>
                <span className="profile-role">{user?.role}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="profile-nav">
          <button 
            className={`nav-tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <span className="tab-icon">👤</span>
            Profile
          </button>
          <button 
            className={`nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <span className="tab-icon">⚙️</span>
            Settings
          </button>
          <button 
            className={`nav-tab ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <span className="tab-icon">🔒</span>
            Security
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="message error-message">
            <span className="message-icon">⚠️</span>
            {error}
          </div>
        )}

        {success && (
          <div className="message success-message">
            <span className="message-icon">✅</span>
            {success}
          </div>
        )}

        {/* Profile Content */}
        <div className="profile-content">
          
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="profile-section">
              <div className="section-header">
                <h2>Personal Information</h2>
                <button 
                  className="edit-btn"
                  onClick={() => setEditing(!editing)}
                >
                  {editing ? '❌ Cancel' : '✏️ Edit'}
                </button>
              </div>

              {editing ? (
                <form onSubmit={handleSubmit} className="profile-form">
                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="name">Full Name</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="phone">Phone Number</label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="location">Location</label>
                      <input
                        type="text"
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="dateOfBirth">Date of Birth</label>
                      <input
                        type="date"
                        id="dateOfBirth"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="form-group full-width">
                      <label htmlFor="bio">Bio</label>
                      <textarea
                        id="bio"
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        rows="4"
                        placeholder="Tell us about yourself..."
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="save-btn" disabled={saving}>
                      {saving ? '💾 Saving...' : '💾 Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="profile-display">
                  <div className="info-grid">
                    <div className="info-card">
                      <div className="info-icon">📱</div>
                      <div className="info-content">
                        <label>Phone</label>
                        <span>{user?.phone || "Not specified"}</span>
                      </div>
                    </div>

                    <div className="info-card">
                      <div className="info-icon">📍</div>
                      <div className="info-content">
                        <label>Location</label>
                        <span>{user?.location || "Not specified"}</span>
                      </div>
                    </div>

                    <div className="info-card">
                      <div className="info-icon">🎂</div>
                      <div className="info-content">
                        <label>Date of Birth</label>
                        <span>{formatDate(user?.dateOfBirth)}</span>
                      </div>
                    </div>

                    <div className="info-card">
                      <div className="info-icon">📅</div>
                      <div className="info-content">
                        <label>Member Since</label>
                        <span>{formatDate(user?.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {user?.bio && (
                    <div className="bio-section">
                      <h3>About Me</h3>
                      <p className="bio-text">{user.bio}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="settings-section">
              <div className="section-header">
                <h2>Preferences</h2>
              </div>

              <form onSubmit={handleSubmit} className="settings-form">
                <div className="settings-group">
                  <h3>Notifications</h3>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>Email Notifications</label>
                      <span>Receive notifications via email</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        name="preferences.notifications"
                        checked={formData.preferences.notifications}
                        onChange={handleInputChange}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>

                <div className="settings-group">
                  <h3>Appearance</h3>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>Dark Mode</label>
                      <span>Use dark theme</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        name="preferences.darkMode"
                        checked={formData.preferences.darkMode}
                        onChange={handleInputChange}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>

                <div className="settings-group">
                  <h3>Language</h3>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>Preferred Language</label>
                      <span>Choose your language</span>
                    </div>
                    <select
                      name="preferences.language"
                      value={formData.preferences.language}
                      onChange={handleInputChange}
                      className="language-select"
                    >
                      <option value="en">English</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                      <option value="TA">Tamil</option>
                    </select>
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="save-btn" disabled={saving}>
                    {saving ? '💾 Saving...' : '💾 Save Preferences'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="security-section">
              <div className="section-header">
                <h2>Security Settings</h2>
              </div>

              <form onSubmit={handlePasswordSubmit} className="password-form">
                <h3>Change Password</h3>
                
                <div className="form-group">
                  <label htmlFor="currentPassword">Current Password</label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    required
                    minLength="6"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                    minLength="6"
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="change-password-btn" disabled={saving}>
                    {saving ? '🔒 Changing...' : '🔒 Change Password'}
                  </button>
                </div>
              </form>

              <div className="security-info">
                <div className="security-tip">
                  <div className="tip-icon">💡</div>
                  <div className="tip-content">
                    <h4>Security Tips</h4>
                    <ul>
                      <li>Use a strong password with at least 8 characters</li>
                      <li>Include uppercase, lowercase, numbers, and symbols</li>
                      <li>Don't reuse passwords from other accounts</li>
                      <li>Consider using a password manager</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;