import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSoulSync } from '../../hooks/useSoulSync';
import { calculateTierProgress } from '../../utils/reputation';

const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    show: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { duration: 0.55, ease: 'easeOut', delay: i * 0.08 },
    }),
};

const scaleIn = {
    hidden: { opacity: 0, scale: 0.96 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: 'easeOut' } },
};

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

    if (loading) return (
        <div className="theme-soulsync min-h-screen bg-background flex items-center justify-center">
            <motion.div
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="font-serif text-primary text-2xl"
            >
                Retrieving identity...
            </motion.div>
        </div>
    );

    if (!profile) return (
        <div className="theme-soulsync min-h-screen bg-background flex items-center justify-center font-sans text-text-muted">
            Profile not found.
        </div>
    );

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
        <motion.div
            className="theme-soulsync min-h-screen bg-background text-text font-sans"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
        >
            {/* Hero Section with Gallery */}
            <div className="bg-gradient-to-b from-primary/10 via-transparent to-background border-b border-divider">
                <div className="max-w-6xl mx-auto px-6 py-10">
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
                        {/* Main Photo & Gallery */}
                        <motion.div
                            className="lg:col-span-3 space-y-4"
                            variants={scaleIn}
                            initial="hidden"
                            animate="show"
                        >
                            <div className="relative overflow-hidden rounded-2xl border border-divider shadow-xl aspect-[4/5] bg-black/5">
                                <AnimatePresence mode="wait">
                                    <motion.img
                                        key={photoIndex}
                                        src={profilePhoto}
                                        alt={`${profile.firstName} profile`}
                                        onError={(e) => { e.target.src = 'https://placehold.co/800x1000?text=No+Photo'; }}
                                        className="w-full h-full object-cover"
                                        initial={{ opacity: 0, scale: 1.04 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.97 }}
                                        transition={{ duration: 0.4 }}
                                    />
                                </AnimatePresence>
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
                                <motion.div
                                    className="flex gap-2 overflow-x-auto px-1"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3, duration: 0.4 }}
                                >
                                    {photos.map((photo, idx) => (
                                        <motion.button
                                            key={idx}
                                            onClick={() => setPhotoIndex(idx)}
                                            whileHover={{ scale: 1.08 }}
                                            whileTap={{ scale: 0.95 }}
                                            className={`w-16 h-16 rounded-xl border-2 overflow-hidden transition-all ${photoIndex === idx ? 'border-primary' : 'border-divider hover:border-primary/70'}`}
                                        >
                                            <img src={photo} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                                        </motion.button>
                                    ))}
                                </motion.div>
                            )}
                        </motion.div>

                        {/* Profile Info Card */}
                        <motion.div
                            className="lg:col-span-2 space-y-6"
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
                        >
                            {/* Name & Identity */}
                            <motion.div
                                className="bg-surface border border-divider p-6 rounded-xl"
                                variants={fadeUp}
                                custom={0}
                                initial="hidden"
                                animate="show"
                            >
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
                                        <span className="text-text-muted font-bold text-[10px] uppercase tracking-widest block mb-1">Year &amp; Semester</span>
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
                            </motion.div>

                            {/* Trust Score Card */}
                            <motion.div
                                className="bg-surface border border-divider p-6 rounded-xl relative overflow-hidden"
                                variants={fadeUp}
                                custom={1}
                                initial="hidden"
                                animate="show"
                            >
                                {(() => {
                                    const { currentTier: tier, nextTier, progressPercentage, pointsToNext } = calculateTierProgress(profile.trustScore || 0);
                                    return (
                                        <>
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex flex-col">
                                                    <span className="text-text-muted font-bold text-[10px] uppercase tracking-widest">Ecosystem Trust</span>
                                                    <span className="text-[10px] font-bold uppercase tracking-wider mt-0.5" style={{ color: tier.color }}>
                                                        {tier.icon} {tier.label} Tier
                                                    </span>
                                                </div>
                                                <motion.span
                                                    className="text-3xl font-serif text-primary"
                                                    initial={{ opacity: 0, scale: 0.7 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
                                                >
                                                    {profile.trustScore || 0}
                                                </motion.span>
                                            </div>
                                            <div className="w-full bg-soft-surface rounded-full h-2 overflow-hidden">
                                                <motion.div
                                                    className="h-full"
                                                    style={{ backgroundColor: tier.color }}
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${progressPercentage}%` }}
                                                    transition={{ delay: 0.6, duration: 1, ease: 'easeOut' }}
                                                />
                                            </div>
                                            <div className="flex justify-between items-center mt-3">
                                                <p className="text-[10px] text-text-muted">
                                                    Community Reliability
                                                </p>
                                                {nextTier && (
                                                    <p className="text-[9px] uppercase font-bold tracking-widest text-primary/60">
                                                        {pointsToNext} pts to {nextTier.label}
                                                    </p>
                                                )}
                                            </div>
                                        </>
                                    );
                                })()}
                            </motion.div>

                            {/* Action Buttons */}
                            {connectionStatus && (
                                <motion.div
                                    className="space-y-4"
                                    variants={fadeUp}
                                    custom={2}
                                    initial="hidden"
                                    animate="show"
                                >
                                    <motion.button
                                        onClick={handleChat}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.97 }}
                                        className="w-full px-6 py-3 bg-primary text-background text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-all shadow-soft rounded-xl flex items-center justify-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                        </svg>
                                        Start Chat
                                    </motion.button>

                                    {connectionStatus.isConnected ? (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="w-full px-6 py-3 bg-emerald-100 text-emerald-800 text-xs uppercase tracking-widest font-bold border border-emerald-200 rounded-xl flex items-center justify-center gap-2"
                                        >
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                            Mutual Connection
                                        </motion.div>
                                    ) : (
                                        <div className="flex items-center justify-between gap-3">
                                            <motion.button
                                                onClick={handleConnect}
                                                disabled={actionLoading}
                                                whileHover={{ scale: 1.08 }}
                                                whileTap={{ scale: 0.93 }}
                                                className={`w-14 h-14 rounded-full flex items-center justify-center text-xl text-background shadow-lg transition-all duration-300 disabled:opacity-50 ${connectionStatus.isPending
                                                    ? 'bg-gray-400 hover:bg-gray-500'
                                                    : 'bg-gradient-to-br from-primary to-primary/80'
                                                    }`}
                                                title={connectionStatus.isPending ? 'Pending' : 'Like'}
                                            >
                                                {connectionStatus.isPending ? '⏳' : '❤'}
                                            </motion.button>

                                            <motion.button
                                                onClick={handleBookmark}
                                                disabled={actionLoading}
                                                whileHover={{ scale: 1.08 }}
                                                whileTap={{ scale: 0.93 }}
                                                className={`w-14 h-14 rounded-full flex items-center justify-center text-xl transition-all duration-300 disabled:opacity-50 ${connectionStatus.isSaved
                                                    ? 'bg-yellow-500 text-white shadow-lg hover:bg-yellow-600'
                                                    : 'bg-surface border border-divider text-text hover:bg-soft-surface'
                                                    }`}
                                                title={connectionStatus.isSaved ? 'Saved' : 'Bookmark'}
                                            >
                                                🔖
                                            </motion.button>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </motion.div>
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
                            <motion.div
                                className="bg-surface border border-divider p-8 rounded-xl"
                                variants={fadeUp}
                                custom={0}
                                initial="hidden"
                                whileInView="show"
                                viewport={{ once: true }}
                            >
                                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-4 block">About</span>
                                <p className="text-lg text-text-secondary font-light leading-relaxed italic">
                                    "{profile.bio}"
                                </p>
                            </motion.div>
                        )}

                        {/* Interests & Hobbies */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <motion.div
                                className="bg-soft-surface border border-divider p-8 rounded-xl"
                                variants={fadeUp}
                                custom={0}
                                initial="hidden"
                                whileInView="show"
                                viewport={{ once: true }}
                            >
                                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6 block">Interests &amp; Passions</span>
                                <div className="space-y-3">
                                    {profile.interests && profile.interests.length > 0 ? (
                                        profile.interests.map((interest, idx) => (
                                            <motion.div
                                                key={idx}
                                                initial={{ opacity: 0, x: -10 }}
                                                whileInView={{ opacity: 1, x: 0 }}
                                                viewport={{ once: true }}
                                                transition={{ delay: idx * 0.07, duration: 0.35 }}
                                                className="flex items-center gap-3 group"
                                            >
                                                <div className="w-2 h-2 bg-primary rounded-full" />
                                                <span className="text-sm text-text-secondary group-hover:text-primary transition-colors">{interest}</span>
                                            </motion.div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-text-muted italic">Interests not shared</p>
                                    )}
                                </div>
                            </motion.div>

                            <motion.div
                                className="bg-soft-surface border border-divider p-8 rounded-xl"
                                variants={fadeUp}
                                custom={1}
                                initial="hidden"
                                whileInView="show"
                                viewport={{ once: true }}
                            >
                                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6 block">Social Vibe</span>
                                <div className="flex flex-wrap gap-2">
                                    {profile.vibeTags && profile.vibeTags.length > 0 ? (
                                        profile.vibeTags.map((tag, idx) => (
                                            <motion.span
                                                key={idx}
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                whileInView={{ opacity: 1, scale: 1 }}
                                                viewport={{ once: true }}
                                                transition={{ delay: idx * 0.05 }}
                                                className="text-[10px] uppercase tracking-widest border border-primary/30 px-3 py-1.5 rounded-full text-primary bg-primary/5"
                                            >
                                                {tag}
                                            </motion.span>
                                        ))
                                    ) : (
                                        <p className="text-sm text-text-muted italic">Vibe not shared</p>
                                    )}
                                </div>
                            </motion.div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-8">
                        {/* Music & Vibe Section */}
                        <motion.div
                            className="bg-surface border border-divider p-8 rounded-xl"
                            variants={fadeUp}
                            custom={0}
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true }}
                        >
                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6 block">Music & Vibe</span>

                            {/* Genres */}
                            {profile.favoriteGenres && profile.favoriteGenres.length > 0 && (
                                <div className="mb-6">
                                    <span className="text-[10px] font-bold uppercase text-text-muted mb-3 block opacity-70">Genres</span>
                                    <div className="flex flex-wrap gap-2">
                                        {profile.favoriteGenres.map((genre, idx) => (
                                            <span key={idx} className="text-[10px] bg-primary/5 text-primary border border-primary/20 px-2 py-1 rounded">
                                                {genre}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Top Artists */}
                            {(profile.favoriteArtists && profile.favoriteArtists.length > 0) ? (
                                <div className="mb-6">
                                    <span className="text-[10px] font-bold uppercase text-text-muted mb-3 block opacity-70">Top Artists</span>
                                    <div className="space-y-1">
                                        {profile.favoriteArtists.filter(Boolean).slice(0, 5).map((artist, idx) => (
                                            <p key={idx} className="text-sm text-text-secondary font-serif italic">
                                                {typeof artist === 'string' ? artist : (artist.name || artist.title || 'Unknown Artist')}
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                profile.favoriteArtists && console.log('[ProfileView Debug] favoriteArtists existed but length was 0:', profile.favoriteArtists)
                            )}

                            {/* Favorite Tracks */}
                            {profile.favoriteTracks && profile.favoriteTracks.length > 0 && (
                                <div>
                                    <span className="text-[10px] font-bold uppercase text-text-muted mb-3 block opacity-70">Favorite Tracks</span>
                                    <div className="space-y-3">
                                        {profile.favoriteTracks.map((track, idx) => (
                                            <div key={idx} className="flex items-center justify-between gap-3 p-2 bg-soft-surface rounded-lg border border-divider hover:border-primary/30 transition-colors">
                                                <div className="overflow-hidden">
                                                    <p className="text-xs font-bold text-text truncate">{track.title}</p>
                                                    <p className="text-[10px] text-text-muted truncate">{track.artist}</p>
                                                </div>
                                                <a
                                                    href={track.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="px-2 py-1 bg-surface border border-divider rounded text-[9px] font-bold uppercase tracking-widest hover:bg-primary hover:text-background transition-all whitespace-nowrap"
                                                >
                                                    Open
                                                </a>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {(!profile.favoriteGenres?.length && !profile.favoriteArtists?.length && !profile.favoriteTracks?.length) && (
                                <p className="text-xs text-text-muted italic">Music taste not shared yet</p>
                            )}

                            {profile.musicProfileUrl && (
                                <div className="mt-6 pt-6 border-t border-divider">
                                    <a
                                        href={profile.musicProfileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline flex items-center gap-2"
                                    >
                                        Visit Music Profile <span className="text-lg">↗</span>
                                    </a>
                                </div>
                            )}
                        </motion.div>

                        {/* Vibe Tags */}


                        {/* Fun Activities */}
                        {Array.isArray(profile.funActivities) && profile.funActivities.length > 0 && (
                            <motion.div
                                className="bg-primary/5 border border-primary/20 p-8 rounded-xl"
                                variants={fadeUp}
                                custom={1}
                                initial="hidden"
                                whileInView="show"
                                viewport={{ once: true }}
                            >
                                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-4 block">Ideal Hangout Spots</span>
                                <div className="flex flex-wrap gap-2">
                                    {profile.funActivities.map((activity, idx) => (
                                        <span 
                                            key={idx} 
                                            className="px-3 py-1.5 bg-primary/10 border border-primary/30 text-primary text-[10px] uppercase tracking-widest rounded-full font-bold"
                                        >
                                            {activity}
                                        </span>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer spacer */}
            <div className="h-20" />
        </motion.div>
    );
};

export default SoulSyncProfilePage;
