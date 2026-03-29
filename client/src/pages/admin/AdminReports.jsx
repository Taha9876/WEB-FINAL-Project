import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import Header from '../../components/Header';
import StatCard from '../../components/StatCard';
import { BarChart3, Users, Calendar, MessageCircle, Scale, Dumbbell } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

export default function AdminReports() {
  const [data, setData] = useState({ users: 0, doctors: 0, exercises: 0, weights: 0, appointments: 0, messages: 0, roleData: [], activityData: [] });

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    const [profiles, exercises, weights, appointments, messages] = await Promise.all([
      supabase.from('profiles').select('role', { count: 'exact' }),
      supabase.from('exercises').select('*', { count: 'exact', head: true }),
      supabase.from('weight_logs').select('*', { count: 'exact', head: true }),
      supabase.from('appointments').select('*', { count: 'exact', head: true }),
      supabase.from('messages').select('*', { count: 'exact', head: true }),
    ]);

    const pData = profiles.data || [];
    const users = pData.filter(p => p.role === 'user').length;
    const doctors = pData.filter(p => p.role === 'doctor').length;
    const admins = pData.filter(p => p.role === 'admin').length;

    setData({
      users, doctors,
      exercises: exercises.count || 0,
      weights: weights.count || 0,
      appointments: appointments.count || 0,
      messages: messages.count || 0,
      roleData: [
        { name: 'Users', value: users },
        { name: 'Doctors', value: doctors },
        { name: 'Admins', value: admins },
      ],
      activityData: [
        { name: 'Exercises', count: exercises.count || 0 },
        { name: 'Weight Logs', count: weights.count || 0 },
        { name: 'Appointments', count: appointments.count || 0 },
        { name: 'Messages', count: messages.count || 0 },
      ],
    });
  };

  return (
    <>
      <Header title="Reports & Analytics" subtitle="Platform-wide statistics and insights" />
      <div className="page-content">
        <div className="stats-grid">
          <StatCard icon={Users} label="Total Users" value={(data.users + data.doctors).toString()} color="purple" />
          <StatCard icon={Dumbbell} label="Exercises Logged" value={data.exercises.toString()} color="green" />
          <StatCard icon={Calendar} label="Appointments" value={data.appointments.toString()} color="blue" />
          <StatCard icon={MessageCircle} label="Messages" value={data.messages.toString()} color="orange" />
        </div>

        <div className="two-col-grid">
          <div className="content-card">
            <div className="content-card-header"><h3>User Roles Distribution</h3></div>
            {data.roleData.some(r => r.value > 0) ? (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.roleData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value" stroke="none">
                      {data.roleData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-state"><BarChart3 size={48} className="empty-icon" /><h3>No data yet</h3></div>
            )}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 8 }}>
              {data.roleData.map((r, i) => (
                <div key={i} style={{ textAlign: 'center' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i], margin: '0 auto 6px' }} />
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{r.name}</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700 }}>{r.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="content-card">
            <div className="content-card-header"><h3>Platform Activity</h3></div>
            {data.activityData.some(a => a.count > 0) ? (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.activityData} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" />
                    <YAxis stroke="rgba(255,255,255,0.3)" />
                    <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
                    <Bar dataKey="count" fill="#6366f1" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-state"><BarChart3 size={48} className="empty-icon" /><h3>No activity data</h3></div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
