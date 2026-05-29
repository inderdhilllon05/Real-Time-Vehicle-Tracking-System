import os

path = 'c:/Users/inderjit singh/Downloads/mvc prject/mvc prject/vehicle-tracking/frontend/src/pages/Dashboard.jsx'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

text = text.replace(
'''          <div className="card">
             <div className="card-body">
                <h3 style={{color: '#64748b', fontSize: '0.9rem', marginBottom: '10px'}}>Total Vehicles</h3>
                <div style={{fontSize: '2rem', fontWeight: 700, color: '#0f172a'}}>{vehicles.length}</div>
             </div>
          </div>''',
'''          <div className="stat-card">
             <div className="stat-label">Total Vehicles</div>
             <div className="stat-value">{vehicles.length}</div>
          </div>''')

text = text.replace(
'''          <div className="card">
             <div className="card-body">
                <h3 style={{color: '#64748b', fontSize: '0.9rem', marginBottom: '10px'}}>Active Fleet</h3>
                <div style={{fontSize: '2rem', fontWeight: 700, color: '#10b981'}}>{vehicles.filter(v => v.status === 'active').length}</div>
             </div>
          </div>''',
'''          <div className="stat-card">
             <div className="stat-label">Active Fleet</div>
             <div className="stat-value text-green">{vehicles.filter(v => v.status === 'active').length}</div>
          </div>''')

text = text.replace(
'''          <div className="card">
             <div className="card-body">
                <h3 style={{color: '#64748b', fontSize: '0.9rem', marginBottom: '10px'}}>Geofence Alerts</h3>
                <div style={{fontSize: '2rem', fontWeight: 700, color: '#ef4444'}}>{stats?.alerts_count || 0}</div>
             </div>
          </div>''',
'''          <div className="stat-card">
             <div className="stat-label">Geofence Alerts</div>
             <div className="stat-value text-orange">{stats?.alerts_count || 0}</div>
          </div>''')

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)
print("Dashboard.jsx updated")
