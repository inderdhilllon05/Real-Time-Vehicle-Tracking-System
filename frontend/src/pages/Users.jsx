import React, { useState, useEffect } from 'react';

export default function Users() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('http://localhost:8000/api/users', { headers: { 'Authorization': `Bearer ${token}` }});
        if (res.ok) setData(await res.json());
      } catch (e) {}
    };
    fetchData();
  }, []);

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Users & Roles</h1>
        <p>System access management</p>
      </div>
      <div className="card list-panel" style={{marginTop: '20px'}}>
         <table className="vehicle-table">
            <thead>
              <tr><th style={{padding: '12px'}}>ID</th><th>Name</th><th>Email</th><th>Role</th></tr>
            </thead>
            <tbody>
              {data.map(d => (
                <tr key={d.id}>
                  <td style={{padding: '12px'}}>{d.id}</td><td><strong>{d.name}</strong></td><td>{d.email}</td>
                  <td><span style={{padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', textTransform: 'capitalize', background: d.role === 'admin' ? '#fef08a' : '#e2e8f0', color: d.role === 'admin' ? '#854d0e' : '#475569'}}>{d.role}</span></td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan="4" style={{textAlign:'center', padding:'30px'}}>Loading...</td></tr>}
            </tbody>
         </table>
      </div>
    </div>
  );
}
