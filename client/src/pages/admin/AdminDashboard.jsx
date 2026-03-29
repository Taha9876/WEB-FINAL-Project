import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import Header from '../../components/Header';
import StatCard from '../../components/StatCard';
import { Users, UserCheck, Shield, Activity, TrendingUp, Trash2, UserPlus, X, Stethoscope, MessageCircle, Calendar } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({ email: '', password: '', name: '', role: 'user', specialty: '' });
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  // Counts
  const [appointmentCount, setAppointmentCount] = useState(0);
  const [messageCount, setMessageCount] = useState(0);

  useEffect(() => {
    fetchAllData();

    const channel = supabase
      .channel('admin_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => fetchAllData())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchAllData = async () => {
    // All profiles
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    setAllUsers(profiles || []);

    // Total appointments
    const { count: apptCount } = await supabase
      .from('appointments')
      .select('*', { count: 'exact', head: true });
    setAppointmentCount(apptCount || 0);

    // Total messages
    const { count: msgCount } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true });
    setMessageCount(msgCount || 0);

    setLoading(false);
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Are you sure you want to delete this user? This will delete all their data.')) return;
    await supabase.from('profiles').delete().eq('id', id);
    fetchAllData();
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreating(true);

    try {
      // Sign up user via Supabase auth
      const { data, error } = await supabase.auth.signUp({
        email: createForm.email,
        password: createForm.password,
        options: {
          data: {
            name: createForm.name,
            role: createForm.role,
          }
        }
      });

      if (error) throw error;

      // Update specialty if doctor
      if (data.user && createForm.role === 'doctor' && createForm.specialty) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        await supabase.from('profiles').update({ specialty: createForm.specialty }).eq('id', data.user.id);
      }

      setShowCreateModal(false);
      setCreateForm({ email: '', password: '', name: '', role: 'user', specialty: '' });
      
      // Re-fetch after a short delay for the trigger to complete
      setTimeout(() => fetchAllData(), 2000);
    } catch (err) {
      setCreateError(err.message || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  // Stats
  const totals = {
    total: allUsers.length,
    users: allUsers.filter(u => u.role === 'user').length,
    doctors: allUsers.filter(u => u.role === 'doctor').length,
    admins: allUsers.filter(u => u.role === 'admin').length,
  };

  // Filter by tab
  const filteredUsers = activeTab === 'all' ? allUsers :
    allUsers.filter(u => u.role === activeTab);

  // User growth chart
  const getGrowthData = () => {
    if (allUsers.length === 0) return [];
    const months = {};
    allUsers.forEach(u => {
      const d = new Date(u.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      if (!months[key]) months[key] = { month: label, count: 0 };
      months[key].count++;
    });

    const sorted = Object.entries(months).sort(([a], [b]) => a.localeCompare(b));
    let cum = 0;
    return sorted.map(([_, v]) => {
      cum += v.count;
      return { month: v.month, users: cum };
    });
  };

  const growthData = getGrowthData();

  const getInitials = (name) => (name || 'U').split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <>
      <Header title="Admin Dashboard" subtitle="Manage the HealthTrack platform" />
      <div className="page-content">
        <div className="stats-grid">
          <StatCard icon={Users} label="Total Users" value={totals.total.toString()} color="purple" />
          <StatCard icon={UserCheck} label="Regular Users" value={totals.users.toString()} color="green" />
          <StatCard icon={Stethoscope} label="Doctors" value={totals.doctors.toString()} color="blue" />
          <StatCard icon={MessageCircle} label="Total Messages" value={messageCount.toString()} color="orange" />
        </div>

        <div className="two-col-grid">
          {/* Growth chart */}
          <div className="content-card">
            <div className="content-card-header">
              <div>
                <h3>User Growth</h3>
                <div className="subtitle">Cumulative registrations</div>
              </div>
              <TrendingUp size={20} color="var(--accent-success)" />
            </div>
            {growthData.length > 0 ? (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={growthData}>
                    <defs>
                      <linearGradient id="ugGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" />
                    <YAxis stroke="rgba(255,255,255,0.3)" />
                    <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
                    <Area type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={2.5} fill="url(#ugGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-state">
                <TrendingUp size={48} className="empty-icon" />
                <h3>No data yet</h3>
                <p>Growth chart appears as users sign up</p>
              </div>
            )}
          </div>

          {/* Role distribution */}
          <div className="content-card">
            <div className="content-card-header">
              <div>
                <h3>Platform Overview</h3>
                <div className="subtitle">Quick stats</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '8px 0' }}>
              {[
                { label: 'Users', value: totals.users, icon: Users, color: '#10b981', pct: totals.total ? Math.round((totals.users / totals.total) * 100) : 0 },
                { label: 'Doctors', value: totals.doctors, icon: Stethoscope, color: '#6366f1', pct: totals.total ? Math.round((totals.doctors / totals.total) * 100) : 0 },
                { label: 'Admins', value: totals.admins, icon: Shield, color: '#f59e0b', pct: totals.total ? Math.round((totals.admins / totals.total) * 100) : 0 },
                { label: 'Appointments', value: appointmentCount, icon: Calendar, color: '#ec4899', pct: null },
                { label: 'Messages', value: messageCount, icon: MessageCircle, color: '#06b6d4', pct: null },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: `${item.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <item.icon size={20} color={item.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.label}</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{item.value}</div>
                  </div>
                  {item.pct !== null && (
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: item.color }}>{item.pct}%</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* User management table */}
        <div className="content-card">
          <div className="content-card-header">
            <div>
              <h3>User Management</h3>
              <div className="subtitle">{filteredUsers.length} {activeTab === 'all' ? 'total' : activeTab} users</div>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowCreateModal(true)}>
              <UserPlus size={16} /> Create User
            </button>
          </div>

          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
            {['all', 'user', 'doctor', 'admin'].map(tab => (
              <button key={tab} className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab(tab)} style={{ textTransform: 'capitalize' }}>
                {tab === 'all' ? `All (${totals.total})` : `${tab}s (${totals[tab === 'user' ? 'users' : tab === 'doctor' ? 'doctors' : 'admins']})`}
              </button>
            ))}
          </div>

          {filteredUsers.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u.id}>
                    <td>
                      <span className="table-avatar" style={{
                        background: u.role === 'doctor' ? 'var(--gradient-secondary)' : u.role === 'admin' ? 'var(--gradient-warm)' : 'var(--gradient-primary)'
                      }}>
                        {getInitials(u.name)}
                      </span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{u.name || 'Unnamed'}</div>
                        {u.specialty && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.specialty}</div>}
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge-status ${u.role === 'doctor' ? 'badge-completed' : u.role === 'admin' ? 'badge-pending' : 'badge-active'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      {u.id !== user?.id && (
                        <button className="btn btn-danger btn-sm" style={{ padding: '6px 8px' }}
                          onClick={() => handleDeleteUser(u.id)}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <Users size={48} className="empty-icon" />
              <h3>No {activeTab === 'all' ? '' : activeTab} users found</h3>
            </div>
          )}
        </div>

        {/* Create user modal */}
        {showCreateModal && (
          <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Create New User</h2>
                <button className="modal-close" onClick={() => setShowCreateModal(false)}><X size={18} /></button>
              </div>

              {createError && <div className="auth-error" style={{ margin: '0 0 12px' }}>{createError}</div>}

              <form className="modal-form" onSubmit={handleCreateUser}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input type="text" className="form-input" placeholder="John Doe"
                    value={createForm.name} onChange={e => setCreateForm({...createForm, name: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" className="form-input" placeholder="user@example.com"
                    value={createForm.email} onChange={e => setCreateForm({...createForm, email: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input type="password" className="form-input" placeholder="Min 6 characters"
                    value={createForm.password} onChange={e => setCreateForm({...createForm, password: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select className="form-select" value={createForm.role} onChange={e => setCreateForm({...createForm, role: e.target.value})}>
                    <option value="user">User</option>
                    <option value="doctor">Doctor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                {createForm.role === 'doctor' && (
                  <div className="form-group">
                    <label>Specialty</label>
                    <input type="text" className="form-input" placeholder="e.g. Nutrition & Dietetics"
                      value={createForm.specialty} onChange={e => setCreateForm({...createForm, specialty: e.target.value})} />
                  </div>
                )}
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)} style={{ flex: 1 }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={creating}>
                    {creating ? 'Creating...' : 'Create User'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
