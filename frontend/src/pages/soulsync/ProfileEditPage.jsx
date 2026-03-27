import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';
import { setCredentials } from '../../redux/slices/authSlice';

import ProfileHero from '../../components/soulsync/profile/ProfileHero';
import AboutCard from '../../components/soulsync/profile/AboutCard';
import IdentityCard from '../../components/soulsync/profile/IdentityCard';
import InterestChips from '../../components/soulsync/profile/InterestChips';
import TrustScoreWidget from '../../components/soulsync/profile/TrustScoreWidget';
import ConnectionsPreview from '../../components/soulsync/profile/ConnectionsPreview';
import PrivacySettingsCard from '../../components/soulsync/profile/PrivacySettingsCard';
import SuggestedMatchesPreview from '../../components/soulsync/profile/SuggestedMatchesPreview';

const ProfileEditPage = () => {
    const { user, token } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { apiCall, loading } = useSoulSync();

    const [isEditing, setIsEditing] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    
    // Form state
    const [formData, setFormData] = useState({
        interests: user?.interests ? user.interests.join(', ') : '',
        hobbies: user?.hobbies ? user.hobbies.join(', ') : '',
        funActivities: user?.funActivities || '',
        relationshipGoals: user?.relationshipGoals || '',
        bio: user?.bio || '',
        vibeTags: user?.vibeTags ? user.vibeTags.join(', ') : '',
        incognitoAlias: user?.incognitoAlias || '',
        incognitoAvatar: user?.incognitoAvatar || '',
        profilePictures: user?.profilePictures || [],
        favoriteGenres: user?.favoriteGenres ? user.favoriteGenres.join(', ') : '',
        favoriteArtists: user?.favoriteArtists ? user.favoriteArtists.join(', ') : '',
        favoriteTracks: user?.favoriteTracks || []
    });


    const [msg, setMsg] = useState('');

    const toggleIncognito = async () => {
        try {
            const data = await apiCall('/incognito', 'PATCH', { isIncognito: !user.isIncognito });
            dispatch(setCredentials({ user: data.profile, token }));
        } catch (err) { }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setMsg('');
        setSaveSuccess(false);
        try {
            const formDataToSend = new FormData();
            
            // Add profile picture files
            const newFiles = formData.profilePictures.filter(pic => pic instanceof File);
            newFiles.forEach((file) => {
                formDataToSend.append('profilePictures', file);
            });
            
            // Add text fields - keep arrays as comma-separated strings for FormData
            formDataToSend.append('interests', formData.interests);
            formDataToSend.append('hobbies', formData.hobbies);
            formDataToSend.append('vibeTags', formData.vibeTags);
            formDataToSend.append('funActivities', formData.funActivities);
            formDataToSend.append('relationshipGoals', formData.relationshipGoals);
            formDataToSend.append('bio', formData.bio);
            formDataToSend.append('incognitoAlias', formData.incognitoAlias);
            formDataToSend.append('incognitoAvatar', formData.incognitoAvatar);
            formDataToSend.append('favoriteGenres', formData.favoriteGenres);
            formDataToSend.append('favoriteArtists', formData.favoriteArtists);
            formDataToSend.append('favoriteTracks', JSON.stringify(formData.favoriteTracks));


            const data = await apiCall('/profile', 'PATCH', formDataToSend, true); // true for FormData
            
            if (data.success && data.profile) {
                dispatch(setCredentials({ user: data.profile, token }));
                setMsg('Profile updated successfully!');
                setSaveSuccess(true);
                setIsEditing(false);
                
                // Redirect to profile view after 1 second
                setTimeout(() => {
                    navigate('/soulsync/profile');
                }, 1000);
            } else {
                setMsg('Failed to update profile. Please try again.');
            }
        } catch (err) {
            console.error('Profile update error:', err);
            setMsg(`Error: ${err.message || err}`);
        }
    };

    if (!user) return <div className="theme-soulsync min-h-screen bg-background animate-pulse flex items-center justify-center font-serif text-3xl text-primary">Loading Identity...</div>;

    return (
        <div className="theme-soulsync bg-background text-text font-sans min-h-[calc(100vh-64px)] pb-32 pt-8 px-4 sm:px-8 md:px-12 lg:px-20 overflow-x-hidden">
            <div className="max-w-7xl mx-auto">
                <header className="flex justify-between items-center mb-12 border-b border-divider pb-6">
                    <Link to="/soulsync" className="text-xs font-bold tracking-[0.2em] uppercase text-text-muted hover:text-primary transition-colors">
                        &larr; Back to Hub
                    </Link>
                    <div className="flex gap-4">
                        <button 
                            onClick={() => setIsEditing(!isEditing)}
                            className="px-6 py-2 border border-divider text-xs font-bold tracking-[0.15em] uppercase text-text-secondary hover:border-text hover:text-text transition-colors"
                        >
                            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                        </button>
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    {isEditing ? (
                        <motion.div 
                            key="edit"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-surface border border-divider p-10 md:p-16 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] max-w-4xl mx-auto"
                        >
                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-4 block">Refine Identity</span>
                            <h2 className="font-serif text-5xl text-primary mb-12">Edit Profile</h2>

                            {msg && (
                                <div className={`mb-8 p-4 rounded-lg text-sm tracking-widest uppercase font-bold ${
                                    saveSuccess 
                                        ? 'bg-green-100 text-green-800 border border-green-300' 
                                        : 'bg-red-100 text-red-800 border border-red-300'
                                }`}>
                                    {msg}
                                </div>
                            )}

                            <form onSubmit={handleSave} className="space-y-12">
                                <div className="space-y-8">
                                    <h3 className="font-serif text-2xl text-primary border-b border-divider pb-2">Aesthetic & Interests</h3>
                                    
                                    <div>
                                        <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Interests <span className="text-text-muted font-normal normal-case tracking-normal">(Comma Separated)</span></label>
                                        <input type="text" value={formData.interests} onChange={e => setFormData({ ...formData, interests: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors placeholder-text-muted" placeholder="e.g. Minimalist Design, Coffee, Photography" />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Hobbies <span className="text-text-muted font-normal normal-case tracking-normal">(Comma Separated)</span></label>
                                        <input type="text" value={formData.hobbies} onChange={e => setFormData({ ...formData, hobbies: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors placeholder-text-muted" placeholder="e.g. Gallery hopping, Reading" />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div>
                                            <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Favorite Music Genres <span className="text-text-muted font-normal normal-case tracking-normal">(Comma Separated)</span></label>
                                            <input type="text" value={formData.favoriteGenres} onChange={e => setFormData({ ...formData, favoriteGenres: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors placeholder-text-muted" placeholder="e.g. Dream Pop, Lo-fi, Jazz" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Top Artists <span className="text-text-muted font-normal normal-case tracking-normal">(Comma Separated)</span></label>
                                            <input type="text" value={formData.favoriteArtists} onChange={e => setFormData({ ...formData, favoriteArtists: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors placeholder-text-muted" placeholder="e.g. Beach House, Chet Baker" />
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Favorite Tracks</label>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {formData.favoriteTracks.map((track, idx) => (
                                                <div key={idx} className="p-4 bg-soft-surface border border-divider rounded-xl relative group">
                                                    <button 
                                                        type="button" 
                                                        onClick={() => {
                                                            const newTracks = formData.favoriteTracks.filter((_, i) => i !== idx);
                                                            setFormData({ ...formData, favoriteTracks: newTracks });
                                                        }}
                                                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700"
                                                    >
                                                        Delete
                                                    </button>
                                                    <p className="text-sm font-bold text-text truncate">{track.title || 'Untitled'}</p>
                                                    <p className="text-[10px] text-text-muted italic truncate">{track.artist || 'Unknown'}</p>
                                                </div>
                                            ))}
                                            {formData.favoriteTracks.length < 5 && (
                                                <button 
                                                    type="button"
                                                    onClick={() => {
                                                        const title = prompt('Enter track title:');
                                                        const artist = prompt('Enter artist name:');
                                                        const url = prompt('Enter external URL (Spotify/YouTube):');
                                                        if (title && artist && url) {
                                                            setFormData({ 
                                                                ...formData, 
                                                                favoriteTracks: [...formData.favoriteTracks, { title, artist, url }] 
                                                            });
                                                        }
                                                    }}
                                                    className="p-4 border border-dashed border-divider rounded-xl flex flex-col items-center justify-center hover:border-primary transition-colors text-text-muted hover:text-primary"
                                                >
                                                    <span className="text-xl">+</span>
                                                    <span className="text-[10px] font-bold tracking-widest uppercase">Add Track</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>


                                <div className="space-y-8 pt-6">
                                    <h3 className="font-serif text-2xl text-primary border-b border-divider pb-2">Vibe & Intentions</h3>

                                    <div>
                                        <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Fun Activities & Vibe</label>
                                        <input type="text" value={formData.funActivities} onChange={e => setFormData({ ...formData, funActivities: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors placeholder-text-muted" placeholder="Describe your weekend ideal..." />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Vibe Tags (Comma Separated)</label>
                                        <input type="text" value={formData.vibeTags} onChange={e => setFormData({ ...formData, vibeTags: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors placeholder-text-muted" placeholder="e.g. Calm, Creative, Analytical" />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Relationship Goals</label>
                                        <select value={formData.relationshipGoals} onChange={e => setFormData({ ...formData, relationshipGoals: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-serif italic pb-2 focus:outline-none focus:border-text transition-colors cursor-pointer text-text-secondary">
                                            <option value="">Undisclosed</option>
                                            <option value="friends">Friends</option>
                                            <option value="study partner">Study Partner</option>
                                            <option value="networking">Networking</option>
                                            <option value="relationship">Relationship</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-8 pt-6">
                                    <h3 className="font-serif text-2xl text-primary border-b border-divider pb-2">Biography & Identity</h3>

                                    <div>
                                        <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Profile Photos</label>
                                        <div className="space-y-4">
                                            <div className="flex flex-wrap gap-4">
                                                {formData.profilePictures.map((photo, index) => (
                                                    <div key={index} className="relative w-20 h-20 rounded-lg border border-divider bg-soft-surface shadow-sm overflow-hidden">
                                                        <img 
                                                            src={photo instanceof File ? URL.createObjectURL(photo) : photo} 
                                                            alt={`Photo ${index + 1}`} 
                                                            className="w-full h-full object-cover" 
                                                        />
                                                        <button 
                                                            type="button"
                                                            onClick={() => {
                                                                const newPictures = formData.profilePictures.filter((_, i) => i !== index);
                                                                setFormData({ ...formData, profilePictures: newPictures });
                                                            }}
                                                            className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ))}
                                                {formData.profilePictures.length < 5 && (
                                                    <label className="w-20 h-20 border-2 border-dashed border-divider rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                                                        <span className="text-2xl text-text-muted">+</span>
                                                        <span className="text-xs text-text-muted mt-1">Add</span>
                                                        <input 
                                                            type="file" 
                                                            accept="image/*" 
                                                            multiple 
                                                            className="hidden" 
                                                            onChange={(e) => {
                                                                const newFiles = Array.from(e.target.files);
                                                                const totalFiles = formData.profilePictures.length + newFiles.length;
                                                                if (totalFiles > 5) {
                                                                    setMsg('Maximum 5 photos allowed');
                                                                    return;
                                                                }
                                                                setFormData({ 
                                                                    ...formData, 
                                                                    profilePictures: [...formData.profilePictures, ...newFiles] 
                                                                });
                                                                setMsg('');
                                                            }} 
                                                        />
                                                    </label>
                                                )}
                                            </div>
                                            <p className="text-xs text-text-muted font-light">
                                                Upload up to 5 photos to showcase your personality. You can reorder by removing and re-adding photos.
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Bio</label>
                                        <textarea rows="4" value={formData.bio} onChange={e => setFormData({ ...formData, bio: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors placeholder-text-muted resize-none overflow-hidden" placeholder="Tell a short story about yourself..."></textarea>
                                    </div>
                                </div>

                                <div className="space-y-8 pt-6">
                                    <h3 className="font-serif text-2xl text-primary border-b border-divider pb-2">Incognito Persona</h3>

                                    <div className="flex flex-col md:flex-row gap-8">
                                        <div className="flex-1">
                                            <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Alias Generation (Optional)</label>
                                            <input type="text" value={formData.incognitoAlias} onChange={e => setFormData({ ...formData, incognitoAlias: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors placeholder-text-muted" placeholder="e.g. Midnight Owl" />
                                        </div>
                                        <div className="w-full md:w-32">
                                            <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Avatar</label>
                                            <input type="text" value={formData.incognitoAvatar} onChange={e => setFormData({ ...formData, incognitoAvatar: e.target.value })} className="w-full bg-transparent border-b border-divider text-3xl pb-2 focus:outline-none focus:border-text transition-colors text-center" placeholder="🕵️" />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-10 flex justify-end gap-6">
                                    <button type="button" onClick={() => setIsEditing(false)} className="px-8 py-3 bg-transparent border border-divider text-text-secondary text-xs uppercase tracking-[0.15em] font-bold hover:border-text transition-colors disabled:opacity-50" disabled={loading}>
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={loading || saveSuccess} className="px-10 py-3 bg-primary text-background text-xs uppercase tracking-[0.15em] font-bold shadow-soft hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                                        {loading ? (
                                            <>
                                                <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                                Saving...
                                            </>
                                        ) : saveSuccess ? (
                                            <>
                                                <span>✓ Saved!</span>
                                            </>
                                        ) : (
                                            'Save Profile'
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="dashboard"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="w-full"
                        >
                            <ProfileHero user={user} />
                            
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                                <div className="lg:col-span-8 flex flex-col gap-10">
                                    <AboutCard user={user} />
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                        <InterestChips title="Interests" subtitle="Intellectual Pursuits" interests={user.interests} />
                                        <InterestChips title="Hobbies" subtitle="Leisure Time" interests={user.hobbies} />
                                    </div>
                                    
                                    <SuggestedMatchesPreview />
                                </div>

                                <div className="lg:col-span-4 flex flex-col gap-10">
                                    <IdentityCard user={user} />
                                    <TrustScoreWidget score={user.trustScore || 50} />
                                    <ConnectionsPreview />
                                    <PrivacySettingsCard user={user} onToggleIncognito={toggleIncognito} />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default ProfileEditPage;
