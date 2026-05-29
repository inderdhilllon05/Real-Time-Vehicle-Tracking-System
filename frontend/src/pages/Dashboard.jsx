import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useOutletContext } from 'react-router-dom';

const Dashboard = ({ vehicles }) => {
  const [stats, setStats] = useState(null);
  const { searchQuery } = useOutletContext() || { searchQuery: '' };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await fetch('http://localhost:8000/api/dashboard/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) setStats(await res.json());
      } catch (e) {
        console.error("Failed to fetch dashboard stats", e);
      }
    };
    
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredVehicles = vehicles.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.plate.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="dashboard">
       <div className="page-header">
         <h1>Live Fleet Overview</h1>
         <p>Monitor your vehicle locations, speed, and status in real-time.</p>
       </div>
       
       <div className="metrics-grid">
          <div className="card">
            <div className="card-body">
               <h3 style={{color: '#64748b', fontSize: '0.9rem', marginBottom: '10px'}}>Total Vehicles</h3>
               <div style={{fontSize: '2rem', fontWeight: 700, color: '#0f172a'}}>{vehicles.length}</div>
            </div>
          </div>
          <div className="card">
            <div className="card-body">
               <h3 style={{color: '#64748b', fontSize: '0.9rem', marginBottom: '10px'}}>Active Fleet</h3>
               <div style={{fontSize: '2rem', fontWeight: 700, color: '#10b981'}}>{vehicles.filter(v => v.status === 'active').length}</div>
            </div>
          </div>
          <div className="card">
            <div className="card-body">
               <h3 style={{color: '#64748b', fontSize: '0.9rem', marginBottom: '10px'}}>Geofence Alerts</h3>
               <div style={{fontSize: '2rem', fontWeight: 700, color: '#ef4444'}}>{stats?.alerts_count || 0}</div>
            </div>
          </div>
       </div>

       <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div className="card">
             <div className="card-body">
                <h3 style={{marginBottom: '20px'}}>Fleet Status Distribution</h3>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Active', value: vehicles.filter(v => v.status === 'active').length },
                          { name: 'Parked/Idle', value: vehicles.filter(v => v.status === 'idle').length },
                          { name: 'Reached', value: vehicles.filter(v => v.status === 'reached').length }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell key="cell-0" fill="#10b981" />
                        <Cell key="cell-1" fill="#94a3b8" />
                        <Cell key="cell-2" fill="#3b82f6" />
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
             </div>
          </div>
          <div className="card list-panel">
            <div className="card-header">Quick Location Feed</div>
            <div className="card-body no-pad">
               <div className="table-responsive" style={{maxHeight:'300px'}}>
                  <table className="vehicle-table">
                     <thead>
                       <tr>
                         <th>Vehicle ID</th>
                         <th>Coordinates</th>
                       </tr>
                     </thead>
                     <tbody>
                       {filteredVehicles.map(v => (
                         <tr key={v.id}>
                           <td><strong style={{color: '#1e293b'}}>{v.name}</strong></td>
                           <td className="mono">{v.lat ? v.lat.toFixed(4) : '-'}, {v.lng ? v.lng.toFixed(4) : '-'}</td>
                         </tr>
                       ))}
                       {filteredVehicles.length === 0 && (
                          <tr><td colSpan="2" style={{textAlign:'center', padding:'30px'}}>Loading telemetry...</td></tr>
                       )}
                     </tbody>
                  </table>
               </div>
            </div>
          </div>
       </div>
    </div>
  );
};

export default Dashboard;
