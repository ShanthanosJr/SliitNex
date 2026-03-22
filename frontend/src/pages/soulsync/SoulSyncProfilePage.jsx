import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';

const SoulSyncProfilePage = () => {
    const { id } = useParams();
    const { apiCall } = useSoulSync();
    const navigate = useNavigate();
    
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [connectionStatus, setConnectionStatus] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [photoIndex, setPhotoIndex] = useState(0);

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

        const fetchConnectionStatus = async () => {
            try {
                const data = await apiCall(`/connection-status/${id}`);
                if (data.success) setConnectionStatus(data.connectionStatus);
            } catch (err) {
                console.error('Failed to load connection status:', err);
            }
        };

        fetchProfile();
        fetchConnectionStatus();
    }, [id]);

    const handleConnect = async () => {
        setActionLoading(true);
        try {
            const data = await apiCall('/connect', 'POST', { targetUserId: id });
            if (data.success) {
                // Refresh connection status
                const statusData = await apiCall(`/connection-status/${id}`);
                if (statusData.success) setConnectionStatus(statusData.connectionStatus);
            }
        } catch (err) {
            console.error('Failed to connect:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleBookmark = async () => {
        setActionLoading(true);
        try {
            const data = await apiCall('/save', 'POST', { targetUserId: id });
            if (data.success) {
                // Refresh connection status
                const statusData = await apiCall(`/connection-status/${id}`);
                if (statusData.success) setConnectionStatus(statusData.connectionStatus);
            }
        } catch (err) {
            console.error('Failed to bookmark:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleChat = () => {
        navigate(`/soulsync/chat?userId=${id}`);
    };

    if (loading) return <div className="theme-soulsync min-h-screen bg-background flex items-center justify-center font-serif text-primary text-2xl animate-pulse">Retrieving identity...</div>;
    if (!profile) return <div className="theme-soulsync min-h-screen bg-background flex items-center justify-center font-sans text-text-muted">Profile not found.</div>;

    const tScore = profile.trustScore || 50;
    const photos = Array.isArray(profile.profilePictures) ? profile.profilePictures.filter(Boolean) : [];
    if (profile.profilePicture && !photos.includes(profile.profilePicture)) {
        photos.unshift(profile.profilePicture);
    }
    const hasPhotos = photos.length > 0;
    const currentPhoto = hasPhotos ? photos[photoIndex % photos.length] : null;
    const profilePhoto = profile.isIncognito
        ? (profile.incognitoAvatar || '🕵️')
        : (currentPhoto || profile.profilePicture || profile.incognitoAvatar || 'https://placehold.co/800x1000?text=No+Photo');

    return (
        <div className="theme-soulsync min-h-screen bg-background text-text font-sans">
            {/* Header badge (no fixed navbar) 
            <div className="max-w-6xl mx-auto px-6 py-4">
                <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-soft-surface border border-divider text-xs font-semibold tracking-wider text-text-secondary">
                    <span className="inline-block w-2 h-2 rounded-full bg-primary"></span>
                    SoulSync profile • trust {tScore}
                </div>
            </div> */}

            {/* Hero Section with Gallery */}
            <div className="bg-gradient-to-b from-primary/10 via-transparent to-background border-b border-divider">
                <div className="max-w-6xl mx-auto px-6 py-10">
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
                        {/* Main Photo & Gallery */}
                        <div className="lg:col-span-3 space-y-4">
                            <div className="relative overflow-hidden rounded-2xl border border-divider shadow-xl aspect-[4/5] bg-black/5">
                                <img
                                    src={profilePhoto}
                                    alt={`${profile.firstName} profile`}
                                    onError={(e) => { e.target.src = 'https://placehold.co/800x1000?text=No+Photo'; }}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/60 to-transparent p-4">
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-sm text-background/90 uppercase tracking-widest font-bold">{profile.year ? `Y${profile.year} S${profile.semester}` : 'Alumni'}</p>
                                            <h2 className="text-2xl md:text-3xl font-serif text-white leading-tight">{profile.firstName} {profile.lastName}</h2>
                                        </div>
                                        <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-widest bg-primary/90 text-background rounded-full">{profile.isIncognito ? 'Incognito' : profile.gender || '—'}</span>
                                    </div>
                                </div>
                            </div>

                            {photos.length > 1 && (
                                <div className="flex gap-2 overflow-x-auto px-1">
                                    {photos.map((photo, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setPhotoIndex(idx)}
                                            className={`w-16 h-16 rounded-xl border-2 overflow-hidden transition-all ${photoIndex === idx ? 'border-primary' : 'border-divider hover:border-primary/70'}`}>
                                            <img src={photo} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Profile Info Card */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Name & Identity */}
                            <div className="bg-surface border border-divider p-6 rounded-xl">
                                <div className="mb-6">
                                    <div className="flex items-start justify-between mb-3">
                                        <div>
                                            <h1 className="font-serif text-4xl text-primary leading-tight">
                                                {profile.firstName} {profile.lastName}
                                            </h1>
                                            <p className="text-sm text-text-secondary mt-1">
                                                {profile.age ? `${profile.age} years old` : 'Age not disclosed'}
                                            </p>
                                        </div>
                                        {profile.isIncognito && (
                                            <span className="bg-text text-background text-[8px] font-bold uppercase tracking-widest px-2 py-1 rounded">
                                                Incognito
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Academic Info */}
                                <div className="space-y-3 pb-6 border-b border-divider">
                                    <div className="text-sm">
                                        <span className="text-text-muted font-bold text-[10px] uppercase tracking-widest block mb-1">Year & Semester</span>
                                        <span className="text-text">{profile.year ? `Year ${profile.year}, Semester ${profile.semester}` : 'Alumni'}</span>
                                    </div>
                                    {profile.gender && (
                                        <div className="text-sm">
                                            <span className="text-text-muted font-bold text-[10px] uppercase tracking-widest block mb-1">Gender</span>
                                            <span className="text-text capitalize">{profile.gender}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Relationship Goals */}
                                <div className="pt-6">
                                    <span className="text-text-muted font-bold text-[10px] uppercase tracking-widest block mb-2">Looking For...</span>
                                    <div className="inline-block bg-primary/10 text-primary font-serif text-lg px-4 py-2 rounded-lg italic border border-primary/20">
                                        {profile.relationshipGoals || 'Networking'}
                                    </div>
                                </div>
                            </div>

                            {/* Trust Score Card */}
                            <div className="bg-surface border border-divider p-6 rounded-xl">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-text-muted font-bold text-[10px] uppercase tracking-widest">Ecosystem Trust</span>
                                    <span className="text-3xl font-serif text-primary">{tScore}</span>
                                </div>
                                <div className="w-full bg-soft-surface rounded-full h-2 overflow-hidden">
                                    <div 
                                        className="h-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-300"
                                        style={{ width: `${tScore}%` }}
                                    />
                                </div>
                                <p className="text-xs text-text-muted mt-3">
                                    Based on community interactions & connections
                                </p>
                            </div>

                            {/* Action Buttons */}
                            {connectionStatus && (
                                <div className="space-y-4">
                                    {/* Chat Button - Always available */}
                                    <button
                                        onClick={handleChat}
                                        className="w-full px-6 py-3 bg-primary text-background text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-all shadow-soft rounded-xl flex items-center justify-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                        </svg>
                                        Start Chat
                                    </button>

                                    {connectionStatus.isConnected ? (
                                        <div className="w-full px-6 py-3 bg-emerald-100 text-emerald-800 text-xs uppercase tracking-widest font-bold border border-emerald-200 rounded-xl flex items-center justify-center gap-2">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                            Mutual Connection
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between gap-3">
                                            <button
                                                onClick={handleConnect}
                                                disabled={actionLoading}
                                                className={`w-14 h-14 rounded-full flex items-center justify-center text-xl text-background shadow-lg transition-all duration-300 disabled:opacity-50 ${
                                                    connectionStatus.isPending
                                                        ? 'bg-gray-400 hover:bg-gray-500'
                                                        : 'bg-gradient-to-br from-primary to-primary/80 hover:scale-[1.05]'
                                                }`}
                                                title={connectionStatus.isPending ? 'Pending' : 'Like'}
                                            >
                                                {connectionStatus.isPending ? '⏳' : '❤'}
                                            </button>

                                            <button
                                                onClick={handleBookmark}
                                                disabled={actionLoading}
                                                className={`w-14 h-14 rounded-full flex items-center justify-center text-xl transition-all duration-300 disabled:opacity-50 ${
                                                    connectionStatus.isSaved
                                                        ? 'bg-yellow-500 text-white shadow-lg hover:bg-yellow-600'
                                                        : 'bg-surface border border-divider text-text hover:bg-soft-surface'
                                                }`}
                                                title={connectionStatus.isSaved ? 'Saved' : 'Bookmark'}
                                            >
                                                🔖
                                            </button>

                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Sections */}
            <div className="max-w-6xl mx-auto px-6 py-16">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-12">
                        {/* Biography */}
                        {profile.bio && (
                            <div className="bg-surface border border-divider p-8 rounded-xl">
                                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-4 block">About</span>
                                <p className="text-lg text-text-secondary font-light leading-relaxed italic">
                                    "{profile.bio}"
                                </p>
                            </div>
                        )}

                        {/* Interests & Hobbies */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Interests */}
                            <div className="bg-soft-surface border border-divider p-8 rounded-xl">
                                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6 block">Interests & Passions</span>
                                <div className="space-y-3">
                                    {profile.interests && profile.interests.length > 0 ? (
                                        profile.interests.map((interest, idx) => (
                                            <div key={idx} className="flex items-center gap-3 group">
                                                <div className="w-2 h-2 bg-primary rounded-full"></div>
                                                <span className="text-sm text-text-secondary group-hover:text-primary transition-colors">{interest}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-text-muted italic">Interests not shared</p>
                                    )}
                                </div>
                            </div>

                            {/* Hobbies */}
                            <div className="bg-soft-surface border border-divider p-8 rounded-xl">
                                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6 block">Leisure & Hobbies</span>
                                <div className="space-y-3">
                                    {profile.hobbies && profile.hobbies.length > 0 ? (
                                        profile.hobbies.map((hobby, idx) => (
                                            <div key={idx} className="flex items-center gap-3 group">
                                                <div className="w-2 h-2 border-2 border-primary rounded-full"></div>
                                                <span className="text-sm text-text-secondary group-hover:text-primary transition-colors">{hobby}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-text-muted italic">Hobbies not shared</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-8">
                        {/* Vibe Tags */}
                        {profile.vibeTags && profile.vibeTags.length > 0 && (
                            <div className="bg-surface border border-divider p-8 rounded-xl">
                                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6 block">Vibe Personality</span>
                                <div className="flex flex-wrap gap-2">
                                    {profile.vibeTags.map((tag, idx) => (
                                        <span 
                                            key={idx} 
                                            className="text-xs uppercase tracking-widest border border-primary px-3 py-2 rounded-full text-primary bg-primary/5 hover:bg-primary/10 transition-colors"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Fun Activities */}
                        {profile.funActivities && (
                            <div className="bg-primary/5 border border-primary/20 p-8 rounded-xl">
                                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-4 block">Ideal Hangout</span>
                                <p className="font-serif text-lg text-primary leading-relaxed italic">
                                    "{profile.funActivities}"
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer spacer */}
            <div className="h-20"></div>
        </div>
    );
};

export default SoulSyncProfilePage;
