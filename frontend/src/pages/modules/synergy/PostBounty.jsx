import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSynergyAPI } from '../../../services/synergyService';

export default function PostBounty() {
    const api = useSynergyAPI();
    const navigate = useNavigate();
    const [form, setForm] = useState({ title: '', description: '', requiredSkills: '', rewardPoints: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [newId, setNewId] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title || !form.description) { setError('Title and description are required'); return; }
        if (form.rewardPoints < 0) { setError('Reward points cannot be negative'); return; }
        setLoading(true); setError('');
        try {
            const res = await api.createBounty({
                title: form.title,
                description: form.description,
                requiredSkills: form.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
                rewardPoints: Number(form.rewardPoints) || 0
            });
            setNewId(res.bounty?._id);
            setSuccess(true);
        } catch (e) {
            setError(e.message);
        } finally { setLoading(false); }
    };

    if (success) return (
        <div className="animate-fade-in" style={{ maxWidth: 600, margin: '60px auto', padding: '40px', textAlign: 'center' }}>
            <div style={{ fontSize: 60, marginBottom: 20 }}>🎉</div>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12 }}>Bounty Posted!</h2>
            <p style={{ color: '#666', marginBottom: 28 }}>Your bounty is now live and visible to other developers.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                {newId && <Link to={`/synergy/bounties/${newId}`} className="bg-primary text-background" style={{ padding: '12px 24px', borderRadius: 10, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>View Bounty</Link>}
                <Link to="/synergy/bounties" className="bg-surface border border-border text-text" style={{ padding: '12px 24px', borderRadius: 10, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>All Bounties</Link>
            </div>
        </div>
    );

    return (
        <div className="animate-fade-in" style={{ maxWidth: 680, margin: '0 auto', padding: '24px' }}>
            <Link to="/synergy" className="text-primary hover:underline font-bold mb-6 inline-block text-sm opacity-70">← Back to Synergy</Link>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 8 }}>📢 Post a Bounty</h1>
            <p style={{ color: '#888', fontSize: 14, marginBottom: 28 }}>Offer a task to the developer community and reward with points.</p>

            <div className="bg-surface border border-border" style={{ padding: '28px', borderRadius: 16 }}>
                {error && <div style={{ marginBottom: 18, padding: '10px 16px', background: '#fff0f0', border: '1px solid #ffcdd2', borderRadius: 8, fontSize: 13, color: '#c00' }}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: 18 }}>
                        <label style={{ fontSize: 13, fontWeight: 700, display: 'block', marginBottom: 8 }}>Bounty Title *</label>
                        <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Fix login bug in Express app" className="bg-background border border-border text-text" style={{ width: '100%', padding: '12px 16px', borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ marginBottom: 18 }}>
                        <label style={{ fontSize: 13, fontWeight: 700, display: 'block', marginBottom: 8 }}>Description *</label>
                        <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Describe the task in detail. What needs to be done? What's the expected output?" rows={5} className="bg-background border border-border text-text" style={{ width: '100%', padding: '12px 16px', borderRadius: 10, fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 700, display: 'block', marginBottom: 8 }}>Required Skills <span style={{ color: '#999', fontWeight: 400 }}>(comma-separated)</span></label>
                            <input value={form.requiredSkills} onChange={e => setForm(p => ({ ...p, requiredSkills: e.target.value }))} placeholder="Node.js, React, Python" className="bg-background border border-border text-text" style={{ width: '100%', padding: '12px 16px', borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                        </div>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 700, display: 'block', marginBottom: 8 }}>Reward Points</label>
                            <input type="number" min={0} value={form.rewardPoints} onChange={e => setForm(p => ({ ...p, rewardPoints: e.target.value }))} placeholder="0" className="bg-background border border-border text-text" style={{ width: '100%', padding: '12px 16px', borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                        </div>
                    </div>

                    {/* Preview */}
                    {(form.requiredSkills || form.rewardPoints) && (
                        <div className="bg-background" style={{ padding: '16px', borderRadius: 10, marginBottom: 20, border: '1px dashed #ddd' }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#888', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Preview</div>
                            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{form.title || 'Your Bounty Title'}</div>
                            {form.requiredSkills && (
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                                    {form.requiredSkills.split(',').map(s => s.trim()).filter(Boolean).map(s => (
                                        <span key={s} style={{ fontSize: 11, padding: '2px 8px', background: '#f0ede8', borderRadius: 6, border: '1px solid #ddd', color: '#555' }}>{s}</span>
                                    ))}
                                </div>
                            )}
                            {form.rewardPoints && <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--color-primary,#1a1a1a)' }}>{form.rewardPoints} pts</div>}
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                        <Link to="/synergy/bounties" className="bg-surface border border-border text-text" style={{ padding: '12px 22px', borderRadius: 10, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>Cancel</Link>
                        <button type="submit" disabled={loading} className="bg-primary text-background" style={{ padding: '12px 28px', borderRadius: 10, fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer', opacity: loading ? 0.6 : 1 }}>
                            {loading ? 'Posting…' : 'Post Bounty'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
