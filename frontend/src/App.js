import React, { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DataView from './components/DataView';
import SentimentAnalysis from './components/SentimentAnalysis';
import SarcasmDetection from './components/SarcasmDetection';
import SampleAnalysis from './components/SampleAnalysis';
import Footer from './components/Footer';

function App() {
  const [activeView, setActiveView] = useState('data');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sampleSize, setSampleSize] = useState(100);
  const [alpha, setAlpha] = useState(0.75);
  const [theme, setTheme] = useState('professional-charcoal'); // State for the new theme

  // Function to handle theme changes from the Sidebar
  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
  };

  useEffect(() => {
    // Load initial data when the component mounts
    setLoading(true);
    fetch('/api/data')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading data:', err);
        setLoading(false);
      });
  }, []); // Empty dependency array means this runs only once

  // This function renders the correct component based on the active view
  const renderActiveView = () => {
    switch(activeView) {
      case 'data':
        return <DataView data={data} loading={loading} />;
      case 'sentiment':
        return <SentimentAnalysis />;
      case 'sarcasm':
        return <SarcasmDetection alpha={alpha} />;
      case 'sample':
        return <SampleAnalysis sampleSize={sampleSize} />;
      default:
        return <DataView data={data} loading={loading} />;
    }
  };

  return (
    // The main app div gets a dynamic class name based on the theme state
    <div className={`app theme-${theme}`}>
      <Header />
      <div className="main-container">
        <Sidebar 
          activeView={activeView}
          setActiveView={setActiveView}
          sampleSize={sampleSize}
          setSampleSize={setSampleSize}
          alpha={alpha}
          setAlpha={setAlpha}
          theme={theme} // Pass the current theme to the Sidebar
          handleThemeChange={handleThemeChange} // Pass the theme handler to the Sidebar
        />
        <div className="content">
          {renderActiveView()}
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default App;