import React, { useState } from 'react';

const SarcasmDetection = ({ alpha }) => {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const handleDetect = () => {
    if (!text.trim()) {
      alert('Please enter some text to analyze.');
      return;
    }
    
    setLoading(true);
    
    fetch('/api/sarcasm', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text, alpha }),
    })
    .then(res => res.json())
    .then(data => {
      setResult(data);
      setLoading(false);
    })
    .catch(err => {
      console.error('Error detecting sarcasm:', err);
      setLoading(false);
    });
  };
  
  return (
    <div className="card">
      <div className="card-header">
        <span className="material-icons">psychology</span>
        <h2>Sarcasm Detection</h2>
      </div>
      
      <div className="form-group">
        <label htmlFor="sarcasm-text">Enter text to check for sarcasm:</label>
        <textarea
          id="sarcasm-text"
          className="form-control"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text here..."
        />
      </div>
      
      <div className="btn-group">
        <button className="btn" onClick={handleDetect} disabled={loading}>
          {loading ? 'Analyzing...' : 'Detect Sarcasm'}
        </button>
        <button 
          className="btn btn-secondary" 
          onClick={() => setText("Oh great, another meeting that could have been an email. I'm so excited!")}
        >
          Sarcastic Example
        </button>
        <button 
          className="btn btn-secondary" 
          onClick={() => setText("I really enjoyed the concert last night. The band was amazing!")}
        >
          Not Sarcastic Example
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
              <div className={`metric-value ${result.is_sarcastic ? 'sarcasm-yes' : 'sarcasm-no'}`}>
                {result.is_sarcastic ? 'Sarcastic 😏' : 'Not Sarcastic 🙂'}
              </div>
              <div className="metric-label">Prediction</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{(result.combined * 100).toFixed(1)}%</div>
              <div className="metric-label">Sarcasm Score</div>
            </div>
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <h3>Sarcasm Probability</h3>
            <div className="progress-container">
              <div 
                className="progress-bar" 
                style={{ 
                  width: `${result.combined * 100}%`,
                  backgroundColor: result.is_sarcastic ? '#9C27B0' : '#00BCD4'
                }}
              ></div>
            </div>
          </div>
          
          <div className="metrics-container" style={{ marginTop: '20px' }}>
            <div className="metric-card">
              <div className="metric-value">{(result.model_p * 100).toFixed(1)}%</div>
              <div className="metric-label">AI Model Score</div>
              <div className="progress-container">
                <div 
                  className="progress-bar" 
                  style={{ width: `${result.model_p * 100}%` }}
                ></div>
              </div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{(result.rule_p * 100).toFixed(1)}%</div>
              <div className="metric-label">Language Clue Score</div>
              <div className="progress-container">
                <div 
                  className="progress-bar" 
                  style={{ width: `${result.rule_p * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <h3>Original Text</h3>
            <div className="result-card">
              <p>{text}</p>
            </div>
          </div>
          
          <div className="metrics-container" style={{ marginTop: '20px' }}>
            <div className="metric-card">
              <div className="metric-value">{result.emojis.length}</div>
              <div className="metric-label">Emojis Found</div>
              {result.emojis.length > 0 && (
                <div style={{ fontSize: '1.5rem', marginTop: '5px' }}>
                  {result.emojis.join(' ')}
                </div>
              )}
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{result.uppercase_ratio.toFixed(2)}</div>
              <div className="metric-label">Uppercase Ratio</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{result.elongated_ratio.toFixed(2)}</div>
              <div className="metric-label">Elongated Words</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{result.sarcasm_patterns ? 'Yes' : 'No'}</div>
              <div className="metric-label">Sarcasm Patterns</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SarcasmDetection;