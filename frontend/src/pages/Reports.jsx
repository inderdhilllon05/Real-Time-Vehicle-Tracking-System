import React, { useState, useEffect } from 'react';

export default function Reports() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('http://localhost:8000/api/reports', { headers: { 'Authorization': `Bearer ${token}` }});
        if (res.ok) setData(await res.json());
      } catch (e) {}
    };
    fetchData();
  }, []);

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>System Reports</h1>
        <p>Generated analytics and reports</p>
      </div>
      <div className="card list-panel" style={{marginTop: '20px'}}>
         <table className="vehicle-table">
            <thead>
              <tr><th style={{padding: '12px'}}>ID</th><th>Report Name</th><th>Date</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data.map(d => (
                <tr key={d.id}>
                  <td style={{padding: '12px'}}>{d.id}</td><td><strong>{d.name}</strong></td><td>{d.date}</td>
                  <td><span style={{padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', background: '#e0e7ff', color: '#3730a3'}}>{d.status}</span></td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan="4" style={{textAlign:'center', padding:'30px'}}>No records found.</td></tr>}
            </tbody>
         </table>
      </div>
    </div>
  );
}
