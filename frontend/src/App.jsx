import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import LiveTracking from './pages/LiveTracking';
import Fleet from './pages/Fleet';
import Settings from './pages/Settings';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';

// New Stubs
import Drivers from './pages/Drivers';
import Trips from './pages/Trips';
import Alerts from './pages/Alerts';
import Reports from './pages/Reports';
import Users from './pages/Users';

import './index.css';

function App() {
  const [vehicles, setVehicles] = useState([]);
  const [history, setHistory] = useState({});

  useEffect(() => {
    const fetchFleet = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const res = await fetch('http://localhost:8000/api/fleet/live', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });
        
        if (res.ok) {
          const data = await res.json();
          setVehicles(data);

          // Update history for trails
          setHistory(prevHist => {
            const nextHist = { ...prevHist };
            data.forEach(v => {
              if (v.lat && v.lng) {
                if (!nextHist[v.id]) nextHist[v.id] = [];
                // Only push if location changed to avoid huge arrays
                const lastLoc = nextHist[v.id][nextHist[v.id].length - 1];
                if (!lastLoc || lastLoc[0] !== v.lat || lastLoc[1] !== v.lng) {
                   nextHist[v.id] = [...nextHist[v.id], [v.lat, v.lng]];
                }
                if (nextHist[v.id].length > 25) nextHist[v.id].shift();
              }
            });
            return nextHist;
          });
        }
      } catch (e) {
        console.error("Failed to fetch fleet data", e);
      }
    };

    fetchFleet(); // Initial fetch
    const interval = setInterval(fetchFleet, 3000); // Poll every 3 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard vehicles={vehicles} />} />
          <Route path="live" element={<LiveTracking vehicles={vehicles} history={history} />} />
          <Route path="trips" element={<Trips />} />
          <Route path="alerts" element={<Alerts />} />
          
          <Route path="fleet" element={<ProtectedRoute><Fleet vehicles={vehicles} /></ProtectedRoute>} />
          <Route path="drivers" element={<ProtectedRoute><Drivers /></ProtectedRoute>} />
          <Route path="reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
          <Route path="users" element={<ProtectedRoute><Users /></ProtectedRoute>} />
          <Route path="settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
