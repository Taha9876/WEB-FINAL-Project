import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import Header from '../../components/Header';
import { UtensilsCrossed, Plus, X, Users, Send } from 'lucide-react';

export default function DoctorRecommendations() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [recs, setRecs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ user_id: '', title: '', description: '', type: 'diet' });

  useEffect(() => {
    if (!user) return;
    fetchData();

    const ch = supabase.channel('recs_rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'recommendations', filter: `doctor_id=eq.${user.id}` }, () => fetchData())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user]);

  const fetchData = async () => {
    // Recommendations by this doctor
    const { data: r } = await supabase
      .from('recommendations')
      .select('*, patient:profiles!recommendations_user_id_fkey(name, email)')
      .eq('doctor_id', user.id)
      .order('created_at', { ascending: false });
    setRecs(r || []);

    // Get patients (messaged or booked)
    const seen = new Set();
    const pts = [];
    const { data: msgs } = await supabase.from('messages').select('sender_id, sender:profiles!messages_sender_id_fkey(id, name)').eq('receiver_id', user.id);
    (msgs || []).forEach(m => { if (m.sender && !seen.has(m.sender_id)) { seen.add(m.sender_id); pts.push(m.sender); } });
    setPatients(pts);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    await supabase.from('recommendations').insert({
      doctor_id: user.id,
      user_id: form.user_id,
      title: form.title,
      description: form.description,
      type: form.type,
    });
    setShowModal(false);
    setForm({ user_id: '', title: '', description: '', type: 'diet' });
  };

  return (
    <>
      <Header title="Recommendations" subtitle="Send diet and exercise plans to patients" />
      <div className="page-content">
        <div className="content-card">
          <div className="content-card-header">
            <h3>Your Recommendations</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
              <Plus size={16} /> New Recommendation
            </button>
          </div>

          {recs.length > 0 ? (
            <div className="exercise-list">
              {recs.map(r => (
                <div key={r.id} className="exercise-item">
                  <div className="exercise-icon-box" style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--accent-success)' }}>
                    <UtensilsCrossed size={22} />
                  </div>
                  <div className="exercise-details">
                    <div className="exercise-name">{r.title}</div>
                    <div className="exercise-meta">For: {r.patient?.name || 'Patient'} · {r.type}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>{r.description}</div>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {new Date(r.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <UtensilsCrossed size={48} className="empty-icon" />
              <h3>No recommendations yet</h3>
              <p>Send personalized diet or exercise plans to your patients</p>
            </div>
          )}
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header"><h2>New Recommendation</h2><button className="modal-close" onClick={() => setShowModal(false)}><X size={18} /></button></div>
              <form className="modal-form" onSubmit={handleAdd}>
                <div className="form-group">
                  <label>Patient</label>
                  <select className="form-select" value={form.user_id} onChange={e => setForm({...form, user_id: e.target.value})} required>
                    <option value="">Select patient</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select className="form-select" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                    <option value="diet">Diet Plan</option><option value="exercise">Exercise Plan</option><option value="lifestyle">Lifestyle</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Title</label>
                  <input type="text" className="form-input" placeholder="e.g. Weekly Meal Plan" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea className="form-input" placeholder="Detailed recommendation..." rows={4}
                    value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ resize: 'vertical' }} required />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Send Recommendation</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
