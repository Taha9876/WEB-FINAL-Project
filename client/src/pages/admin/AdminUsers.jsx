import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import Header from '../../components/Header';
import StatCard from '../../components/StatCard';
import { Users, Trash2, UserPlus, X, Stethoscope, Search } from 'lucide-react';

export default function AdminUsers() {
  const { user } = useAuth();
  const [allUsers, setAllUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({ email: '', password: '', name: '', role: 'user', specialty: '' });
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchUsers();
    const ch = supabase.channel('admin_users_rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => fetchUsers())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const fetchUsers = async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setAllUsers(data || []);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user and all their data?')) return;
    await supabase.from('profiles').delete().eq('id', id);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreating(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: createForm.email, password: createForm.password,
        options: { data: { name: createForm.name, role: createForm.role } }
      });
      if (error) throw error;
      if (data?.user && createForm.role === 'doctor' && createForm.specialty) {
        await new Promise(r => setTimeout(r, 1500));
        await supabase.from('profiles').update({ specialty: createForm.specialty }).eq('id', data.user.id);
      }
      setShowCreateModal(false);
      setCreateForm({ email: '', password: '', name: '', role: 'user', specialty: '' });
      setTimeout(() => fetchUsers(), 2000);
    } catch (err) { setCreateError(err.message); }
    finally { setCreating(false); }
  };

  const totals = {
    total: allUsers.length,
    users: allUsers.filter(u => u.role === 'user').length,
    doctors: allUsers.filter(u => u.role === 'doctor').length,
    admins: allUsers.filter(u => u.role === 'admin').length,
  };

  const filtered = allUsers
    .filter(u => activeTab === 'all' || u.role === activeTab)
    .filter(u => !search || (u.name || '').toLowerCase().includes(search.toLowerCase()) || (u.email || '').toLowerCase().includes(search.toLowerCase()));

  const getInitials = (n) => (n || 'U').split(' ').map(w => w[0]).join('').toUpperCase();

  return (
    <>
      <Header title="User Management" subtitle="Create, manage, and monitor all users" />
      <div className="page-content">
        <div className="stats-grid">
          <StatCard icon={Users} label="Total Users" value={totals.total.toString()} color="purple" />
          <StatCard icon={Users} label="Regular" value={totals.users.toString()} color="green" />
          <StatCard icon={Stethoscope} label="Doctors" value={totals.doctors.toString()} color="blue" />
          <StatCard icon={Users} label="Admins" value={totals.admins.toString()} color="orange" />
        </div>

        <div className="content-card">
          <div className="content-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
              <div style={{ position: 'relative', flex: 1, maxWidth: 280 }}>
                <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="text" className="form-input" placeholder="Search users..." value={search}
                  onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36, width: '100%' }} />
              </div>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowCreateModal(true)}>
              <UserPlus size={16} /> Create User
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
            {['all', 'user', 'doctor', 'admin'].map(tab => (
              <button key={tab} className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab(tab)} style={{ textTransform: 'capitalize' }}>
                {tab === 'all' ? `All (${totals.total})` : `${tab}s (${totals[tab === 'user' ? 'users' : tab === 'doctor' ? 'doctors' : 'admins']})`}
              </button>
            ))}
          </div>

          {filtered.length > 0 ? (
            <table className="data-table">
              <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id}>
                    <td>
                      <span className="table-avatar" style={{ background: u.role === 'doctor' ? 'var(--gradient-secondary)' : u.role === 'admin' ? 'var(--gradient-warm)' : 'var(--gradient-primary)' }}>
                        {getInitials(u.name)}
                      </span>
                      {u.name || 'Unnamed'}
                    </td>
                    <td>{u.email}</td>
                    <td><span className={`badge-status ${u.role === 'doctor' ? 'badge-completed' : u.role === 'admin' ? 'badge-pending' : 'badge-active'}`}>{u.role}</span></td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>{u.id !== user?.id && <button className="btn btn-danger btn-sm" style={{ padding: '6px 8px' }} onClick={() => handleDelete(u.id)}><Trash2 size={14} /></button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state"><Users size={48} className="empty-icon" /><h3>No users found</h3></div>
          )}
        </div>

        {showCreateModal && (
          <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header"><h2>Create New User</h2><button className="modal-close" onClick={() => setShowCreateModal(false)}><X size={18} /></button></div>
              {createError && <div className="auth-error" style={{ margin: '0 0 12px' }}>{createError}</div>}
              <form className="modal-form" onSubmit={handleCreate}>
                <div className="form-group"><label>Full Name</label><input type="text" className="form-input" value={createForm.name} onChange={e => setCreateForm({...createForm, name: e.target.value})} required /></div>
                <div className="form-group"><label>Email</label><input type="email" className="form-input" value={createForm.email} onChange={e => setCreateForm({...createForm, email: e.target.value})} required /></div>
                <div className="form-group"><label>Password</label><input type="password" className="form-input" value={createForm.password} onChange={e => setCreateForm({...createForm, password: e.target.value})} required /></div>
                <div className="form-group"><label>Role</label>
                  <select className="form-select" value={createForm.role} onChange={e => setCreateForm({...createForm, role: e.target.value})}>
                    <option value="user">User</option><option value="doctor">Doctor</option><option value="admin">Admin</option>
                  </select>
                </div>
                {createForm.role === 'doctor' && <div className="form-group"><label>Specialty</label><input type="text" className="form-input" value={createForm.specialty} onChange={e => setCreateForm({...createForm, specialty: e.target.value})} /></div>}
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)} style={{ flex: 1 }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={creating}>{creating ? 'Creating...' : 'Create'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
