import React, { useState, useEffect } from 'react';

export default function Alerts() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('http://localhost:8000/api/alerts', { headers: { 'Authorization': `Bearer ${token}` }});
        if (res.ok) setData(await res.json());
      } catch (e) {}
    };
    fetchData();
  }, []);

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Geofence Alerts</h1>
        <p>Alert rules and logs</p>
      </div>
      <div className="card list-panel" style={{marginTop: '20px'}}>
         <table className="vehicle-table">
            <thead>
              <tr><th style={{padding: '12px'}}>ID</th><th>Type</th><th>Vehicle</th><th>Time</th></tr>
            </thead>
            <tbody>
              {data.map(d => (
                <tr key={d.id}>
                  <td style={{padding: '12px'}}>{d.id}</td>
                  <td><span style={{padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', background: '#fee2e2', color: '#991b1b'}}>{d.type}</span></td>
                  <td>{d.vehicle}</td>
                  <td>{d.time}</td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan="4" style={{textAlign:'center', padding:'30px'}}>Loading...</td></tr>}
            </tbody>
         </table>
      </div>
    </div>
  );
}
