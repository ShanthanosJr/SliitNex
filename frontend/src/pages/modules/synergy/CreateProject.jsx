import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSynergyAPI } from '../../../services/synergyService';

export default function CreateProject() {
    const api = useSynergyAPI();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        title: '',
        description: '',
        requiredRoles: '',
        tags: '',
        maxMembers: 5,
        deadline: '',
        githubUrl: ''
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
                requiredRoles: form.requiredRoles.split(',').map(s => s.trim()).filter(Boolean),
                tags: form.tags.split(',').map(s => s.trim()).filter(Boolean),
                maxMembers: Number(form.maxMembers)
            };
            const res = await api.createProject(data);
            navigate(`/synergy/projects/${res.project._id}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{ maxWidth: 800, margin: '0 auto', padding: '24px' }}>
            <Link to="/synergy" style={{ display: 'inline-block', marginBottom: 24, color: '#888', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>← Back to Synergy</Link>
            
            <div className="bg-surface border border-border" style={{ padding: 40, borderRadius: 24 }}>
                <h1 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 8px' }}>🚀 Start a New Project</h1>
                <p style={{ color: '#888', marginBottom: 32 }}>Share your vision and find the perfect team to build it with.</p>

                {error && <div style={{ marginBottom: 24, padding: 16, background: '#fef2f2', color: '#b91c1c', borderRadius: 12, fontSize: 14, fontWeight: 600 }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Project Title *</label>
                        <input 
                            required
                            value={form.title}
                            onChange={e => setForm({...form, title: e.target.value})}
                            placeholder="Give your project a catchy name"
                            style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                        />
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Description *</label>
                        <textarea 
                            required
                            value={form.description}
                            onChange={e => setForm({...form, description: e.target.value})}
                            placeholder="What are you building? What's the goal?"
                            rows={5}
                            style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none', resize: 'vertical' }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
                        <div>
                            <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Max Team Size</label>
                            <input 
                                type="number"
                                min={2}
                                max={20}
                                value={form.maxMembers}
                                onChange={e => setForm({...form, maxMembers: e.target.value})}
                                style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Deadline (Optional)</label>
                            <input 
                                type="date"
                                value={form.deadline}
                                onChange={e => setForm({...form, deadline: e.target.value})}
                                style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Required Roles (Comma separated)</label>
                        <input 
                            value={form.requiredRoles}
                            onChange={e => setForm({...form, requiredRoles: e.target.value})}
                            placeholder="Frontend Developer, UI Designer, Backend Lead..."
                            style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                        />
                    </div>

                    <div style={{ marginBottom: 32 }}>
                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Tags (Comma separated)</label>
                        <input 
                            value={form.tags}
                            onChange={e => setForm({...form, tags: e.target.value})}
                            placeholder="React, AI, Mobile, Web3..."
                            style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: 12 }}>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="bg-primary text-background"
                            style={{ flex: 1, padding: '16px', borderRadius: 12, border: 'none', fontWeight: 800, cursor: 'pointer', opacity: loading ? 0.7 : 1 }}
                        >
                            {loading ? 'Launching Project...' : '🚀 Launch Project'}
                        </button>
                        <button 
                            type="button"
                            onClick={() => navigate('/synergy')}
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
