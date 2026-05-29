import React from 'react';
import MapBox from '../components/MapBox';
import { useOutletContext } from 'react-router-dom';

const LiveTracking = ({ vehicles, history }) => {
  const { searchQuery } = useOutletContext() || { searchQuery: '' };
  
  const filteredVehicles = vehicles.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.plate.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="dashboard" style={{ height: 'calc(100vh - 70px)', padding: '24px' }}>
      <div className="page-header" style={{ marginBottom: '16px' }}>
         <h1 style={{fontSize: '1.4rem'}}>Live Tracking Canvas</h1>
      </div>
      <div className="card map-panel" style={{ height: '100%', flex: 1, overflow: 'hidden' }}>
         <div className="card-body map-body">
            <MapBox vehicles={filteredVehicles} history={history} />
         </div>
      </div>
    </div>
  );
};

export default LiveTracking;
