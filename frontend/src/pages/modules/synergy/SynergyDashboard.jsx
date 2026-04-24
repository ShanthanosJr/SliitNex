import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSynergyAPI } from '../../../services/synergyService';
import { useSelector } from 'react-redux';

export default function SynergyDashboard() {
    const api = useSynergyAPI();
    const { user } = useSelector(s => s.auth);
    const [stats, setStats] = useState({ created: 0, joined: 0, activeContracts: 0 });
    const [recentProjects, setRecentProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchedRef = useRef(false);
    useEffect(() => {
        if (fetchedRef.current) return;
        if (!user?._id) return;
        fetchedRef.current = true;
        (async () => {
            try {
                const [created, joined, contracts, all] = await Promise.all([
                    api.getMyCreatedProjects(),
                    api.getMyJoinedProjects(),
                    api.getContracts(),
                    api.getProjects({ limit: 4 })
                ]);
                setStats({
                    created: created.projects.length,
                    joined: joined.projects.length,
                    activeContracts: contracts.contracts.filter(c => c.status === 'active').length
                });
                setRecentProjects(all.projects.slice(0, 4));
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        })();
    }, [user?._id]);

    const actions = [
        { title: 'Browse Projects', desc: 'Find ongoing projects to join', to: '/synergy/projects', icon: '🔍', color: 'blue' },
        { title: 'Create Project', desc: 'Start a new collaboration', to: '/synergy/create-project', icon: '🚀', color: 'green' },
        { title: 'Bounty Board', desc: 'Find tasks or post work', to: '/synergy/bounties', icon: '💰', color: 'yellow' },
        { title: 'Dev Finder', desc: 'Connect with developers', to: '/synergy/find-collaborators', icon: '👥', color: 'purple' },
    ];

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1200, margin: '0 auto', padding: '24px' }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 32, fontWeight: 800, margin: 0, color: 'var(--color-primary, #1a1a1a)' }}>💻 Project Synergy</h1>
                <p style={{ marginTop: 8, color: '#666', fontSize: 16 }}>The collaboration hub for SLIIT developers.</p>
            </div>

            {/* Stats Overview */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, marginBottom: 40 }}>
                <StatCard label="Created Projects" value={stats.created} icon="📂" />
                <StatCard label="Joined Projects" value={stats.joined} icon="🤝" />
                <StatCard label="Active Handshakes" value={stats.activeContracts} icon="🤝" />
                <Link to="/synergy/contracts-history" style={{ textDecoration: 'none' }}>
                    <StatCard label="View History" value="→" icon="📜" />
                </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32 }}>
                {/* Main Actions */}
                <div>
                    <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Quick Actions</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                        {actions.map(action => (
                            <Link key={action.to} to={action.to} style={{ textDecoration: 'none', color: 'inherit' }}>
                                <div className="bg-surface border border-border hover:border-primary transition-all" style={{ padding: 24, borderRadius: 16 }}>
                                    <div style={{ fontSize: 32, marginBottom: 12 }}>{action.icon}</div>
                                    <h3 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700 }}>{action.title}</h3>
                                    <p style={{ margin: 0, fontSize: 14, color: '#888' }}>{action.desc}</p>
                                </div>
                            </Link>
                        ))}
                    </div>

                    <h2 style={{ fontSize: 20, fontWeight: 700, marginTop: 40, marginBottom: 20 }}>Explore Projects</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
                        {recentProjects.map(p => (
                            <ProjectCard key={p._id} project={p} />
                        ))}
                    </div>
                </div>

                {/* Sidebar */}
                <div>
                    <div className="bg-surface border border-border" style={{ padding: 24, borderRadius: 16 }}>
                        <h3 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700 }}>My Active Role</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                            <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>
                                {user?.firstName?.[0]}
                            </div>
                            <div>
                                <div style={{ fontWeight: 700 }}>{user?.firstName} {user?.lastName}</div>
                                <div style={{ fontSize: 12, color: '#888' }}>{user?.sliitId}</div>
                            </div>
                        </div>
                        <Link to="/synergy/my-projects" className="bg-primary text-background" style={{ display: 'block', padding: '12px', textAlign: 'center', borderRadius: 8, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>
                            Manage My Projects
                        </Link>
                    </div>

                    <div className="bg-surface border border-border" style={{ padding: 24, borderRadius: 16, marginTop: 24 }}>
                        <h3 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700 }}>Synergy Tip</h3>
                        <p style={{ fontSize: 14, color: '#666', lineHeight: 1.6, margin: 0 }}>
                            Complete bounties to boost your trust score. A higher score makes you a more attractive collaborator for high-impact projects!
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, icon }) {
    return (
        <div className="bg-surface border border-border" style={{ padding: 24, borderRadius: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
                <div style={{ fontSize: 14, color: '#888', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 24, fontWeight: 800 }}>{value}</div>
            </div>
            <div style={{ fontSize: 24, opacity: 0.5 }}>{icon}</div>
        </div>
    );
}

function ProjectCard({ project }) {
    return (
        <Link to={`/synergy/projects/${project._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="bg-surface border border-border hover:border-primary transition-all" style={{ padding: 20, borderRadius: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', borderRadius: 20 }}>{project.status}</span>
                    <span style={{ fontSize: 12, color: '#888' }}>{project.members?.length || 0}/{project.maxMembers}</span>
                </div>
                <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700 }}>{project.title}</h3>
                <p style={{ margin: '0 0 16px', fontSize: 13, color: '#666', height: 40, overflow: 'hidden' }}>{project.description}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#eee', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{project.creator?.firstName?.[0]}</div>
                    <span style={{ fontSize: 12, color: '#888' }}>{project.creator?.firstName} {project.creator?.lastName}</span>
                </div>
            </div>
        </Link>
    );
}
