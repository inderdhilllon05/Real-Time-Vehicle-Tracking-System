import React, { useState, useEffect } from 'react';

export default function Trips() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('http://localhost:8000/api/trips', { headers: { 'Authorization': `Bearer ${token}` }});
        if (res.ok) setData(await res.json());
      } catch (e) {}
    };
    fetchData();
  }, []);

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Trip History</h1>
        <p>Historical route playback</p>
      </div>
      <div className="card list-panel" style={{marginTop: '20px'}}>
         <table className="vehicle-table">
            <thead>
              <tr>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>ID</th>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>Vehicle</th>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>Start</th>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>Destination</th>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>ETA / Duration</th>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.map(d => (
                <tr key={d.id}>
                  <td style={{padding: '12px'}}>{d.id}</td><td><strong>{d.vehicle}</strong></td><td>{d.start}</td><td>{d.end}</td>
                  <td>{d.duration}</td>
                  <td><span style={{padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', background: d.status === 'active' ? '#dcfce7' : (d.status === 'reached' ? '#bfdbfe' : '#f1f5f9'), color: d.status === 'active' ? '#166534' : (d.status === 'reached' ? '#1e3a8a' : '#475569')}}>{d.status === 'active' ? 'En Route' : (d.status === 'reached' ? 'Reached' : 'Parked')}</span></td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan="6" style={{textAlign:'center', padding:'30px'}}>No records found.</td></tr>}
            </tbody>
         </table>
      </div>
    </div>
  );
}
