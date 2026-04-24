import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSynergyAPI } from '../../../services/synergyService';

export default function CreateBounty() {
    const api = useSynergyAPI();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        title: '',
        description: '',
        requiredSkills: '',
        rewardPoints: 100
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const data = {
                ...form,
                requiredSkills: form.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
                rewardPoints: Number(form.rewardPoints)
            };
            await api.createBounty(data);
            navigate('/synergy/bounties');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{ maxWidth: 700, margin: '0 auto', padding: '24px' }}>
            <Link to="/synergy/bounties" style={{ display: 'inline-block', marginBottom: 24, color: '#888', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>← Back to Bounties</Link>
            
            <div className="bg-surface border border-border" style={{ padding: 40, borderRadius: 24 }}>
                <h1 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 8px' }}>💰 Post a Bounty</h1>
                <p style={{ color: '#888', marginBottom: 32 }}>Need help with a specific task? Offer points for help.</p>

                {error && <div style={{ marginBottom: 24, padding: 16, background: '#fef2f2', color: '#b91c1c', borderRadius: 12, fontSize: 14, fontWeight: 600 }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Task Title *</label>
                        <input 
                            required
                            value={form.title}
                            onChange={e => setForm({...form, title: e.target.value})}
                            placeholder="e.g. Debug login middleware, Create vector logo..."
                            style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                        />
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Task Description *</label>
                        <textarea 
                            required
                            value={form.description}
                            onChange={e => setForm({...form, description: e.target.value})}
                            placeholder="Explain the task clearly. What needs to be delivered?"
                            rows={5}
                            style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none', resize: 'vertical' }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
                        <div>
                            <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Reward Points</label>
                            <input 
                                type="number"
                                min={10}
                                value={form.rewardPoints}
                                onChange={e => setForm({...form, rewardPoints: e.target.value})}
                                style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Required Skills</label>
                            <input 
                                value={form.requiredSkills}
                                onChange={e => setForm({...form, requiredSkills: e.target.value})}
                                placeholder="Express, Figma, Logo Design..."
                                style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 12 }}>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="bg-primary text-background"
                            style={{ flex: 1, padding: '16px', borderRadius: 12, border: 'none', fontWeight: 800, cursor: 'pointer', opacity: loading ? 0.7 : 1 }}
                        >
                            {loading ? 'Posting Bounty...' : '💰 Post Bounty'}
                        </button>
                        <button 
                            type="button"
                            onClick={() => navigate('/synergy/bounties')}
                            style={{ padding: '16px 32px', borderRadius: 12, border: '1px solid #ddd', background: 'white', fontWeight: 700, cursor: 'pointer' }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
