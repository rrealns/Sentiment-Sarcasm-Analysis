import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const SampleAnalysis = ({ sampleSize }) => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const handleAnalyze = () => {
    setLoading(true);
    
    fetch('/api/sample-analysis', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sampleSize }),
    })
    .then(res => res.json())
    .then(data => {
      setResult(data);
      setLoading(false);
    })
    .catch(err => {
      console.error('Error analyzing samples:', err);
      setLoading(false);
    });
  };
  
  const getSentimentClass = (sentiment) => {
    switch(sentiment.toLowerCase()) {
      case 'positive': return 'sentiment-positive';
      case 'negative': return 'sentiment-negative';
      default: return 'sentiment-neutral';
    }
  };
  
  const COLORS = {
    positive: '#4CAF50',
    negative: '#F44336',
    neutral: '#FFC107'
  };
  
  if (!result) {
    return (
      <div className="card">
        <div className="card-header">
          <span className="material-icons">analytics</span>
          <h2>Sample Tweet Analysis</h2>
        </div>
        
        <p>Analyzing {sampleSize} random tweets from the dataset.</p>
        
        <button className="btn" onClick={handleAnalyze} disabled={loading}>
          {loading ? 'Analyzing...' : 'Analyze Samples'}
        </button>
        
        {loading && <div className="spinner"></div>}
      </div>
    );
  }
  
  const sentimentCounts = {};
  result.samples.forEach(sample => {
    sentimentCounts[sample.predicted] = (sentimentCounts[sample.predicted] || 0) + 1;
  });
  
  const sentimentData = Object.entries(sentimentCounts).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value
  }));
  
  return (
    <div className="card">
      <div className="card-header">
        <span className="material-icons">analytics</span>
          <h2>Sample Tweet Analysis</h2>
      </div>
      
      <div className="metrics-container">
        <div className="metric-card">
          <div className="metric-value">{result.sample_size}</div>
          <div className="metric-label">Sample Size</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-value">{(result.accuracy * 100).toFixed(2)}%</div>
          <div className="metric-label">Accuracy</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-value">{result.neutral_percentage.toFixed(1)}%</div>
          <div className="metric-label">Neutral Predictions</div>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <div style={{ flex: 1, height: '400px' }}>
          <h3>Prediction Distribution</h3>
          <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sentimentData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {sentimentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name.toLowerCase()]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
        </div>
        
        <div style={{ flex: 1, height: '400px' }}>
          <h3>Sample Tweets with Predictions</h3>
          <div style={{ height: '350px', overflowY: 'auto' }}>
            {result.samples.map((sample, index) => (
              <div key={index} className="result-card" style={{ marginBottom: '10px' }}>
                <p>{sample.text}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className={getSentimentClass(sample.actual)}>
                    Actual: {sample.actual}
                  </span>
                  <span className={getSentimentClass(sample.predicted)}>
                    Predicted: {sample.predicted} ({(sample.confidence * 100).toFixed(1)}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <button 
        className="btn" 
        onClick={handleAnalyze} 
        disabled={loading}
        style={{ marginTop: '20px' }}
      >
        {loading ? 'Analyzing...' : 'Analyze New Samples'}
      </button>
      
      {loading && <div className="spinner"></div>}
    </div>
  );
};

export default SampleAnalysis;