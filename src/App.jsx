import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import Missions from './components/Missions';
import Coach from './components/Coach';
import Auth from './components/Auth';
import { 
  Leaf, Settings, X, Key, Database, Cpu, Eye, EyeOff 
} from 'lucide-react';
import { getApiKey, saveApiKey } from './services/gemini';
import { isFirebaseEnabled } from './services/firebase';

function AppContent() {
  const { user, loading, activeView, profile } = useApp();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(getApiKey());
  const [showKey, setShowKey] = useState(false);
  const [tempForceLocal, setTempForceLocal] = useState(localStorage.getItem('ecoquest_force_local') === 'true');

  const handleSaveSettings = (e) => {
    e.preventDefault();
    saveApiKey(tempApiKey);
    localStorage.setItem('ecoquest_force_local', tempForceLocal ? 'true' : 'false');
    setSettingsOpen(false);
    // Reload page to apply changes
    window.location.reload();
  };

  // Determine current main view element
  let mainViewElement;
  if (loading) {
    mainViewElement = (
      <div 
        style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '100vh', 
          height: '100svh',
          gap: '1rem',
          background: 'linear-gradient(135deg, hsl(150, 40%, 8%), hsl(210, 30%, 5%))',
          color: 'var(--text-main)'
        }}
      >
        <Leaf size={48} className="spin-slow" style={{ color: 'var(--primary-light)', animation: 'spin 4s linear infinite' }} />
        <div style={{ fontFamily: 'var(--heading)', fontSize: '1.25rem', fontWeight: '600', color: '#fff' }}>
          EcoQuest AI
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Loading your eco journey...
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
          Taking too long? Click settings ⚙️ at bottom-right to bypass cloud sync.
        </div>
      </div>
    );
  } else if (!user) {
    mainViewElement = <Auth />;
  } else if (!profile.isOnboarded) {
    mainViewElement = <Onboarding />;
  } else {
    mainViewElement = (
      <Layout>
        {activeView === 'dashboard' && <Dashboard />}
        {activeView === 'missions' && <Missions />}
        {activeView === 'coach' && <Coach />}
      </Layout>
    );
  }

  return (
    <>
      {mainViewElement}

      {/* Global Floating Settings Gear (Bottom Right) */}
      <button className="floating-settings-btn" onClick={() => setSettingsOpen(true)}>
        <Settings size={20} />
      </button>

      {/* Global API Configuration Settings Modal */}
      {settingsOpen && (
        <div className="modal-overlay" onClick={() => setSettingsOpen(false)}>
          <div className="glass-card modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontFamily: 'var(--heading)', fontWeight: '700', color: '#fff', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Settings size={20} className="primary-light" style={{ color: 'var(--primary-light)' }} /> System Settings
              </h3>
              <button 
                className="menu-btn" 
                onClick={() => setSettingsOpen(false)}
                style={{ padding: '0.25rem' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* API Key input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Key size={14} /> Gemini API Key
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showKey ? 'text' : 'password'}
                    value={tempApiKey}
                    onChange={(e) => setTempApiKey(e.target.value)}
                    placeholder="Enter VITE_GEMINI_API_KEY..."
                    style={{
                      width: '100%',
                      background: 'rgba(0, 0, 0, 0.2)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px',
                      padding: '0.75rem 2.5rem 0.75rem 0.75rem',
                      color: '#fff',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    style={{
                      position: 'absolute',
                      right: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer'
                    }}
                  >
                    {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Keys are saved locally in your browser. Get one for free at Google AI Studio.
                </span>
              </div>

              {/* Force Local Toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.50rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
                <input 
                  type="checkbox" 
                  id="forceLocalCheck"
                  checked={tempForceLocal}
                  onChange={(e) => setTempForceLocal(e.target.checked)}
                  style={{
                    width: '16px',
                    height: '16px',
                    cursor: 'pointer',
                    accentColor: 'var(--primary-light)'
                  }}
                />
                <label htmlFor="forceLocalCheck" style={{ fontSize: '0.8rem', color: 'var(--text-main)', cursor: 'pointer', fontWeight: '600' }}>
                  Bypass Firebase Cloud (Use Local Storage Fallback)
                </label>
              </div>

              {/* Status indicators */}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <Database size={14} />
                  <span>Database:</span>
                  <span style={{ color: isFirebaseEnabled ? 'var(--primary-light)' : 'var(--text-main)', fontWeight: '600' }}>
                    {isFirebaseEnabled ? 'Cloud Firestore (Firebase)' : 'Local Storage Fallback'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <Cpu size={14} />
                  <span>AI Core Engine:</span>
                  <span style={{ color: getApiKey() ? 'var(--primary-light)' : 'var(--text-main)', fontWeight: '600' }}>
                    {getApiKey() ? 'Gemini AI Live (Active)' : 'Local Rule Engine Fallback'}
                  </span>
                </div>
              </div>

              {/* Action */}
              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }}
              >
                Save & Apply Settings
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
