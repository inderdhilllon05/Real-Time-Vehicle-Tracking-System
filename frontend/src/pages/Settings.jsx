import React from 'react';
import { Save } from 'lucide-react';

const Settings = () => {
  return (
    <div className="dashboard">
       <div className="page-header">
         <h1>System Settings</h1>
         <p>Manage application preferences & configurations</p>
       </div>
       <div className="card" style={{ maxWidth: '600px' }}>
          <div className="card-header">General Configuration</div>
          <div className="card-body" style={{ padding: '24px' }}>
             <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>Company Name</label>
                <input type="text" defaultValue="Acme Logistics Inc." style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }} />
             </div>
             <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>Tracking Refresh Rate</label>
                <select style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }}>
                   <option>1 Second (Real-time)</option>
                   <option>5 Seconds</option>
                   <option>1 Minute</option>
                </select>
             </div>
             <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>Alert Email Administration</label>
                <input type="email" defaultValue="admin@acmelogistics.com" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }} />
             </div>
             <button style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
               <Save size={16} /> Save Changes
             </button>
          </div>
       </div>
    </div>
  );
};

export default Settings;
