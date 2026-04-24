import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSynergyAPI } from '../../../services/synergyService';
import { useSelector } from 'react-redux';

export default function BrowseProjects() {
    const api = useSynergyAPI();
    const { user } = useSelector(s => s.auth);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [tag, setTag] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (search) params.search = search;
            if (tag) params.tag = tag;
            const res = await api.getProjects(params);
            setProjects(res.projects);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [api, search, tag]);

    const fetchedRef = useRef(false);
    useEffect(() => {
        if (fetchedRef.current) return;
        fetchedRef.current = true;
        load();
    }, [load]);

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1200, margin: '0 auto', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>🔍 Browse Projects</h1>
                    <p style={{ color: '#888', marginTop: 4 }}>Discover projects and help them reach their potential.</p>
                </div>
                <Link to="/synergy/create-project" className="bg-primary text-background" style={{ padding: '12px 24px', borderRadius: 8, textDecoration: 'none', fontWeight: 700 }}>
                    + Start a Project
                </Link>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 32, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, position: 'relative', minWidth: 260 }}>
                    <input 
                        value={search} 
                        onChange={e => setSearch(e.target.value)}
                        onBlur={load}
                        onKeyDown={e => e.key === 'Enter' && load()}
                        placeholder="Search projects by title or keywords..." 
                        style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }}
                    />
                </div>
                <select 
                    value={tag} 
                    onChange={e => setTag(e.target.value)}
                    style={{ padding: '0 16px', borderRadius: 12, border: '1px solid #ddd', outline: 'none', background: 'white' }}
                >
                    <option value="">All Tags</option>
                    <option value="React">React</option>
                    <option value="Node.js">Node.js</option>
                    <option value="Python">Python</option>
                    <option value="AI/ML">AI/ML</option>
                    <option value="UI/UX">UI/UX</option>
                    <option value="Mobile">Mobile</option>
                </select>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: 100 }}>Loading projects...</div>
            ) : projects.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 100, background: '#f9fafb', borderRadius: 20, border: '1px dashed #ddd' }}>
                    <div style={{ fontSize: 40, marginBottom: 12 }}>🛸</div>
                    <h3 style={{ margin: 0, color: '#666' }}>No projects found.</h3>
                    <p style={{ color: '#888' }}>Try a different search or be the first to start one!</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 24 }}>
                    {projects.map(p => (
                        <ProjectCard key={p._id} project={p} currentUser={user} />
                    ))}
                </div>
            )}
        </div>
    );
}

function ProjectCard({ project, currentUser }) {
    const isCreator = project.creator?._id === currentUser?._id;
    const isMember = project.members?.some(m => m._id === currentUser?._id);
    const isFull = (project.members?.length || 0) >= (project.maxMembers || 5);
    const isPastDeadline = project.deadline && new Date() > new Date(project.deadline);

    let badgeText = '';
    if (isCreator) badgeText = 'YOUR PROJECT';
    else if (isMember) badgeText = 'ALREADY MEMBER';
    else if (isFull) badgeText = 'TEAM FULL';
    else if (isPastDeadline) badgeText = 'DEADLINE PASSED';

    return (
        <div className="bg-surface border border-border hover:border-primary transition-all shadow-sm hover:shadow-md" style={{ padding: 28, borderRadius: 24, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <span style={{ fontSize: 11, fontWeight: 800, padding: '4px 12px', background: '#f1f5f9', color: '#475569', borderRadius: 20 }}>{project.status.toUpperCase()}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: isFull ? '#dc2626' : '#888' }}>{project.members?.length || 0}/{project.maxMembers} Members</span>
            </div>
            
            <h3 style={{ margin: '0 0 10px', fontSize: 20, fontWeight: 800 }}>{project.title}</h3>
            <p style={{ margin: '0 0 20px', fontSize: 14, color: '#666', lineHeight: 1.6, flex: 1, minHeight: 60, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{project.description}</p>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 24 }}>
                {project.tags?.slice(0, 4).map(t => <span key={t} style={{ fontSize: 11, background: '#f1f5f9', color: '#64748b', padding: '4px 10px', borderRadius: 8 }}>{t}</span>)}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 20, borderTop: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--color-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
                        {project.creator?.firstName?.[0]}
                    </div>
                    <div>
                        <div style={{ fontSize: 12, fontWeight: 700 }}>{project.creator?.firstName} {project.creator?.lastName}</div>
                        <div style={{ fontSize: 10, color: '#999' }}>Project Owner</div>
                    </div>
                </div>
                
                <Link 
                    to={`/synergy/projects/${project._id}`} 
                    className={badgeText ? "bg-surface border border-border text-text-secondary" : "bg-primary text-background"} 
                    style={{ padding: '8px 16px', borderRadius: 10, textDecoration: 'none', fontSize: 13, fontWeight: 700 }}
                >
                    {badgeText || 'View Details'}
                </Link>
            </div>
        </div>
    );
}
