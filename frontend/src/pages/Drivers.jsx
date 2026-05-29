import React, { useState, useEffect } from 'react';

export default function Drivers() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('http://localhost:8000/api/drivers', { headers: { 'Authorization': `Bearer ${token}` }});
        if (res.ok) setData(await res.json());
      } catch (e) {}
    };
    fetchData();
  }, []);

  const handleDeleteDriver = async (id) => {
    if (!window.confirm('Are you sure you want to remove this driver?')) return;
    
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:8000/api/drivers/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        setData(data.filter(d => d.id !== id));
      } else {
        alert('Failed to remove driver');
      }
    } catch (err) {
      console.error(err);
      alert('Network error while deleting');
    }
  };

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Drivers Management</h1>
        <p>Driver assignment and details</p>
      </div>
      <div className="card list-panel" style={{marginTop: '20px'}}>
         <table className="vehicle-table">
            <thead>
              <tr>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>ID</th>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>Name</th>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>License</th>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>Vehicle Assigned</th>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>Status</th>
                 <th style={{padding: '12px', textAlign: 'left', borderBottom: '1px solid #e2e8f0', color: '#64748b'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map(d => (
                <tr key={d.id}>
                  <td style={{padding: '12px'}}>{d.id}</td><td>{d.name}</td><td className="mono">{d.license}</td>
                  <td><strong>{d.vehicle_id}</strong></td>
                  <td><span style={{padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', background: d.status === 'active' ? '#dcfce7' : '#f1f5f9', color: d.status === 'active' ? '#166534' : '#475569'}}>{d.status}</span></td>
                  <td style={{padding: '12px'}}>
                    <button onClick={() => handleDeleteDriver(d.id)} style={{ padding: '6px 12px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Delete</button>
                  </td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan="6" style={{textAlign:'center', padding:'30px'}}>No records found.</td></tr>}
            </tbody>
         </table>
      </div>
    </div>
  );
}
