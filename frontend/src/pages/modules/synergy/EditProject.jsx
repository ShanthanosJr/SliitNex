import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSynergyAPI } from '../../../services/synergyService';
import { useSelector } from 'react-redux';

export default function EditProject() {
    const { id } = useParams();
    const navigate = useNavigate();
    const api = useSynergyAPI();
    const { user } = useSelector(s => s.auth);

    const [form, setForm] = useState({
        title: '',
        description: '',
        requiredRoles: '',
        tags: '',
        maxMembers: 5,
        deadline: '',
        githubUrl: '',
        status: 'open'
    });
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchedRef = useRef(false);

    useEffect(() => {
        if (fetchedRef.current) return;
        fetchedRef.current = true;

        (async () => {
            try {
                const res = await api.getProject(id);
                const p = res.project;

                // Authorization check
                if (p.creator._id !== user?._id) {
                    setError('Unauthorized: You are not the owner of this project.');
                    setLoading(false);
                    return;
                }

                setForm({
                    title: p.title || '',
                    description: p.description || '',
                    requiredRoles: (p.requiredRoles || []).join(', '),
                    tags: (p.tags || []).join(', '),
                    maxMembers: p.maxMembers || 5,
                    deadline: p.deadline ? new Date(p.deadline).toISOString().split('T')[0] : '',
                    githubUrl: p.githubUrl || '',
                    status: p.status || 'open'
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        })();
    }, [api, id, user?._id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        setError('');
        try {
            const data = {
                ...form,
                requiredRoles: form.requiredRoles.split(',').map(s => s.trim()).filter(Boolean),
                tags: form.tags.split(',').map(s => s.trim()).filter(Boolean),
                maxMembers: Number(form.maxMembers)
            };
            await api.updateProject(id, data);
            alert('Project updated successfully!');
            navigate(`/synergy/projects/${id}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you absolutely sure you want to delete this project? This action cannot be undone and all applications will be deleted.')) return;
        
        setActionLoading(true);
        try {
            await api.deleteProject(id);
            alert('Project deleted.');
            navigate('/synergy/my-projects');
        } catch (err) {
            setError(err.message);
            setActionLoading(false);
        }
    };

    if (loading) return <div style={{ padding: 100, textAlign: 'center' }}>Loading project data...</div>;
    if (error) return (
        <div style={{ padding: 100, textAlign: 'center' }}>
            <div style={{ color: 'red', marginBottom: 20 }}>{error}</div>
            <Link to="/synergy" style={{ color: 'var(--color-primary)' }}>Back to Synergy</Link>
        </div>
    );

    return (
        <div className="animate-fade-in" style={{ maxWidth: 800, margin: '0 auto', padding: '24px' }}>
            <Link to={`/synergy/projects/${id}`} style={{ display: 'inline-block', marginBottom: 24, color: '#888', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>← Back to Project Details</Link>
            
            <div className="bg-surface border border-border" style={{ padding: 40, borderRadius: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                    <div>
                        <h1 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 4px' }}>⚙️ Manage Project</h1>
                        <p style={{ color: '#888', margin: 0 }}>Update details or manage project status.</p>
                    </div>
                    <button 
                        onClick={handleDelete}
                        disabled={actionLoading}
                        style={{ padding: '10px 20px', borderRadius: 10, background: '#fee2e2', color: '#b91c1c', border: 'none', fontWeight: 700, cursor: 'pointer' }}
                    >
                        Delete Project
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Project Title *</label>
                        <input 
                            required
                            value={form.title}
                            onChange={e => setForm({...form, title: e.target.value})}
                            style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                        />
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Description *</label>
                        <textarea 
                            required
                            value={form.description}
                            onChange={e => setForm({...form, description: e.target.value})}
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
                                value={form.maxMembers}
                                onChange={e => setForm({...form, maxMembers: e.target.value})}
                                style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Project Status</label>
                            <select 
                                value={form.status}
                                onChange={e => setForm({...form, status: e.target.value})}
                                style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none', background: 'white' }}
                            >
                                <option value="open">Open (Recruiting)</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="on-hold">On Hold</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
                        <div>
                            <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Deadline</label>
                            <input 
                                type="date"
                                value={form.deadline}
                                onChange={e => setForm({...form, deadline: e.target.value})}
                                style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>GitHub URL</label>
                            <input 
                                value={form.githubUrl}
                                onChange={e => setForm({...form, githubUrl: e.target.value})}
                                placeholder="https://github.com/..."
                                style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Required Roles (Comma separated)</label>
                        <input 
                            value={form.requiredRoles}
                            onChange={e => setForm({...form, requiredRoles: e.target.value})}
                            style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                        />
                    </div>

                    <div style={{ marginBottom: 32 }}>
                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Tags (Comma separated)</label>
                        <input 
                            value={form.tags}
                            onChange={e => setForm({...form, tags: e.target.value})}
                            style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: 12 }}>
                        <button 
                            type="submit" 
                            disabled={actionLoading}
                            className="bg-primary text-background"
                            style={{ flex: 1, padding: '16px', borderRadius: 12, border: 'none', fontWeight: 800, cursor: 'pointer', opacity: actionLoading ? 0.7 : 1 }}
                        >
                            {actionLoading ? 'Saving Changes...' : 'Save Changes'}
                        </button>
                        <button 
                            type="button"
                            onClick={() => navigate(`/synergy/projects/${id}`)}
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
