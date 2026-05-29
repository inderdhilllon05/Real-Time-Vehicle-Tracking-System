import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Truck, Activity, Map, Settings, Search, Bell, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [alerts, setAlerts] = useState([]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await fetch('http://localhost:8000/api/alerts', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) setAlerts(await res.json());
      } catch (e) {
        console.error("Failed to fetch alerts", e);
      }
    };
    
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="layout">
      {/* Dynamic Sidebar Nav */}
      <aside className="sidebar">
        <div className="brand">
          <Truck size={24} color="#3b82f6" /> <span>FleetManager OS</span>
        </div>
        <nav className="nav-menu">
          <NavLink to="/" className={({isActive}) => isActive ? "nav-item active" : "nav-item"} end><Activity size={20} /> Overview Dashboard</NavLink>
          <NavLink to="/live" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}><Map size={20} /> Live Tracking Map</NavLink>
          
          <NavLink to="/trips" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}><Map size={20} /> Trip History</NavLink>
          <NavLink to="/alerts" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}><Bell size={20} /> Geofence Alerts</NavLink>

          <div style={{ padding: '10px 28px', color: '#64748b', fontSize: '0.75rem', fontWeight: 700, marginTop: '10px' }}>MY FLEET</div>
          <NavLink to="/fleet" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}><Truck size={20} /> Fleet Inventory</NavLink>
          <NavLink to="/drivers" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}><User size={20} /> Drivers Management</NavLink>
          <NavLink to="/reports" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}><Activity size={20} /> System Reports</NavLink>
          <NavLink to="/users" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}><User size={20} /> Users & Roles</NavLink>
          <NavLink to="/settings" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}><Settings size={20} /> System Settings</NavLink>
        </nav>
      </aside>

      {/* Main App Background */}
      <main className="main-content">
        {/* Top Navbar Header */}
        <header className="topbar">
           <div className="search-bar">
              <Search size={18} color="#94a3b8" />
              <input 
                type="text" 
                placeholder="Search vehicles, routes, or drivers..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
           </div>
           <div className="user-area">
              <div className="live-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: '500', fontSize: '0.85rem' }}>
                <span className="dot" style={{ width: '8px', height: '8px', backgroundColor: '#10b981', borderRadius: '50%', display: 'inline-block', animation: 'pulse 1.5s infinite' }}></span> 
                Telemetry Active
              </div>
              
              <div style={{position: 'relative'}}>
                <div style={{ position: 'relative' }}>
                  <Bell size={20} className="icon-btn" onClick={() => {setShowAlerts(!showAlerts); setShowProfile(false);}} style={{cursor: 'pointer'}} />
                  {alerts.length > 0 && <span style={{ position: 'absolute', top: -5, right: -5, background: '#ef4444', color: 'white', borderRadius: '50%', width: '16px', height: '16px', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{alerts.length}</span>}
                </div>
                {showAlerts && (
                  <div style={{ position: 'absolute', right: 0, top: '35px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', width: '300px', maxHeight: '400px', overflowY: 'auto', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', zIndex: 50 }}>
                    <div style={{ padding: '12px', borderBottom: '1px solid #e2e8f0', fontWeight: '600', position: 'sticky', top: 0, background: 'white' }}>Recent Alerts</div>
                    {alerts.length === 0 ? (
                      <div style={{ padding: '12px', fontSize: '0.85rem', color: '#64748b' }}>No new critical alerts.</div>
                    ) : (
                      alerts.map(a => (
                        <div key={a.id} style={{ padding: '12px', borderBottom: '1px solid #f1f5f9', fontSize: '0.85rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <strong style={{ color: '#0f172a' }}>{a.vehicle}</strong>
                            <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{a.time}</span>
                          </div>
                          <div style={{ color: '#ef4444', fontWeight: '500', marginBottom: '2px' }}>{a.type}</div>
                          <div style={{ color: '#64748b' }}>{a.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div style={{position: 'relative'}}>
                <div className="avatar" title={user?.name} onClick={() => {setShowProfile(!showProfile); setShowAlerts(false);}} style={{cursor: 'pointer', background: '#e2e8f0', borderRadius: '50%', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <User size={18} color="#475569" />
                </div>
                {showProfile && (
                  <div style={{ position: 'absolute', right: 0, top: '40px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', width: '200px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', zIndex: 50 }}>
                    <div style={{ padding: '12px', borderBottom: '1px solid #e2e8f0' }}>
                      <div style={{ fontWeight: '600', color: '#0f172a' }}>{user?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'capitalize' }}>{user?.role}</div>
                    </div>
                    <div style={{ padding: '8px' }}>
                      <div onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', cursor: 'pointer', color: '#ef4444', borderRadius: '4px', background: 'transparent' }} onMouseOver={e => e.currentTarget.style.background = '#fee2e2'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                        <LogOut size={16} /> Logout
                      </div>
                    </div>
                  </div>
                )}
              </div>
           </div>
        </header>

        <Outlet context={{ searchQuery }} />
      </main>
    </div>
  );
};

export default DashboardLayout;
