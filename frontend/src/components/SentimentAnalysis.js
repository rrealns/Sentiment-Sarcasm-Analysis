import React, { useState } from 'react';

const SentimentAnalysis = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const handleAnalyze = () => {
    if (!text.trim()) {
      alert('Please enter some text to analyze.');
      return;
    }
    
    setLoading(true);
    
    fetch('/api/sentiment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    })
    .then(res => res.json())
    .then(data => {
      setResult(data);
      setLoading(false);
    })
    .catch(err => {
      console.error('Error analyzing sentiment:', err);
      setLoading(false);
    });
  };
  
  // Robust functions to prevent crashes if result is undefined
  const getSentimentClass = (label) => {
    if (!label) return 'sentiment-neutral'; // Return a default class if label is missing
    switch(label.toLowerCase()) {
      case 'positive': return 'sentiment-positive';
      case 'negative': return 'sentiment-negative';
      default: return 'sentiment-neutral';
    }
  };
  
  const getSentimentEmoji = (label) => {
    if (!label) return '😐'; // Return a default emoji if label is missing
    switch(label.toLowerCase()) {
      case 'positive': return '😊';
      case 'negative': return '😔';
      default: return '😐';
    }
  };
  
  return (
    <div className="card">
      <div className="card-header">
        <span className="material-icons">sentiment_satisfied</span>
        <h2>Custom Tweet Analysis</h2>
      </div>
      
      <div className="form-group">
        <label htmlFor="tweet-text">Enter your tweet or text:</label>
        <textarea
          id="tweet-text"
          className="form-control"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your tweet here..."
        />
      </div>
      
      <div className="btn-group">
        <button className="btn" onClick={handleAnalyze} disabled={loading}>
          {loading ? 'Analyzing...' : 'Analyze Sentiment'}
        </button>
        <button 
          className="btn btn-secondary" 
          onClick={() => setText("I'm so excited about the new movie! It looks absolutely amazing!")}
        >
          Positive Example
        </button>
        <button 
          className="btn btn-secondary" 
          onClick={() => setText("The service at this restaurant was terrible. I'll never go back.")}
        >
          Negative Example
        </button>
      </div>
      
      {loading && <div className="spinner"></div>}
      
      {/* Robust check: only render results if result exists and has no error property */}
      {result && !result.error && (
        <div className="result-card" style={{ marginTop: '20px' }}>
          <div className="result-header">
            <div className="result-title">Analysis Results</div>
          </div>
          
          <div className="metrics-container">
            <div className="metric-card">
              <div className={`metric-value ${getSentimentClass(result.label)}`}>
                {getSentimentEmoji(result.label)} {result.label}
              </div>
              <div className="metric-label">Sentiment</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{(result.score * 100).toFixed(1)}%</div>
              <div className="metric-label">Confidence</div>
            </div>
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <h3>Confidence Level</h3>
            <div className="progress-container">
              <div 
                className="progress-bar" 
                style={{ width: `${result.score * 100}%` }}
              ></div>
            </div>
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <h3>Original Text</h3>
            <div className="result-card">
              <p>{text}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SentimentAnalysis;