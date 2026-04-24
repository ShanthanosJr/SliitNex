import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSynergyAPI } from '../../../services/synergyService';
import { useSelector } from 'react-redux';

export default function BountyDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const api = useSynergyAPI();
    const { user } = useSelector(s => s.auth);

    const [bounty, setBounty] = useState(null);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [interestMsg, setInterestMsg] = useState('');

    const fetchedRef = useRef(false);
    useEffect(() => {
        if (!id || fetchedRef.current) return;
        fetchedRef.current = true;
        (async () => {
            try {
                const res = await api.getBounty(id);
                setBounty(res.bounty);
                setApplications(res.applications || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    const handleApply = async () => {
        setActionLoading(true);
        try {
            await api.applyToBounty(id, { message: interestMsg });
            alert('Interest expressed! The poster will review your profile.');
            setInterestMsg('');
            // Refresh
            const res = await api.getBounty(id);
            setBounty(res.bounty);
        } catch (err) {
            alert(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleAssign = async (appId) => {
        if (!window.confirm('Assign this bounty to this user? This will create a contract.')) return;
        setActionLoading(true);
        try {
            await api.acceptBountyApplication(appId);
            alert('Bounty assigned!');
            // Refresh
            const res = await api.getBounty(id);
            setBounty(res.bounty);
            setApplications(res.applications);
        } catch (err) {
            alert(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleComplete = async () => {
        if (!window.confirm('Mark this bounty as completed? This will close the contract.')) return;
        setActionLoading(true);
        try {
            await api.completeBounty(id);
            alert('Bounty completed! Points will be rewarded.');
            // Refresh
            const res = await api.getBounty(id);
            setBounty(res.bounty);
        } catch (err) {
            alert(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div style={{ padding: 100, textAlign: 'center' }}>Loading bounty...</div>;
    if (!bounty) return <div style={{ padding: 100, textAlign: 'center' }}>Bounty not found.</div>;

    const isOwner = bounty.poster?._id === user?._id;
    const isAssignedToMe = bounty.assignedTo?._id === user?._id;

    return (
        <div className="animate-fade-in" style={{ maxWidth: 800, margin: '0 auto', padding: '24px' }}>
            <Link to="/synergy/bounties" style={{ color: '#888', textDecoration: 'none', fontSize: 14, marginBottom: 24, display: 'inline-block' }}>← Back to Bounties</Link>

            <div className="bg-surface border border-border shadow-sm" style={{ padding: 40, borderRadius: 24, marginBottom: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                    <div>
                        <span style={{ fontSize: 11, fontWeight: 800, padding: '4px 12px', background: bounty.status === 'open' ? '#f0fdf4' : '#f1f5f9', color: bounty.status === 'open' ? '#166534' : '#475569', borderRadius: 20 }}>{bounty.status.toUpperCase()}</span>
                        <h1 style={{ fontSize: 32, fontWeight: 800, margin: '12px 0 8px' }}>{bounty.title}</h1>
                        <p style={{ color: '#666', fontSize: 16, lineHeight: 1.6 }}>{bounty.description}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--color-primary)' }}>{bounty.rewardPoints}</div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#999' }}>REWARD POINTS</div>
                    </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 40 }}>
                    {bounty.requiredSkills?.map(s => <span key={s} style={{ padding: '6px 14px', background: '#f1f5f9', color: '#475569', borderRadius: 10, fontSize: 13, fontWeight: 600 }}>#{s}</span>)}
                </div>

                <div style={{ padding: '24px 0', borderTop: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{bounty.poster?.firstName?.[0]}</div>
                        <div>
                            <div style={{ fontWeight: 700 }}>{bounty.poster?.firstName} {bounty.poster?.lastName}</div>
                            <div style={{ fontSize: 12, color: '#999' }}>Bounty Poster</div>
                        </div>
                    </div>

                    {bounty.status === 'open' && !isOwner && (
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                            <input 
                                value={interestMsg} 
                                onChange={e => setInterestMsg(e.target.value)}
                                placeholder="I can help with this..." 
                                style={{ padding: '10px 16px', borderRadius: 10, border: '1px solid #ddd', width: 240 }}
                            />
                            <button onClick={handleApply} disabled={actionLoading} className="bg-primary text-background" style={{ padding: '10px 20px', borderRadius: 10, border: 'none', fontWeight: 700, cursor: 'pointer' }}>Apply</button>
                        </div>
                    )}

                    {isOwner && bounty.status === 'in-progress' && (
                        <button onClick={handleComplete} disabled={actionLoading} className="bg-primary text-background" style={{ padding: '10px 24px', borderRadius: 10, border: 'none', fontWeight: 700, cursor: 'pointer' }}>Mark as Completed ✅</button>
                    )}

                    {bounty.status === 'completed' && (
                        <div style={{ padding: '8px 20px', background: '#f0fdf4', color: '#166534', borderRadius: 10, fontWeight: 800 }}>COMPLETED ✓</div>
                    )}
                </div>
            </div>

            {/* Owner Section: Applications */}
            {isOwner && bounty.status === 'open' && (
                <div className="bg-surface border border-border" style={{ padding: 32, borderRadius: 24 }}>
                    <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>📬 Interested Helpers ({applications.length})</h2>
                    {applications.length === 0 ? (
                        <p style={{ color: '#999', textAlign: 'center' }}>No one has applied yet. Share this bounty with your peers!</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {applications.map(app => (
                                <div key={app._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 20, background: '#f9fafb', borderRadius: 16, border: '1px solid #eee' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{app.applicant?.firstName?.[0]}</div>
                                        <div>
                                            <div style={{ fontWeight: 700 }}>{app.applicant?.firstName} {app.applicant?.lastName}</div>
                                            <div style={{ fontSize: 12, color: '#888' }}>Trust Score: {app.applicant?.trustScore} • {app.message}</div>
                                        </div>
                                    </div>
                                    <button onClick={() => handleAssign(app._id)} disabled={actionLoading} className="bg-primary text-background" style={{ padding: '8px 16px', borderRadius: 8, border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>Assign Task</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Assignment Section */}
            {bounty.assignedTo && (
                <div className="bg-surface border border-border" style={{ padding: 24, borderRadius: 20 }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700 }}>👷 Assigned Developer</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--color-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{bounty.assignedTo?.firstName?.[0]}</div>
                        <div>
                            <div style={{ fontWeight: 700 }}>{bounty.assignedTo?.firstName} {bounty.assignedTo?.lastName}</div>
                            <div style={{ fontSize: 13, color: '#666' }}>Current Task Handler {isAssignedToMe && '(You!)'}</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
