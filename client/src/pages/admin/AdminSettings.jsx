import { useState } from 'react';
import Header from '../../components/Header';
import { Settings, Shield, Database, Bell } from 'lucide-react';

export default function AdminSettings() {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <Header title="Platform Settings" subtitle="Configure HealthTrack settings" />
      <div className="page-content">
        {saved && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 18px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 'var(--radius-md)', marginBottom: 20, color: 'var(--accent-success)', fontWeight: 600, animation: 'fadeIn 0.3s ease' }}>
            ✅ Settings saved
          </div>
        )}

        <div className="two-col-grid">
          <div className="content-card">
            <div className="content-card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Shield size={20} color="var(--accent-primary-light)" />
                <h3>Security</h3>
              </div>
            </div>
            <div className="modal-form">
              <div className="form-group">
                <label>Default User Role</label>
                <select className="form-select" defaultValue="user">
                  <option value="user">User</option>
                  <option value="doctor">Doctor</option>
                </select>
              </div>
              <div className="form-group">
                <label>Minimum Password Length</label>
                <input type="number" className="form-input" defaultValue="6" min="6" />
              </div>
            </div>
          </div>

          <div className="content-card">
            <div className="content-card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Database size={20} color="var(--accent-secondary)" />
                <h3>Database</h3>
              </div>
            </div>
            <div className="modal-form">
              <div className="form-group">
                <label>Supabase Project</label>
                <input type="text" className="form-input" value="mnxuktqcqpcitynnbwhw" disabled style={{ opacity: 0.5 }} />
              </div>
              <div className="form-group">
                <label>Realtime Subscriptions</label>
                <select className="form-select" defaultValue="enabled">
                  <option value="enabled">Enabled</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>
            </div>
          </div>

          <div className="content-card">
            <div className="content-card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Bell size={20} color="var(--accent-warning)" />
                <h3>Notifications</h3>
              </div>
            </div>
            <div className="modal-form">
              <div className="form-group">
                <label>Welcome Email on Signup</label>
                <select className="form-select" defaultValue="enabled">
                  <option value="enabled">Enabled</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>
            </div>
          </div>

          <div className="content-card">
            <div className="content-card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Settings size={20} color="var(--accent-pink)" />
                <h3>General</h3>
              </div>
            </div>
            <div className="modal-form">
              <div className="form-group">
                <label>App Name</label>
                <input type="text" className="form-input" defaultValue="HealthTrack" />
              </div>
              <div className="form-group">
                <label>Default Calorie Goal</label>
                <input type="number" className="form-input" defaultValue="2000" />
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary btn-lg" onClick={handleSave}>Save All Settings</button>
        </div>
      </div>
    </>
  );
}
