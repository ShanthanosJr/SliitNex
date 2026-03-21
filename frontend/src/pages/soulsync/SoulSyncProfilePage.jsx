import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';

const SoulSyncProfilePage = () => {
    const { id } = useParams();
    const { apiCall } = useSoulSync();
    
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await apiCall(`/profile/${id}`);
                if (data.success) setProfile(data.profile);
            } catch (err) {
                console.error('Failed to load profile:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [id]);

    if (loading) return <div className="theme-soulsync min-h-screen bg-background flex items-center justify-center font-serif text-primary text-2xl animate-pulse">Retrieving identity...</div>;
    if (!profile) return <div className="theme-soulsync min-h-screen bg-background flex items-center justify-center font-sans text-text-muted">Profile not found.</div>;

    const tScore = profile.trustScore || 50;

    return (
        <div className="theme-soulsync min-h-[calc(100vh-73px)] bg-background text-text font-sans pb-32">
            
            {/* Massive Hero Header */}
            <div className="w-full bg-soft-surface border-b border-divider pt-12 pb-24 px-6 md:px-12 lg:px-24">
                <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-12 items-end">
                    
                    <div className="w-48 h-64 shrink-0 bg-background border border-divider shadow-strong relative overflow-hidden group">
                        {profile.profilePicture ? (
                            <img src={profile.profilePicture} alt="Profile" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-7xl">{profile.incognitoAvatar || '✨'}</div>
                        )}
                        {profile.isIncognito && (
                            <div className="absolute top-2 right-2 bg-text text-background text-[8px] font-bold uppercase tracking-widest px-2 py-1">Incognito</div>
                        )}
                    </div>
                    
                    <div className="flex-1 flex flex-col justify-end">
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-4 block">Ecosystem Identity</span>
                        <h1 className="font-serif text-5xl md:text-7xl text-primary leading-none mb-4">{profile.firstName} {profile.lastName}</h1>
                        <p className="text-text-secondary font-light text-lg uppercase tracking-widest border-b border-divider pb-4 inline-block w-max">
                            {profile.year ? `Year ${profile.year} • Sem ${profile.semester}` : 'Alumni'} &nbsp;|&nbsp; {profile.relationshipGoals || 'Networking'}
                        </p>
                    </div>

                    <div className="shrink-0 flex flex-col items-end gap-6">
                        <div className="text-right">
                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted block mb-1">Trust Score</span>
                            <div className="flex items-center gap-3">
                                <div className="text-4xl font-serif text-primary">{tScore}</div>
                                <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
                                    <path className="text-divider" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="2" />
                                    <path className={`text-${tScore > 75 ? 'primary' : 'text-secondary'}`} strokeDasharray={`${tScore}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="2" />
                                </svg>
                            </div>
                        </div>
                        
                        <div className="flex gap-4">
                            <Link to="/soulsync/connections" className="px-6 py-3 border border-divider text-text-secondary text-xs uppercase tracking-widest font-bold hover:border-text transition-colors">
                                Return
                            </Link>
                            <Link to={`/soulsync/chat?userId=${profile._id}`} className="px-6 py-3 bg-primary text-background text-xs uppercase tracking-widest font-bold hover:scale-105 transition-transform shadow-soft">
                                Message
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Details */}
            <div className="max-w-5xl mx-auto px-6 md:px-12 lg:px-24 py-20 flex flex-col lg:flex-row gap-20">
                <main className="flex-[2]">
                    <div className="mb-16">
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6 block">Biography</span>
                        <p className="text-text-secondary font-light leading-loose text-lg">
                            {profile.bio || "This user prefers to let their connections speak for themselves."}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 border-t border-divider pt-12">
                        <div>
                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6 block">Core Interests</span>
                            <ul className="space-y-3">
                                {(profile.interests || ['General Innovation']).map((i, idx) => (
                                    <li key={idx} className="flex items-center gap-3">
                                        <div className="w-1 h-1 bg-primary rotate-45"></div>
                                        <span className="text-sm text-text-secondary font-light tracking-wide">{i}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6 block">Leisure & Hobbies</span>
                            <ul className="space-y-3">
                                {(profile.hobbies || []).length > 0 ? profile.hobbies.map((h, idx) => (
                                    <li key={idx} className="flex items-center gap-3">
                                        <div className="w-1 h-1 border border-primary rotate-45"></div>
                                        <span className="text-sm text-text-secondary font-light tracking-wide">{h}</span>
                                    </li>
                                )) : <li className="text-sm text-text-muted font-light italic">Undisclosed hobbies</li>}
                            </ul>
                        </div>
                    </div>
                </main>
                
                <aside className="flex-[1] flex flex-col gap-12">
                    <div className="bg-surface border border-divider p-8 shadow-soft">
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6 block">Vibe Tags</span>
                        <div className="flex flex-wrap gap-2">
                            {(profile.vibeTags || ['Reserved', 'Academic']).map((tag, idx) => (
                                <span key={idx} className="text-[10px] uppercase tracking-widest border border-text px-3 py-1 rounded-sm text-text">{tag}</span>
                            ))}
                        </div>
                    </div>
                    
                    <div className="bg-soft-surface p-8 border border-divider">
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6 block">Fun Activities</span>
                        <p className="font-serif text-xl text-primary leading-tight italic">
                            "{profile.funActivities || "Exploring the campus and finding quiet spots."}"
                        </p>
                    </div>
                </aside>

            </div>
        </div>
    );
};

export default SoulSyncProfilePage;
