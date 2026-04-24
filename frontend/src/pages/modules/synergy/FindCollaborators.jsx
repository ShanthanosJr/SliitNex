import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSynergyAPI } from '../../../services/synergyService';
import { useSelector } from 'react-redux';

const MOCK_COLLABS = [
    { _id: 'c1', user: { firstName: 'Ashan', lastName: 'Perera', profilePicture: '', year: 3, semester: 1 }, skills: ['React', 'Node.js', 'MongoDB'], availability: 'available', bio: 'Full-stack developer passionate about building campus tools.', portfolioUrl: 'https://portfolio.example.com', rating: 4.5, completedProjects: 5 },
    { _id: 'c2', user: { firstName: 'Nimali', lastName: 'Silva', profilePicture: '', year: 2, semester: 2 }, skills: ['Python', 'ML', 'TensorFlow'], availability: 'open-to-offers', bio: 'ML enthusiast working on NLP and computer vision.', portfolioUrl: '', rating: 4.2, completedProjects: 3 },
    { _id: 'c3', user: { firstName: 'Kasun', lastName: 'Fernando', profilePicture: '', year: 4, semester: 1 }, skills: ['UI/UX', 'Figma', 'CSS'], availability: 'busy', bio: 'Design-first developer. Love creating intuitive experiences.', portfolioUrl: '', rating: 4.8, completedProjects: 8 },
];

const availabilityColors = { available: { bg: '#f0fdf4', text: '#166534', label: 'Available' }, 'open-to-offers': { bg: '#eff6ff', text: '#1d4ed8', label: 'Open to Offers' }, busy: { bg: '#f9fafb', text: '#6b7280', label: 'Busy' } };

