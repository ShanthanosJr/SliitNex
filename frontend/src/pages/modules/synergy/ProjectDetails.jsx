import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSynergyAPI } from '../../../services/synergyService';
import { useSelector } from 'react-redux';

export default function ProjectDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const api = useSynergyAPI();
    const { user } = useSelector(s => s.auth);

    const [project, setProject] = useState(null);
    const [applications, setApplications] = useState([]);
    const [myApplication, setMyApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Form State
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [applyForm, setApplyForm] = useState({ role: '', message: '' });
    const [actionLoading, setActionLoading] = useState(false);

    const fetchedRef = useRef(false);
    useEffect(() => {
        if (!id || fetchedRef.current) return;
        fetchedRef.current = true;
        (async () => {
            try {
                const res = await api.getProject(id);
                setProject(res.project);
                setApplications(res.applications || []);
                setMyApplication(res.myApplication);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    const handleApply = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        console.log(`[Synergy Frontend] Applying to project: ${id}`, applyForm);
        try {
            const res = await api.applyToProject(id, applyForm);
            setMyApplication(res.application);
            setShowApplyModal(false);
            alert('Application submitted successfully!');
        } catch (err) {
            alert(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleRespond = async (appId, action) => {
        if (!window.confirm(`Are you sure you want to ${action} this application?`)) return;
        setActionLoading(true);
        try {
            if (action === 'accept') await api.acceptApplication(appId);
            else await api.rejectApplication(appId);
            
            // Refresh
            const res = await api.getProject(id);
            setProject(res.project);
            setApplications(res.applications);
        } catch (err) {
            alert(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div style={{ padding: 100, textAlign: 'center' }}>Loading project details...</div>;
    if (error || !project) return <div style={{ padding: 100, textAlign: 'center', color: 'red' }}>Error: {error || 'Project not found'}</div>;

    const isCreator = project.creator?._id === user?._id;
    const isMember = project.members?.some(m => m._id === user?._id);
    const hasApplied = !!myApplication;
    const isFull = (project.members?.length || 0) >= (project.maxMembers || 5);

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1000, margin: '0 auto', padding: '24px' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
                <Link to="/synergy/projects" style={{ color: '#888', textDecoration: 'none', fontSize: 14 }}>Browse Projects</Link>
                <span style={{ color: '#ccc' }}>/</span>
                <span style={{ fontSize: 14, color: '#333', fontWeight: 600 }}>{project.title}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32 }}>
                {/* Left Column: Info */}
                <div>
                    <div className="bg-surface border border-border" style={{ padding: 40, borderRadius: 24, marginBottom: 32 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                            <div>
                                <span style={{ fontSize: 11, fontWeight: 800, padding: '4px 12px', background: '#f5f3ff', color: '#5b21b6', borderRadius: 20 }}>{project.status.toUpperCase()}</span>
                                <h1 style={{ fontSize: 32, fontWeight: 800, margin: '12px 0 8px' }}>{project.title}</h1>
                                <p style={{ color: '#666', fontSize: 16, lineHeight: 1.6, margin: 0 }}>{project.description}</p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 32 }}>
                            {project.tags?.map(t => <span key={t} style={{ padding: '6px 14px', background: '#f1f5f9', color: '#475569', borderRadius: 10, fontSize: 13, fontWeight: 600 }}>#{t}</span>)}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, paddingTop: 32, borderTop: '1px solid #f1f5f9' }}>
                            <div>
                                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>TEAM SIZE</div>
                                <div style={{ fontWeight: 700 }}>{project.members?.length} / {project.maxMembers} Members</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>DEADLINE</div>
                                <div style={{ fontWeight: 700 }}>{project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No Deadline'}</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>RESOURCES</div>
                                <div style={{ fontWeight: 700 }}>
                                    {project.githubUrl ? <a href={project.githubUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)' }}>GitHub Repo</a> : 'N/A'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Applications Section (Only for Creator) */}
                    {isCreator && (
                        <div className="bg-surface border border-border" style={{ padding: 32, borderRadius: 24 }}>
                            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>📥 Incoming Applications ({applications.filter(a => a.status === 'pending').length})</h2>
                            {applications.length === 0 ? (
                                <p style={{ color: '#999', textAlign: 'center', padding: '20px 0' }}>No applications yet.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                    {applications.map(app => (
                                        <div key={app._id} className="bg-background border border-border" style={{ padding: 20, borderRadius: 16 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{app.applicant?.firstName?.[0]}</div>
                                                    <div>
                                                        <div style={{ fontWeight: 700 }}>{app.applicant?.firstName} {app.applicant?.lastName}</div>
                                                        <div style={{ fontSize: 12, color: '#888' }}>Year {app.applicant?.year} • Trust Score: {app.applicant?.trustScore}</div>
                                                    </div>
                                                </div>
                                                <span style={{ fontSize: 12, fontWeight: 800, padding: '4px 10px', background: app.status === 'accepted' ? '#f0fdf4' : app.status === 'rejected' ? '#fef2f2' : '#fffbeb', color: app.status === 'accepted' ? '#166534' : app.status === 'rejected' ? '#b91c1c' : '#d97706', borderRadius: 8 }}>{app.status.toUpperCase()}</span>
                                            </div>
                                            <div style={{ fontSize: 14, color: '#555', background: '#f9f9f9', padding: 12, borderRadius: 10, marginBottom: 16 }}>
                                                <strong>Role: {app.role}</strong><br/>
                                                {app.message}
                                            </div>
                                            {app.status === 'pending' && (
                                                <div style={{ display: 'flex', gap: 10 }}>
                                                    <button onClick={() => handleRespond(app._id, 'accept')} disabled={actionLoading} style={{ flex: 1, padding: '10px', borderRadius: 8, background: '#10b981', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer' }}>Accept</button>
                                                    <button onClick={() => handleRespond(app._id, 'reject')} disabled={actionLoading} style={{ flex: 1, padding: '10px', borderRadius: 8, background: 'white', color: '#dc2626', border: '1px solid #dc2626', fontWeight: 700, cursor: 'pointer' }}>Reject</button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Right Column: Actions & Members */}
                <div>
                    {/* Action Card */}
                    <div className="bg-surface border border-border shadow-sm" style={{ padding: 24, borderRadius: 20, marginBottom: 24 }}>
                        <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>Status: {project.status}</h3>
                        
                        {isCreator ? (
                            <button onClick={() => navigate(`/synergy/edit-project/${id}`)} className="bg-surface border border-border" style={{ width: '100%', padding: 12, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>⚙️ Manage Project</button>
                        ) : isMember ? (
                            <div style={{ textAlign: 'center', padding: 16, background: '#f0fdf4', color: '#166534', borderRadius: 12, fontWeight: 700 }}>✓ You are a Member</div>
                        ) : hasApplied ? (
                            <div style={{ textAlign: 'center', padding: 16, background: '#fffbeb', color: '#d97706', borderRadius: 12, fontWeight: 700 }}>
                                🕒 Status: {myApplication.status.toUpperCase()}
                                <div style={{ fontSize: 12, fontWeight: 400, marginTop: 4 }}>Applied on {new Date(myApplication.createdAt).toLocaleDateString()}</div>
                            </div>
                        ) : isFull ? (
                            <div style={{ textAlign: 'center', padding: 16, background: '#fef2f2', color: '#b91c1c', borderRadius: 12, fontWeight: 700 }}>❌ Team is Full</div>
                        ) : (
                            <button onClick={() => setShowApplyModal(true)} className="bg-primary text-background" style={{ width: '100%', padding: 14, borderRadius: 10, border: 'none', fontWeight: 800, cursor: 'pointer' }}>Join Team</button>
                        )}
                    </div>

                    {/* Members Card */}
                    <div className="bg-surface border border-border" style={{ padding: 24, borderRadius: 20 }}>
                        <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20 }}>👥 Current Team ({project.members?.length})</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {project.members?.map(m => (
                                <div key={m._id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: m._id === project.creator?._id ? 'var(--color-primary)' : '#eee', color: m._id === project.creator?._id ? 'white' : '#333', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>
                                        {m.firstName?.[0]}
                                    </div>
                                    <div>
                                        <div style={{ fontSize: 14, fontWeight: 700 }}>{m.firstName} {m.lastName} {m._id === project.creator?._id && '👑'}</div>
                                        <div style={{ fontSize: 11, color: '#999' }}>{m._id === project.creator?._id ? 'Owner' : 'Member'}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Apply Modal */}
            {showApplyModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropBlur: '4px', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="bg-surface" style={{ width: '90%', maxWidth: 500, padding: 40, borderRadius: 24, boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
                        <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Apply to Join</h2>
                        <p style={{ color: '#888', marginBottom: 24 }}>Tell {project.creator?.firstName} why you're a good fit for this project.</p>

                        <form onSubmit={handleApply}>
                            <div style={{ marginBottom: 20 }}>
                                <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Target Role *</label>
                                <input required value={applyForm.role} onChange={e => setApplyForm({...applyForm, role: e.target.value})} placeholder="e.g. Frontend Developer, Researcher..." style={{ width: '100%', padding: 12, borderRadius: 10, border: '1px solid #ddd', outline: 'none' }} />
                            </div>
                            <div style={{ marginBottom: 32 }}>
                                <label style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Your Message (Skills, Experience, Availability)</label>
                                <textarea required rows={4} value={applyForm.message} onChange={e => setApplyForm({...applyForm, message: e.target.value})} placeholder="I have experience with React and I'm available 10h/week..." style={{ width: '100%', padding: 12, borderRadius: 10, border: '1px solid #ddd', outline: 'none', resize: 'none' }} />
                            </div>

                            <div style={{ display: 'flex', gap: 12 }}>
                                <button type="submit" disabled={actionLoading} className="bg-primary text-background" style={{ flex: 2, padding: 14, borderRadius: 12, border: 'none', fontWeight: 800, cursor: 'pointer' }}>{actionLoading ? 'Sending...' : 'Submit Application'}</button>
                                <button type="button" onClick={() => setShowApplyModal(false)} style={{ flex: 1, padding: 14, borderRadius: 12, border: '1px solid #ddd', background: 'white', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
