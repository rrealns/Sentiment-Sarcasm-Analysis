import React from 'react';

const Sidebar = ({ 
  activeView, 
  setActiveView, 
  sampleSize, 
  setSampleSize, 
  alpha, 
  setAlpha,
  theme, // Prop to receive the current theme
  handleThemeChange // Prop to receive the theme handler
}) => {
  const navItems = [
    { id: 'data', label: 'View Data Sample' },
    { id: 'sample', label: 'Analyze Sample Tweets' },
    { id: 'sentiment', label: 'Analyze Custom Tweet' },
    { id: 'sarcasm', label: 'Sarcasm Detection' }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-nav">
        <h2><span className="material-icons"></span> Explore</h2>
        {navItems.map(item => (
          <div
            key={item.id}
            className={`nav-item ${activeView === item.id ? 'active' : ''}`}
            onClick={() => setActiveView(item.id)}
          >
            <span className="material-icons">{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>
      
      <div className="settings">
        <h2><span className="material-icons"></span> Settings</h2>
        
        <div className="setting-item">
          <label htmlFor="sample-size">Sample Size</label>
          <input
            id="sample-size"
            type="range"
            min="10"
            max="500"
            step="10"
            value={sampleSize}
            onChange={(e) => setSampleSize(Number(e.target.value))}
          />
          <div className="setting-value">{sampleSize}</div>
        </div>
        
        <div className="setting-item">
          <label htmlFor="alpha">Sarcasm Model Weight</label>
          <input
            id="alpha"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={alpha}
            onChange={(e) => setAlpha(Number(e.target.value))}
          />
          <div className="setting-value">{alpha.toFixed(2)}</div>
        </div>
      </div>
      
      <div className="about">
        <h2><span className="material-icons"></span> About</h2>
        <p>This app uses advanced NLP models to analyze text for sentiment and sarcasm. It combines rule-based heuristics with transformer-based models for accurate results.</p>
      </div>
      
      {/* NEW: Theme Switcher Section */}
      <div className="about">
        <h2><span className="material-icons"></span> Theme</h2>
        <div className="btn-group">
          <button 
            className={`btn ${theme === 'vibrant' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => handleThemeChange('vibrant')}
          >
            Vibrant
          </button>
          <button 
            className={`btn ${theme === 'midnight-green' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => handleThemeChange('midnight-green')}
          >
            Midnight Green
          </button>
          <button 
            className={`btn ${theme === 'professional-charcoal' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => handleThemeChange('professional-charcoal')}
          >
            Professional Charcoal
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;