export default function FindCollaborators() {
    const api = useSynergyAPI();
    const { user } = useSelector(s => s.auth);
    const [collabs, setCollabs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [availability, setAvailability] = useState('');
    const [mockMode, setMockMode] = useState(false);
    const [connectTarget, setConnectTarget] = useState(null);
    const [myProfile, setMyProfile] = useState(null);
    const [showProfileForm, setShowProfileForm] = useState(false);
    const [profileForm, setProfileForm] = useState({ skills: '', bio: '', portfolioUrl: '', githubUrl: '', availability: 'available' });
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileError, setProfileError] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (availability) params.availability = availability;
            if (search) params.search = search;
            const res = await api.getCollaborators(params);
            setCollabs(res.collaborators || []);
        } catch {
            setCollabs(MOCK_COLLABS);
            setMockMode(true);
        } finally { setLoading(false); }
    }, [api, availability, search]);

    const fetchedRef = useRef(false);
    useEffect(() => {
        if (fetchedRef.current) return;
        fetchedRef.current = true;
        load();
    }, [load]);

    const profileFetchedRef = useRef(false);
    useEffect(() => {
        if (profileFetchedRef.current || !user?._id) return;
        profileFetchedRef.current = true;
        api.getMyCollaboratorProfile().then(res => {
            if (res?.profile) {
                setMyProfile(res.profile);
                setProfileForm({
                    skills: (res.profile.skills || []).join(', '),
                    bio: res.profile.bio || '',
                    portfolioUrl: res.profile.portfolioUrl || '',
                    githubUrl: res.profile.githubUrl || '',
                    availability: res.profile.availability || 'available'
                });
            }
        }).catch(() => {});
    }, [user?._id, api]);

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setProfileLoading(true); setProfileError('');
        try {
            const res = await api.upsertMyCollaboratorProfile({
                skills: profileForm.skills.split(',').map(s => s.trim()).filter(Boolean),
                bio: profileForm.bio,
                portfolioUrl: profileForm.portfolioUrl,
                githubUrl: profileForm.githubUrl,
                availability: profileForm.availability
            });
            setMyProfile(res.profile);
            setShowProfileForm(false);
        } catch (e) { setProfileError(e.message); }
        finally { setProfileLoading(false); }
    };

    const filtered = search ? collabs.filter(c => {
        const name = `${c.user?.firstName} ${c.user?.lastName}`.toLowerCase();
        const skills = (c.skills || []).join(' ').toLowerCase();
        return name.includes(search.toLowerCase()) || skills.includes(search.toLowerCase());
    }) : collabs;

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1000, margin: '0 auto', padding: '24px' }}>
            <Link to="/synergy" className="text-primary hover:underline font-bold mb-6 inline-block text-sm opacity-70">← Back to Synergy</Link>
            {mockMode && <div style={{ marginBottom: 16, padding: '8px 14px', background: '#fff8e1', border: '1px solid #ffd54f', borderRadius: 8, fontSize: 13, color: '#7a6000' }}>⚠️ Demo data</div>}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
                <div>
                    <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0 }}>🔍 Find Collaborators</h1>
                    <p style={{ marginTop: 6, color: '#888', fontSize: 14 }}>Discover developers with the skills your project needs</p>
                </div>
                <button onClick={() => setShowProfileForm(!showProfileForm)} className="bg-surface border border-border text-text" style={{ padding: '10px 18px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                    {showProfileForm ? '✕ Close' : '⚙️ My Dev Profile'}
                </button>
            </div>

            {/* My Profile Form */}
            {showProfileForm && (
                <div className="bg-surface border border-border" style={{ padding: '24px', borderRadius: 14, marginBottom: 28 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Your Developer Profile</h3>
                    {profileError && <div style={{ marginBottom: 14, padding: '8px 14px', background: '#fff0f0', border: '1px solid #ffcdd2', borderRadius: 8, fontSize: 13, color: '#c00' }}>{profileError}</div>}
                    <form onSubmit={handleSaveProfile}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                            <div>
                                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Skills (comma-separated)</label>
                                <input value={profileForm.skills} onChange={e => setProfileForm(p => ({ ...p, skills: e.target.value }))} placeholder="React, Node.js, Python" className="bg-background border border-border text-text" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Availability</label>
                                <select value={profileForm.availability} onChange={e => setProfileForm(p => ({ ...p, availability: e.target.value }))} className="bg-background border border-border text-text" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}>
                                    <option value="available">Available</option>
                                    <option value="open-to-offers">Open to Offers</option>
                                    <option value="busy">Busy</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Portfolio URL</label>
                                <input value={profileForm.portfolioUrl} onChange={e => setProfileForm(p => ({ ...p, portfolioUrl: e.target.value }))} placeholder="https://yourportfolio.com" className="bg-background border border-border text-text" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>GitHub URL</label>
                                <input value={profileForm.githubUrl} onChange={e => setProfileForm(p => ({ ...p, githubUrl: e.target.value }))} placeholder="https://github.com/..." className="bg-background border border-border text-text" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                            </div>
                        </div>
                        <div style={{ marginBottom: 16 }}>
                            <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Bio</label>
                            <textarea value={profileForm.bio} onChange={e => setProfileForm(p => ({ ...p, bio: e.target.value }))} placeholder="Tell others about yourself..." rows={3} className="bg-background border border-border text-text" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button type="submit" disabled={profileLoading} className="bg-primary text-background" style={{ padding: '10px 22px', borderRadius: 8, fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer', opacity: profileLoading ? 0.6 : 1 }}>
                                {profileLoading ? 'Saving…' : 'Save Profile'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Search & Filter */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or skill..." className="bg-surface border border-border text-text" style={{ flex: 1, minWidth: 200, padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none' }} />
                <select value={availability} onChange={e => setAvailability(e.target.value)} className="bg-surface border border-border text-text" style={{ padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none', minWidth: 180 }}>
                    <option value="">All Availability</option>
                    <option value="available">Available</option>
                    <option value="open-to-offers">Open to Offers</option>
                    <option value="busy">Busy</option>
                </select>
            </div>

            {/* Results */}
            {loading ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 16 }}>
                    {[1, 2, 3].map(i => <div key={i} className="bg-surface" style={{ height: 200, borderRadius: 14 }} />)}
                </div>
            ) : filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#999' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
                    <p>No collaborators found matching your criteria.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 16 }}>
                    {filtered.map(c => {
                        const avail = availabilityColors[c.availability] || availabilityColors['available'];
                        const initials = `${c.user?.firstName?.[0] || '?'}${c.user?.lastName?.[0] || ''}`;
                        return (
                            <div key={c._id} className="bg-surface border border-border" style={{ padding: '20px', borderRadius: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--color-primary,#1a1a1a)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
                                        {c.user?.profilePicture ? <img src={c.user.profilePicture} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : initials}
                                    </div>
                                    <div>
                                        <div className="text-text" style={{ fontWeight: 700, fontSize: 15 }}>{c.user?.firstName} {c.user?.lastName}</div>
                                        {c.user?.year && <div style={{ fontSize: 12, color: '#888' }}>Year {c.user.year}, Sem {c.user.semester}</div>}
                                    </div>
                                </div>
                                <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, border: `1px solid ${avail.border || '#ddd'}`, background: avail.bg, color: avail.text, display: 'inline-block', width: 'fit-content' }}>{avail.label}</span>
                                {c.bio && <p style={{ fontSize: 13, color: '#666', lineHeight: 1.5, margin: 0 }}>{c.bio.slice(0, 100)}{c.bio.length > 100 ? '…' : ''}</p>}
                                {c.skills?.length > 0 && (
                                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                        {c.skills.slice(0, 4).map(s => <span key={s} className="bg-background" style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, border: '1px solid #ddd', color: '#555' }}>{s}</span>)}
                                    </div>
                                )}
                                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                                    <button onClick={() => setConnectTarget(c)} className="bg-primary text-background" style={{ flex: 1, padding: '8px', borderRadius: 8, fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer' }}>Connect</button>
                                    {c.portfolioUrl && <a href={c.portfolioUrl} target="_blank" rel="noreferrer" className="bg-surface border border-border text-text" style={{ padding: '8px 12px', borderRadius: 8, fontWeight: 600, fontSize: 13, textDecoration: 'none' }}>Portfolio</a>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Connect Modal */}
            {connectTarget && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="bg-surface" style={{ width: '90%', maxWidth: 440, borderRadius: 16, padding: '28px', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
                        <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Connect with {connectTarget.user?.firstName}</h3>
                        <p style={{ fontSize: 14, color: '#666', lineHeight: 1.6, marginBottom: 20 }}>
                            To connect with <strong>{connectTarget.user?.firstName} {connectTarget.user?.lastName}</strong>, head to the Soul-Sync chat or find them in your network. Project collaboration requests can be sent through your project's application system.
                        </p>
                        {connectTarget.user?.email && <p style={{ fontSize: 13, color: '#888', marginBottom: 20 }}>📧 {connectTarget.user.email}</p>}
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                            <button onClick={() => setConnectTarget(null)} className="bg-surface border border-border text-text" style={{ padding: '10px 20px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>Close</button>
                            <Link to="/soulsync/chat" onClick={() => setConnectTarget(null)} className="bg-primary text-background" style={{ padding: '10px 20px', borderRadius: 8, fontWeight: 700, fontSize: 13, textDecoration: 'none' }}>Open Chat</Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
