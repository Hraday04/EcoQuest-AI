import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getApiKey, saveApiKey } from '../services/gemini';
import { isFirebaseEnabled } from '../services/firebase';
import { 
  LayoutDashboard, CheckSquare, MessageSquare, LogOut, 
  Menu, X, Settings, Key, Database, Cpu, Eye, EyeOff, Flame, Award
} from 'lucide-react';

export default function Layout({ children }) {
  const { 
    activeView, setActiveView, profile, logout, user 
  } = useApp();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(getApiKey());
  const [showKey, setShowKey] = useState(false);

  const userLevel = Math.floor(profile.points / 200) + 1;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'missions', label: 'Weekly Quests', icon: <CheckSquare size={20} /> },
    { id: 'coach', label: 'Eco Coach', icon: <MessageSquare size={20} /> }
  ];

  const handleNavClick = (viewId) => {
    setActiveView(viewId);
    setSidebarOpen(false);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    saveApiKey(tempApiKey);
    setSettingsOpen(false);
    // Reload page or trigger context state update to re-initialize client
    window.location.reload();
  };

  return (
    <div className="app-container">
      
      {/* Mobile Top Header */}
      <header className="mobile-header">
        <div className="logo-container" style={{ marginBottom: 0 }}>
          <span style={{ fontSize: '1.5rem' }}>🌿</span>
          <span className="logo-text">EcoQuest</span>
        </div>
        <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
          <Menu size={24} />
        </button>
      </header>

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Mobile Close Button */}
        <button 
          className="menu-btn" 
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', display: window.innerWidth <= 900 ? 'block' : 'none' }}
        >
          <X size={24} />
        </button>

        {/* Logo */}
        <div className="logo-container">
          <span style={{ fontSize: '2rem' }}>🌿</span>
          <span className="logo-text">EcoQuest AI</span>
        </div>

        {/* Navigation items */}
        {profile.isOnboarded && (
          <nav>
            <ul className="nav-menu">
              {navItems.map((item) => (
                <li 
                  key={item.id} 
                  className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                >
                  <button onClick={() => handleNavClick(item.id)}>
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* User Stats widget & Logout */}
        {user && (
          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="profile-widget">
              <div className="avatar" style={{ textTransform: 'uppercase' }}>
                {user.displayName ? user.displayName.charAt(0) : userLevel}
              </div>
              <div className="profile-info" style={{ overflow: 'hidden' }}>
                <span className="profile-name" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '140px' }}>
                  {user.displayName || 'Eco Adventurer'}
                </span>
                <span className="profile-level">Level {userLevel}</span>
              </div>
            </div>

            <button 
              className="btn btn-secondary" 
              onClick={logout}
              style={{ width: '100%', padding: '0.65rem 1rem', fontSize: '0.85rem', gap: '0.5rem', justifyContent: 'center' }}
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Sidebar Overlay Background */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>
      )}

      {/* Main Content Pane */}
      <main className="main-content">
        {/* Shared stats header for top right (Desktop) */}
        {profile.isOnboarded && (
          <div className="content-header">
            <div className="header-title-section">
              <h1>
                {activeView === 'dashboard' && 'Dashboard'}
                {activeView === 'missions' && 'Weekly Quests'}
                {activeView === 'coach' && 'Eco Coach'}
              </h1>
              <p>
                {activeView === 'dashboard' && 'Carbon analytics & achievements locker.'}
                {activeView === 'missions' && 'Actionable tasks for carbon savings.'}
                {activeView === 'coach' && 'AI sustainable habits consultant.'}
              </p>
            </div>

            <div className="header-stats">
              <div className="stat-pill points">
                <Award size={16} />
                <span>{profile.points} Pts</span>
              </div>
              {profile.streak > 0 && (
                <div className="stat-pill streak">
                  <Flame size={16} />
                  <span>{profile.streak} Days</span>
                </div>
              )}
            </div>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
