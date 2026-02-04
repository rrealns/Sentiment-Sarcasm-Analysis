import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const DataView = ({ data, loading }) => {
  const [activeTab, setActiveTab] = useState('sample');
  
  if (loading) {
    return <div className="spinner"></div>;
  }
  
  // Robust check: if data is null or if data has an error property
  if (!data || data.error) {
    return <div className="card"><p>Error loading data. Please check the backend terminal for details.</p></div>;
  }
  
  const sentimentData = Object.entries(data.sentiment_counts).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value
  }));
  
  const COLORS = {
    POSITIVE: '#4CAF50',
    NEGATIVE: '#F44336'
  };
  
  return (
    <div className="card">
      <div className="card-header">
        <span className="material-icons">bar_chart</span>
        <h2>Dataset Overview</h2>
      </div>
      
      <div className="tabs">
        <div 
          className={`tab ${activeTab === 'sample' ? 'active' : ''}`}
          onClick={() => setActiveTab('sample')}
        >
          Sample Data
        </div>
        <div 
          className={`tab ${activeTab === 'distribution' ? 'active' : ''}`}
          onClick={() => setActiveTab('distribution')}
        >
          Sentiment Distribution
        </div>
        <div 
          className={`tab ${activeTab === 'statistics' ? 'active' : ''}`}
          onClick={() => setActiveTab('statistics')}
        >
          Statistics
        </div>
      </div>
      
      <div className="tab-content-container">
        {activeTab === 'sample' && (
          <div className="tab-content active">
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Text</th>
                    <th>Sentiment</th>
                  </tr>
                </thead>
                <tbody>
                  {data.sample.map((item, index) => (
                    <tr key={index}>
                      <td>{item.text}</td>
                      <td className={`sentiment-${item.sentiment.toLowerCase()}`}>
                        {item.sentiment}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {activeTab === 'distribution' && (
          <div className="tab-content active">
            <div style={{ height: '400px' }}>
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
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name.toUpperCase()]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
        
        {activeTab === 'statistics' && (
          <div className="tab-content active">
            <div className="metrics-container">
              <div className="metric-card">
                <div className="metric-value">{data.total_rows.toLocaleString()}</div>
                <div className="metric-label">Total Tweets</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value">
                  {((data.sentiment_counts.positive / data.total_rows) * 100).toFixed(1)}%
                </div>
                <div className="metric-label">Positive Tweets</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value">
                  {((data.sentiment_counts.negative / data.total_rows) * 100).toFixed(1)}%
                </div>
                <div className="metric-label">Negative Tweets</div>
              </div>
            </div>
            
            <div style={{ height: '400px', marginTop: '20px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sentimentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#1E88E5" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataView;