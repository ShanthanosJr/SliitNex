import React, { useState, useEffect, useRef } from 'react';
import { useSynergyAPI } from '../../../services/synergyService';
import { useSelector } from 'react-redux';

export default function ContractsHistory() {
    const api = useSynergyAPI();
    const { user } = useSelector(s => s.auth);
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('active'); // active, completed, all

    const fetchedRef = useRef(false);
    useEffect(() => {
        if (fetchedRef.current || !user?._id) return;
        fetchedRef.current = true;
        (async () => {
            try {
                const res = await api.getContracts();
                setContracts(res.contracts || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        })();
    }, [user?._id]);

    const filtered = contracts.filter(c => {
        if (filter === 'all') return true;
        return c.status === filter;
    });

    return (
        <div className="animate-fade-in" style={{ maxWidth: 1000, margin: '0 auto', padding: '24px' }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>📜 Collaboration History</h1>
                <p style={{ color: '#888', marginTop: 4 }}>View your active handshakes and completed project milestones.</p>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 32, padding: 4, background: '#f1f5f9', borderRadius: 12, width: 'fit-content' }}>
                {['active', 'completed', 'all'].map(t => (
                    <button 
                        key={t}
                        onClick={() => setFilter(t)}
                        style={{ 
                            padding: '10px 24px', 
                            borderRadius: 10, 
                            border: 'none', 
                            fontSize: 14, 
                            fontWeight: 700, 
                            textTransform: 'capitalize',
                            cursor: 'pointer',
                            background: filter === t ? 'white' : 'transparent',
                            color: filter === t ? 'var(--color-primary)' : '#64748b',
                            boxShadow: filter === t ? '0 2px 8px rgba(0,0,0,0.05)' : 'none'
                        }}
                    >
                        {t}
                    </button>
                ))}
            </div>

            {loading ? (
                <div style={{ padding: 40, textAlign: 'center' }}>Loading history...</div>
            ) : filtered.length === 0 ? (
                <div style={{ padding: 60, textAlign: 'center', background: '#f9f9f9', borderRadius: 24, border: '1px dashed #ddd' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🤝</div>
                    <h3 style={{ margin: 0, color: '#666' }}>No {filter} collaborations found.</h3>
                    <p style={{ color: '#888' }}>Join a project or post a bounty to start your journey!</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {filtered.map(contract => (
                        <ContractCard key={contract._id} contract={contract} currentUser={user} />
                    ))}
                </div>
            )}
        </div>
    );
}

function ContractCard({ contract, currentUser }) {
    const isOwner = contract.owner?._id === currentUser?._id;
    const isProject = contract.type === 'project';
    
    return (
        <div className="bg-surface border border-border" style={{ padding: 28, borderRadius: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                <div style={{ width: 60, height: 60, borderRadius: 16, background: isProject ? '#eff6ff' : '#fffbeb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                    {isProject ? '📁' : '💰'}
                </div>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', background: contract.status === 'active' ? '#f0fdf4' : '#f1f5f9', color: contract.status === 'active' ? '#166534' : '#64748b', borderRadius: 20 }}>{contract.status.toUpperCase()}</span>
                        <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', background: '#f5f3ff', color: '#5b21b6', borderRadius: 20 }}>{isProject ? 'PROJECT' : 'BOUNTY'}</span>
                    </div>
                    <h3 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 800 }}>{contract.title}</h3>
                    <p style={{ margin: 0, fontSize: 14, color: '#666' }}>
                        {isOwner ? `Helping: ${contract.helper?.firstName} ${contract.helper?.lastName}` : `Owner: ${contract.owner?.firstName} ${contract.owner?.lastName}`}
                    </p>
                </div>
            </div>

            <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>AGREED ON</div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{new Date(contract.agreedAt).toLocaleDateString()}</div>
                {contract.completedAt && (
                    <div style={{ marginTop: 8 }}>
                        <div style={{ fontSize: 11, color: '#999' }}>COMPLETED ON</div>
                        <div style={{ fontWeight: 700, fontSize: 13, color: '#10b981' }}>{new Date(contract.completedAt).toLocaleDateString()}</div>
                    </div>
                )}
            </div>
        </div>
    );
}
