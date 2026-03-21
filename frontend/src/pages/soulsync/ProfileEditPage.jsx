import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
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
    const { apiCall, loading } = useSoulSync();

    const [isEditing, setIsEditing] = useState(false);
    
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
        profilePicture: user?.profilePicture || ''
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
        try {
            const payload = { ...formData };
            payload.interests = formData.interests.split(',').map(i => i.trim()).filter(i => i);
            payload.hobbies = formData.hobbies.split(',').map(i => i.trim()).filter(i => i);
            payload.vibeTags = formData.vibeTags.split(',').map(i => i.trim()).filter(i => i);

            const data = await apiCall('/profile', 'PATCH', payload);
            dispatch(setCredentials({ user: data.profile, token }));
            setIsEditing(false);
        } catch (err) {
            setMsg(`Error: ${err}`);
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

                            {msg && <div className="mb-8 text-sm tracking-widest uppercase font-bold text-accent">{msg}</div>}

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
                                        <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Profile Picture (Image URL)</label>
                                        <input type="text" value={formData.profilePicture} onChange={e => setFormData({ ...formData, profilePicture: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors placeholder-text-muted" placeholder="https://example.com/avatar.jpg" />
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
                                    <button type="button" onClick={() => setIsEditing(false)} className="px-8 py-3 bg-transparent border border-divider text-text-secondary text-xs uppercase tracking-[0.15em] font-bold hover:border-text transition-colors">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={loading} className="px-10 py-3 bg-primary text-background text-xs uppercase tracking-[0.15em] font-bold shadow-soft hover:-translate-y-1 transition-all duration-300 disabled:opacity-50">
                                        {loading ? 'Saving...' : 'Save Profile'}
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
