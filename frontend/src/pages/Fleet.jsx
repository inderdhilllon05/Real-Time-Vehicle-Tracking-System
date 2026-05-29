import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';

const Fleet = ({ vehicles }) => {
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [plate, setPlate] = useState('');
  const [driverName, setDriverName] = useState('');
  const [startLocation, setStartLocation] = useState('');
  const [endLocation, setEndLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const { searchQuery } = useOutletContext() || { searchQuery: '' };

  const filteredVehicles = vehicles.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.plate.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem('token');

    try {
      const res = await fetch('http://localhost:8000/api/vehicles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: name,
          plate_number: plate,
          driver_name: driverName,
          start_location: startLocation,
          end_location: endLocation
        })
      });

      if (res.ok) {
        setShowModal(false);
        setName('');
        setPlate('');
        setDriverName('');
        setStartLocation('');
        setEndLocation('');
        // The App.jsx polling will pick it up automatically in 3 seconds!
      } else {
        const err = await res.json();
        alert(err.message || 'Error adding vehicle');
      }
    } catch (err) {
      console.error(err);
      alert('Network error');
    }
    setLoading(false);
  };

  const handleDeleteVehicle = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;
    
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:8000/api/vehicles/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) {
        alert('Failed to delete vehicle');
      }
      // App.jsx will automatically refresh the list within 3 seconds
    } catch (err) {
      console.error(err);
      alert('Network error while deleting');
    }
  };

  return (
    <div className="dashboard">
       <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
         <div>
           <h1>Fleet Inventory</h1>
           <p>Comprehensive list of all registered vehicles and their current diagnostics.</p>
         </div>
         <button onClick={() => setShowModal(true)} style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>+ Add Vehicle</button>
       </div>
       
       <div className="card" style={{ height: 'calc(100vh - 220px)' }}>
          <div className="card-body no-pad">
             <div className="table-responsive">
                <table className="vehicle-table">
                   <thead>
                     <tr>
                       <th>Vehicle ID / Name</th>
                       <th>Plate Number</th>
                       <th>Latest Latitude</th>
                       <th>Latest Longitude</th>
                       <th>Current Speed</th>
                       <th>Status</th>
                       <th>Actions</th>
                     </tr>
                   </thead>
                   <tbody>
                     {filteredVehicles.map(v => (
                       <tr key={v.id}>
                         <td><strong style={{color: '#1e293b'}}>{v.name}</strong></td>
                         <td>{v.plate}</td>
                         <td className="mono">{v.lat ? v.lat.toFixed(5) : 'N/A'}</td>
                         <td className="mono">{v.lng ? v.lng.toFixed(5) : 'N/A'}</td>
                         <td className="mono">{v.speed ? Number(v.speed).toFixed(2) : 0} km/h</td>
                         <td>
                           <span className="badge" style={{ background: v.status === 'active' ? '#dcfce7' : '#f1f5f9', color: v.status === 'active' ? '#166534' : '#475569'}}>
                             {v.status === 'active' ? 'In Transit' : 'Parked/Idle'}
                           </span>
                         </td>
                         <td>
                           <button onClick={() => handleDeleteVehicle(v.id)} style={{ padding: '6px 12px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Delete</button>
                         </td>
                       </tr>
                     ))}
                     {filteredVehicles.length === 0 && (
                        <tr><td colSpan="7" style={{textAlign:'center', padding:'30px'}}>No vehicles found. Add one to start tracking!</td></tr>
                     )}
                   </tbody>
                </table>
             </div>
          </div>
       </div>

       {showModal && (
         <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
           <div style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '400px' }}>
             <h2 style={{marginTop: 0}}>Add New Vehicle</h2>
             <form onSubmit={handleAddVehicle} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
               <div>
                 <label style={{ display: 'block', marginBottom: '5px' }}>Vehicle Name</label>
                 <input type="text" value={name} onChange={e => setName(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} placeholder="e.g. Delivery Truck 1" />
               </div>
               <div>
                 <label style={{ display: 'block', marginBottom: '5px' }}>Plate Number</label>
                 <input type="text" value={plate} onChange={e => setPlate(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} placeholder="e.g. XYZ-1234" />
               </div>
               <div>
                 <label style={{ display: 'block', marginBottom: '5px' }}>Assign Driver Name</label>
                 <input type="text" value={driverName} onChange={e => setDriverName(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} placeholder="e.g. John Doe" />
               </div>
               
               <div style={{ display: 'flex', gap: '10px' }}>
                 <div style={{ flex: 1 }}>
                   <label style={{ display: 'block', marginBottom: '5px' }}>Start Location (City)</label>
                   <input type="text" value={startLocation} onChange={e => setStartLocation(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} placeholder="e.g. Los Angeles" />
                 </div>
                 <div style={{ flex: 1 }}>
                   <label style={{ display: 'block', marginBottom: '5px' }}>Destination (City)</label>
                   <input type="text" value={endLocation} onChange={e => setEndLocation(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} placeholder="e.g. San Francisco" />
                 </div>
               </div>

               <p style={{fontSize: '0.8rem', color: '#64748b', margin: 0}}>The system will automatically geocode these locations and calculate the estimated duration.</p>

               <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                 <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
                 <button type="submit" disabled={loading} style={{ flex: 1, padding: '10px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                   {loading ? 'Processing...' : 'Add & Dispatch Vehicle'}
                 </button>
               </div>
             </form>
           </div>
         </div>
       )}
    </div>
  );
};

export default Fleet;
