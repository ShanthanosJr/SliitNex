import React, { useState, useEffect } from 'react';
import { useSoulSync } from '../../hooks/useSoulSync';

const CommunityProfile = ({ communityId, onClose, onEnterSubgroup, onShowSubgroupManager }) => {
    const { apiCall, user } = useSoulSync();
    const [community, setCommunity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('about'); // about | members | subgroups

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const data = await apiCall(`/communities/${communityId}`);
                if (data.success) {
                    setCommunity(data.community);
                }
            } catch (err) {
                console.error('Failed to fetch community details', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [communityId, apiCall]);

    if (loading) return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-md">
            <div className="animate-pulse font-serif text-2xl text-primary italic">Loading Community profile...</div>
        </div>
    );

    if (!community) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/90 backdrop-blur-xl animate-fade-in overflow-y-auto">
            <div className="bg-surface border border-divider w-full max-w-4xl max-h-[90vh] flex flex-col shadow-strong animate-scale-in overflow-hidden rounded-[32px]">
                {/* Header Section */}
                <div className="relative h-48 bg-soft-surface shrink-0 border-b border-divider">
                    <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent"></div>
                    <button 
                        onClick={onClose}
                        className="absolute top-6 right-6 z-10 w-10 h-10 rounded-full bg-background/50 backdrop-blur-md flex items-center justify-center text-text hover:bg-primary hover:text-background transition-all"
                    >
                        ✕
                    </button>
                    
                    <div className="absolute -bottom-10 left-10 flex items-end gap-6">
                        <div className="w-32 h-32 rounded-[24px] bg-surface border-4 border-background shadow-soft flex items-center justify-center text-6xl shadow-strong overflow-hidden">
                            {community.avatar && (community.avatar.startsWith('http') || community.avatar.startsWith('/')) ? (
                                <img src={community.avatar} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <span>{community.avatar || '🏛️'}</span>
                            )}
                        </div>
                        <div className="mb-4">
                            <h2 className="font-serif text-4xl text-primary mb-1">{community.name}</h2>
                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted bg-primary/5 px-2 py-1 rounded">
                                {community.category || 'Community'} Hub
                            </span>
                        </div>
                    </div>
                </div>

                {/* Navigation Tabs */}
                <div className="mt-14 px-10 border-b border-divider flex gap-8 shrink-0">
                    {['about', 'members', 'subgroups'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`pb-4 text-xs font-bold uppercase tracking-widest transition-all border-b-2 ${activeTab === tab ? 'text-primary border-primary' : 'text-text-muted border-transparent hover:text-text'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                    {activeTab === 'about' && (
                        <div className="space-y-10 animate-fade-in">
                            <section>
                                <label className="text-[10px] font-bold uppercase tracking-widest text-primary mb-4 block opacity-60">Description</label>
                                <p className="text-lg font-light leading-relaxed text-text">
                                    {community.description || "In a world of constant motion, this space stands as a sanctuary for shared visions and intellectual alchemy. A collective dedicated to the pursuit of excellence and the refinement of craft."}
                                </p>
                            </section>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <section>
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-primary mb-4 block opacity-60">Architects & Visionaries</label>
                                    <div className="flex flex-wrap gap-3">
                                        {community.admins?.map(admin => (
                                            <div key={admin._id} className="flex items-center gap-2 bg-soft-surface p-2 rounded-full border border-divider">
                                                <div className="w-6 h-6 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center text-[10px]">
                                                    {admin.profilePicture ? <img src={admin.profilePicture} className="w-full h-full object-cover" /> : admin.firstName?.[0]}
                                                </div>
                                                <span className="text-xs font-medium pr-2">{admin.firstName}</span>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {community.metadata?.work && (
                                    <section>
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-primary mb-4 block opacity-60">Primary Work / Focus</label>
                                        <p className="text-sm font-light italic text-text-secondary">{community.metadata.work}</p>
                                    </section>
                                )}
                            </div>

                            {community.rules?.length > 0 && (
                                <section className="p-6 bg-soft-surface border border-divider rounded-2xl">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-primary mb-4 block opacity-60">Community Ethos & Rules</label>
                                    <ul className="space-y-3">
                                        {community.rules.map((rule, i) => (
                                            <li key={i} className="text-sm font-light flex gap-3 text-text-secondary">
                                                <span className="text-primary font-bold">0{i+1}.</span>
                                                {rule}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {community.metadata?.externalLinks?.length > 0 && (
                                <section>
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-primary mb-4 block opacity-60">Shared Resources</label>
                                    <div className="flex flex-wrap gap-4">
                                        {community.metadata.externalLinks.map((link, i) => (
                                            <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="px-4 py-2 border border-divider rounded-xl text-xs hover:border-primary hover:text-primary transition-all">
                                                {link.label || 'Resource'} ↗
                                            </a>
                                        ))}
                                    </div>
                                </section>
                            )}
                        </div>
                    )}

                    {activeTab === 'members' && (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 animate-fade-in">
                            {community.members?.map(member => (
                                <div key={member._id} className="group p-4 bg-soft-surface border border-divider hover:border-primary transition-all rounded-2xl flex items-center gap-4 cursor-pointer">
                                    <div className="w-12 h-12 rounded-full overflow-hidden bg-surface border border-divider shadow-sm shrink-0 flex items-center justify-center font-serif text-xl">
                                        {member.profilePicture && (member.profilePicture.startsWith('http') || member.profilePicture.startsWith('/')) ? (
                                            <img src={member.profilePicture} className="w-full h-full object-cover" />
                                        ) : (
                                            <span>{member.firstName?.[0] || '🕵️'}</span>
                                        )}
                                    </div>
                                    <div className="overflow-hidden">
                                        <p className="text-sm font-medium text-text truncate">{member.firstName} {member.lastName}</p>
                                        <p className="text-[10px] uppercase tracking-tighter text-text-muted truncate">
                                            {community.admins.some(a => a._id === member._id) ? 'Admin' : 'Member'}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'subgroups' && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="flex justify-between items-center mb-4">
                                <p className="text-xs text-text-muted font-light">Collaborative subgroup circles within {community.name}.</p>
                                {community.admins.some(a => a._id === user._id) && (
                                    <button 
                                        onClick={() => { onClose(); onShowSubgroupManager(); }}
                                        className="text-[10px] font-bold uppercase tracking-widest bg-primary text-background px-4 py-2 rounded-full hover:shadow-strong transition-all"
                                    >
                                        + Create Subgroup
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {community.subgroups?.length > 0 ? community.subgroups.map(sub => (
                                    <div 
                                        key={sub._id} 
                                        onClick={() => { onEnterSubgroup(sub._id); onClose(); }}
                                        className="p-6 bg-surface border border-divider hover:border-primary transition-all rounded-3xl cursor-pointer group shadow-soft hover:shadow-strong"
                                    >
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-12 h-12 rounded-2xl bg-soft-surface flex items-center justify-center text-3xl shadow-sm border border-divider">
                                                {sub.avatar || '💬'}
                                            </div>
                                            <div>
                                                <h4 className="font-serif text-xl text-primary">{sub.name}</h4>
                                                <span className="text-[10px] uppercase font-bold tracking-widest text-text-muted">Subgroup</span>
                                            </div>
                                        </div>
                                        <p className="text-xs font-light text-text-secondary line-clamp-2 leading-relaxed">
                                            {sub.description || "A focused space for specialized collaboration and discourse."}
                                        </p>
                                        <div className="mt-4 pt-4 border-t border-divider opacity-0 group-hover:opacity-100 transition-opacity flex justify-end">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Enter Circle &rarr;</span>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="col-span-full py-20 border-2 border-dashed border-divider rounded-3xl flex flex-col items-center justify-center text-center">
                                        <div className="text-4xl opacity-20 mb-4">🌀</div>
                                        <p className="text-sm font-serif italic text-text-muted">No specialized subgroups have been manifested yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Engagement */}
                <div className="p-8 bg-soft-surface border-t border-divider flex justify-between items-center shrink-0">
                   <div className="flex -space-x-3">
                        {community.members.slice(0, 5).map((m, i) => (
                            <div key={i} className="w-8 h-8 rounded-full border-2 border-surface bg-background overflow-hidden relative z-0 hover:z-10 transition-all">
                                {m.profilePicture ? <img src={m.profilePicture} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[10px]">{m.firstName[0]}</div>}
                            </div>
                        ))}
                   </div>
                   <p className="text-xs font-light text-text-muted italic">Joined by {community.members.length} brilliant minds.</p>
                </div>
            </div>
        </div>
    );
};

export default CommunityProfile;
