import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import Header from '../../components/Header';
import { UtensilsCrossed, Dumbbell, Heart, ClipboardList, Calendar } from 'lucide-react';

export default function Recommendations() {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('recommendations');

  useEffect(() => {
    if (!user) return;
    fetchData();

    const ch = supabase.channel('patient_recs_rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'recommendations', filter: `user_id=eq.${user.id}` }, () => fetchData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments', filter: `user_id=eq.${user.id}` }, () => fetchData())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user]);

  const fetchData = async () => {
    // Fetch recommendations with fallback
    let recsData = [];
    try {
      const { data, error } = await supabase
        .from('recommendations')
        .select('*, doctor:profiles!recommendations_doctor_id_fkey(name, specialty)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) {
        // Fallback without join
        const { data: d2 } = await supabase
          .from('recommendations')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        recsData = d2 || [];
      } else {
        recsData = data || [];
      }
    } catch (e) { console.error('Recs fetch error:', e); }

    // Fetch appointments with fallback
    let apptsData = [];
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*, doctor:profiles!appointments_doctor_id_fkey(name, specialty)')
        .eq('user_id', user.id)
        .order('appointment_date', { ascending: false });
      if (error) {
        const { data: d2 } = await supabase
          .from('appointments')
          .select('*')
          .eq('user_id', user.id)
          .order('appointment_date', { ascending: false });
        apptsData = d2 || [];
      } else {
        apptsData = data || [];
      }
    } catch (e) { console.error('Appts fetch error:', e); }

    setRecommendations(recsData);
    setAppointments(apptsData);
    setLoading(false);
  };

  const getRecIcon = (type) => {
    switch (type) {
      case 'exercise': return <Dumbbell size={22} />;
      case 'lifestyle': return <Heart size={22} />;
      default: return <UtensilsCrossed size={22} />;
    }
  };

  const getRecColor = (type) => {
    switch (type) {
      case 'exercise': return { background: 'rgba(99,102,241,0.12)', color: 'var(--accent-primary-light)' };
      case 'lifestyle': return { background: 'rgba(236,72,153,0.12)', color: '#ec4899' };
      default: return { background: 'rgba(16,185,129,0.12)', color: 'var(--accent-success)' };
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed': return 'badge-active';
      case 'Completed': return 'badge-completed';
      case 'Cancelled': return 'badge-cancelled';
      default: return 'badge-pending';
    }
  };

  return (
    <>
      <Header title="My Health Plan" subtitle="Recommendations from your doctors & appointments" />
      <div className="page-content">
        {/* Tab Switcher */}
        <div className="appointment-filters" style={{ marginBottom: 20 }}>
          <button
            className={`filter-tab ${activeTab === 'recommendations' ? 'active' : ''}`}
            onClick={() => setActiveTab('recommendations')}
          >
            <ClipboardList size={15} /> Recommendations
            <span className="filter-count">{recommendations.length}</span>
          </button>
          <button
            className={`filter-tab ${activeTab === 'appointments' ? 'active' : ''}`}
            onClick={() => setActiveTab('appointments')}
          >
            <Calendar size={15} /> My Appointments
            <span className="filter-count">{appointments.length}</span>
          </button>
        </div>

        {loading ? (
          <div className="empty-state">
            <div className="loader"></div>
            <p>Loading...</p>
          </div>
        ) : activeTab === 'recommendations' ? (
          <div className="content-card">
            <div className="content-card-header">
              <div>
                <h3>Doctor Recommendations</h3>
                <div className="subtitle">Personalized health plans from your doctors</div>
              </div>
            </div>

            {recommendations.length > 0 ? (
              <div className="exercise-list">
                {recommendations.map(rec => (
                  <div key={rec.id} className="exercise-item" style={{ flexWrap: 'wrap' }}>
                    <div className="exercise-icon-box" style={getRecColor(rec.type)}>
                      {getRecIcon(rec.type)}
                    </div>
                    <div className="exercise-details">
                      <div className="exercise-name">{rec.title || rec.recommendation || 'Recommendation'}</div>
                      <div className="exercise-meta">
                        From: Dr. {rec.doctor?.name || 'Doctor'} · {rec.doctor?.specialty || 'General'} · {rec.type || 'general'}
                      </div>
                      {rec.description && (
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
                          {rec.description}
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(rec.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <ClipboardList size={48} className="empty-icon" />
                <h3>No recommendations yet</h3>
                <p>When your doctor sends you diet, exercise, or lifestyle recommendations, they'll appear here</p>
              </div>
            )}
          </div>
        ) : (
          <div className="content-card">
            <div className="content-card-header">
              <div>
                <h3>My Appointments</h3>
                <div className="subtitle">Track your booked appointments</div>
              </div>
            </div>

            {appointments.length > 0 ? (
              <div className="exercise-list">
                {appointments.map(apt => (
                  <div key={apt.id} className="exercise-item" style={{ flexWrap: 'wrap' }}>
                    <div className="exercise-icon-box" style={{ background: 'rgba(99,102,241,0.12)', color: 'var(--accent-primary-light)' }}>
                      <Calendar size={22} />
                    </div>
                    <div className="exercise-details">
                      <div className="exercise-name">Dr. {apt.doctor?.name || 'Doctor'}</div>
                      <div className="exercise-meta">
                        {apt.doctor?.specialty || 'General'} · {apt.type}
                      </div>
                      <div className="appointment-info">
                        <span className="appointment-date">
                          <Calendar size={13} /> {new Date(apt.appointment_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </span>
                        <span className="appointment-time">
                          {new Date(apt.appointment_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                        </span>
                      </div>
                      {apt.notes && (
                        <div className="appointment-notes">
                          <strong>Notes:</strong> {apt.notes}
                        </div>
                      )}
                    </div>
                    <span className={`badge-status ${getStatusBadge(apt.status)}`}>
                      {apt.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Calendar size={48} className="empty-icon" />
                <h3>No appointments</h3>
                <p>Book an appointment with a doctor from the Consultation page</p>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
