import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSynergyAPI } from '../../../services/synergyService';
import { useSelector } from 'react-redux';

export default function BountiesList() {
    const api = useSynergyAPI();
    const { user } = useSelector(s => s.auth);
    const [bounties, setBounties] = useState([]);
    const [myCreated, setMyCreated] = useState([]);
    const [myAssigned, setMyAssigned] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [skill, setSkill] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (skill) params.skill = skill;
            if (search) params.search = search;
            
            const [all, created, assigned] = await Promise.all([
                api.getBounties(params),
                api.getMyCreatedBounties(),
                api.getMyAssignedBounties()
            ]);
            
            setBounties(all.bounties || []);
            setMyCreated(created.bounties || []);
            setMyAssigned(assigned.bounties || []);
        } catch (err) {
            console.error(err);
        } finally { setLoading(false); }
    }, [api, skill, search]);

    const fetchedRef = useRef(false);
    useEffect(() => {
        if (fetchedRef.current) return;
        fetchedRef.current = true;
        load();
    }, [load]);

    const filtered = search ? bounties.filter(b => b.title.toLowerCase().includes(search.toLowerCase()) || (b.requiredSkills || []).some(s => s.toLowerCase().includes(search.toLowerCase()))) : bounties;

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1000, margin: '0 auto', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>💰 Bounty Board</h1>
                    <p style={{ marginTop: 6, color: '#888', fontSize: 15 }}>Help others and earn reputation points.</p>
                </div>
                <Link to="/synergy/post-bounty" className="bg-primary text-background" style={{ padding: '12px 24px', borderRadius: 10, fontWeight: 700, textDecoration: 'none' }}>+ Post Bounty</Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32 }}>
                {/* All Bounties */}
                <div>
                    <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search for tasks..." style={{ flex: 1, padding: '12px 16px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }} />
                        <input value={skill} onChange={e => setSkill(e.target.value)} onBlur={load} placeholder="Skill filter..." style={{ width: 140, padding: '12px 16px', borderRadius: 12, border: '1px solid #ddd', outline: 'none' }} />
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 40 }}>Loading bounties...</div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Open Opportunities</h2>
                            {filtered.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: 40, background: '#f9f9f9', borderRadius: 16 }}>No open bounties found.</div>
                            ) : filtered.map(b => (
                                <BountyCard key={b._id} bounty={b} currentUser={user} />
                            ))}
                        </div>
                    )}
                </div>

                {/* Sidebar: My Participation */}
                <div>
                    <div className="bg-surface border border-border" style={{ padding: 24, borderRadius: 20, marginBottom: 24 }}>
                        <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700 }}>My Assigned Tasks</h3>
                        {myAssigned.length === 0 ? (
                            <p style={{ fontSize: 13, color: '#999', margin: 0 }}>You haven't been assigned to any bounties yet.</p>
                        ) : myAssigned.map(b => (
                            <Link key={b._id} to={`/synergy/bounties/${b._id}`} style={{ display: 'block', padding: '12px 0', borderBottom: '1px solid #f0f0f0', textDecoration: 'none', color: 'inherit' }}>
                                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{b.title}</div>
                                <div style={{ fontSize: 11, color: '#166534', fontWeight: 700 }}>{b.status.toUpperCase()}</div>
                            </Link>
                        ))}
                    </div>

                    <div className="bg-surface border border-border" style={{ padding: 24, borderRadius: 20 }}>
                        <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700 }}>My Posted Bounties</h3>
                        {myCreated.length === 0 ? (
                            <p style={{ fontSize: 13, color: '#999', margin: 0 }}>You haven't posted any bounties.</p>
                        ) : myCreated.map(b => (
                            <Link key={b._id} to={`/synergy/bounties/${b._id}`} style={{ display: 'block', padding: '12px 0', borderBottom: '1px solid #f0f0f0', textDecoration: 'none', color: 'inherit' }}>
                                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{b.title}</div>
                                <div style={{ fontSize: 11, color: '#888' }}>Assigned: {b.assignedTo ? b.assignedTo.firstName : 'No one yet'}</div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function BountyCard({ bounty, currentUser }) {
    const isOwner = bounty.poster?._id === currentUser?._id;
    
    return (
        <Link to={`/synergy/bounties/${bounty._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="bg-surface border border-border hover:border-primary transition-all" style={{ padding: 24, borderRadius: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                        <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', background: '#fef3c7', color: '#92400e', borderRadius: 20 }}>{bounty.status.toUpperCase()}</span>
                        {isOwner && <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', background: '#f5f3ff', color: '#5b21b6', borderRadius: 20 }}>YOUR BOUNTY</span>}
                    </div>
                    <h3 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 700 }}>{bounty.title}</h3>
                    <p style={{ margin: '0 0 12px', fontSize: 14, color: '#666', height: 20, overflow: 'hidden' }}>{bounty.description}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {bounty.requiredSkills?.map(s => <span key={s} style={{ fontSize: 11, color: '#888' }}>#{s}</span>)}
                    </div>
                </div>
                <div style={{ textAlign: 'right', marginLeft: 24 }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-primary)' }}>{bounty.rewardPoints}<span style={{ fontSize: 12, fontWeight: 500 }}> pts</span></div>
                    <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>by {bounty.poster?.firstName}</div>
                </div>
            </div>
        </Link>
    );
}
