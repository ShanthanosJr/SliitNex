import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSynergyAPI } from '../../../services/synergyService';
import { useSelector } from 'react-redux';

export default function MyProjects() {
    const api = useSynergyAPI();
    const { user } = useSelector(s => s.auth);
    const [createdProjects, setCreatedProjects] = useState([]);
    const [joinedProjects, setJoinedProjects] = useState([]);
    const [pendingApplications, setPendingApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchedRef = useRef(false);
    useEffect(() => {
        if (fetchedRef.current || !user?._id) return;
        fetchedRef.current = true;
        (async () => {
            try {
                const [created, joined, apps] = await Promise.all([
                    api.getMyCreatedProjects(),
                    api.getMyJoinedProjects(),
                    api.getMyApplications()
                ]);
                setCreatedProjects(created.projects);
                setJoinedProjects(joined.projects);
                setPendingApplications(apps.applications.filter(a => a.status === 'pending'));
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        })();
    }, [user?._id]);

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading your projects...</div>;

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1000, margin: '0 auto', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>📁 My Projects</h1>
                    <p style={{ color: '#888', marginTop: 4 }}>Manage projects you own and collaborations you joined.</p>
                </div>
                <Link to="/synergy/create-project" className="bg-primary text-background" style={{ padding: '12px 24px', borderRadius: 8, textDecoration: 'none', fontWeight: 700 }}>
                    + New Project
                </Link>
            </div>

            {/* Created Projects */}
            <section style={{ marginBottom: 48 }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                    👑 Created Projects <span style={{ fontSize: 14, fontWeight: 400, color: '#999' }}>({createdProjects.length})</span>
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
                    {createdProjects.length === 0 ? (
                        <EmptyState message="You haven't created any projects yet." />
                    ) : createdProjects.map(p => (
                        <ProjectRow key={p._id} project={p} role="Owner" />
                    ))}
                </div>
            </section>

            {/* Joined Projects */}
            <section style={{ marginBottom: 48 }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                    🤝 Joined Projects <span style={{ fontSize: 14, fontWeight: 400, color: '#999' }}>({joinedProjects.length})</span>
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
                    {joinedProjects.length === 0 ? (
                        <EmptyState message="You haven't joined any collaborations yet." />
                    ) : joinedProjects.map(p => (
                        <ProjectRow key={p._id} project={p} role="Member" />
                    ))}
                </div>
            </section>

            {/* Pending Applications */}
            <section>
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                    🕒 Pending Applications <span style={{ fontSize: 14, fontWeight: 400, color: '#999' }}>({pendingApplications.length})</span>
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {pendingApplications.length === 0 ? (
                        <EmptyState message="No pending applications." />
                    ) : pendingApplications.map(app => (
                        <div key={app._id} className="bg-surface border border-border" style={{ padding: 20, borderRadius: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontWeight: 700 }}>{app.project?.title}</div>
                                <div style={{ fontSize: 13, color: '#888' }}>Applying as: {app.role}</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span style={{ fontSize: 12, fontWeight: 700, color: '#d97706', background: '#fef3c7', padding: '4px 10px', borderRadius: 20 }}>PENDING</span>
                                <Link to={`/synergy/projects/${app.project?._id}`} style={{ fontSize: 13, color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>View Project</Link>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

function ProjectRow({ project, role }) {
    return (
        <div className="bg-surface border border-border hover:border-primary transition-all" style={{ padding: 24, borderRadius: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: role === 'Owner' ? '#5b21b6' : '#1e40af', background: role === 'Owner' ? '#f5f3ff' : '#eff6ff', padding: '4px 10px', borderRadius: 20, textTransform: 'uppercase' }}>{role}</span>
                <span style={{ fontSize: 12, color: '#888' }}>{project.members?.length || 0} Members</span>
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700 }}>{project.title}</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                {project.tags?.slice(0, 3).map(t => <span key={t} style={{ fontSize: 11, background: '#f1f5f9', color: '#64748b', padding: '2px 8px', borderRadius: 4 }}>{t}</span>)}
            </div>
            <Link to={`/synergy/projects/${project._id}`} className="text-primary hover:underline" style={{ fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>
                Open Dashboard →
            </Link>
        </div>
    );
}

function EmptyState({ message }) {
    return (
        <div style={{ gridColumn: '1/-1', padding: '32px', textAlign: 'center', background: '#f9fafb', borderRadius: 16, border: '1px dashed #ddd', color: '#888' }}>
            {message}
        </div>
    );
}
