import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setCredentials } from '../../redux/slices/authSlice';
import { useSoulSync } from '../../hooks/useSoulSync';

const ProfileEditPage = () => {
    const { user, token } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const { apiCall, loading } = useSoulSync();

    const [formData, setFormData] = useState({
        interests: '', hobbies: '', funActivities: '', relationshipGoals: '', bio: '',
        vibeTags: '', incognitoAlias: '', incognitoAvatar: ''
    });

    const [msg, setMsg] = useState('');

    useEffect(() => {
        if (user) {
            setFormData({
                interests: user.interests ? user.interests.join(', ') : '',
                hobbies: user.hobbies ? user.hobbies.join(', ') : '',
                funActivities: user.funActivities || '',
                relationshipGoals: user.relationshipGoals || '',
                bio: user.bio || '',
                vibeTags: user.vibeTags ? user.vibeTags.join(', ') : '',
                incognitoAlias: user.incognitoAlias || '',
                incognitoAvatar: user.incognitoAvatar || ''
            });
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg('');
        try {
            const payload = { ...formData };
            payload.interests = formData.interests.split(',').map(i => i.trim()).filter(i => i);
            payload.hobbies = formData.hobbies.split(',').map(i => i.trim()).filter(i => i);
            payload.vibeTags = formData.vibeTags.split(',').map(i => i.trim()).filter(i => i);

            const data = await apiCall('/profile', 'PATCH', payload);
            dispatch(setCredentials({ user: data.profile, token }));
            setMsg('Profile updated successfully!');
        } catch (err) {
            setMsg(`Error: ${err}`);
        }
    };

    return (
        <div className="theme-soulsync bg-background text-text font-sans min-h-[calc(100vh-64px)] p-4 sm:p-8 md:p-12 mb-0 pb-20">
            <div className="max-w-3xl mx-auto animate-fade-in mt-4">
                <div className="flex justify-between items-center mb-16 pb-4 border-b border-divider">
                    <Link to="/soulsync" className="text-sm font-bold tracking-widest uppercase opacity-60 hover:opacity-100 hover:text-primary transition-all duration-300">
                        &larr; Back to Hub
                    </Link>
                </div>

                <div className="mb-16">
                    <span className="text-xs font-bold uppercase tracking-widest text-text-muted mb-4 block">Persona</span>
                    <h1 className="font-serif text-5xl md:text-6xl font-normal text-primary">Edit Profile.</h1>
                </div>

                <div className="bg-surface p-8 md:p-16 border border-divider shadow-soft">
                    {msg && <div className="mb-10 text-sm tracking-widest uppercase font-bold text-accent">{msg}</div>}

                    <form onSubmit={handleSubmit} className="space-y-12">
                        {/* Section 1 */}
                        <div className="space-y-8">
                            <h3 className="font-serif text-2xl text-primary border-b border-divider pb-2">Aesthetic & Interests</h3>
                            
                            <div>
                                <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Interests <span className="text-text-muted font-normal normal-case tracking-normal">(Comma Separated)</span></label>
                                <input type="text" value={formData.interests} onChange={e => setFormData({ ...formData, interests: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted" placeholder="e.g. Minimalist Design, Coffee, Photography" />
                            </div>
                            
                            <div>
                                <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Hobbies <span className="text-text-muted font-normal normal-case tracking-normal">(Comma Separated)</span></label>
                                <input type="text" value={formData.hobbies} onChange={e => setFormData({ ...formData, hobbies: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted" placeholder="e.g. Gallery hopping, Reading" />
                            </div>
                        </div>

                        {/* Section 2 */}
                        <div className="space-y-8 pt-6">
                            <h3 className="font-serif text-2xl text-primary border-b border-divider pb-2">Vibe & Intentions</h3>

                            <div>
                                <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Fun Activities & Vibe</label>
                                <input type="text" value={formData.funActivities} onChange={e => setFormData({ ...formData, funActivities: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted" placeholder="Describe your weekend ideal..." />
                            </div>

                            <div>
                                <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Relationship Goals</label>
                                <select value={formData.relationshipGoals} onChange={e => setFormData({ ...formData, relationshipGoals: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-serif italic pb-2 focus:outline-none focus:border-primary transition-colors cursor-pointer text-text-secondary">
                                    <option value="">None</option>
                                    <option value="friends">Friends</option>
                                    <option value="study partner">Study Partner</option>
                                    <option value="networking">Networking</option>
                                    <option value="relationship">Relationship</option>
                                </select>
                            </div>
                        </div>

                        {/* Section 3 */}
                        <div className="space-y-8 pt-6">
                            <h3 className="font-serif text-2xl text-primary border-b border-divider pb-2">Biography</h3>

                            <div>
                                <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Bio</label>
                                <textarea rows="3" value={formData.bio} onChange={e => setFormData({ ...formData, bio: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted resize-none overflow-hidden" placeholder="Tell a short story about yourself..."></textarea>
                            </div>
                        </div>

                        {/* Section 4 */}
                        <div className="space-y-8 pt-6">
                            <h3 className="font-serif text-2xl text-primary border-b border-divider pb-2">Privacy & Incognito State</h3>

                            <div className="flex gap-8">
                                <div className="flex-1">
                                    <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Alias Generation (Optional)</label>
                                    <input type="text" value={formData.incognitoAlias} onChange={e => setFormData({ ...formData, incognitoAlias: e.target.value })} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted" placeholder="e.g. Midnight Owl" />
                                </div>
                                <div className="w-24">
                                    <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Avatar</label>
                                    <input type="text" value={formData.incognitoAvatar} onChange={e => setFormData({ ...formData, incognitoAvatar: e.target.value })} className="w-full bg-transparent border-b border-divider text-3xl pb-2 focus:outline-none focus:border-primary transition-colors text-center" placeholder="🕵️" />
                                </div>
                            </div>
                        </div>

                        <div className="pt-8">
                            <button type="submit" disabled={loading} className="w-full md:w-auto px-12 py-4 bg-primary text-background text-sm font-bold uppercase tracking-widest hover:shadow-strong transition-all duration-500 disabled:opacity-50 disabled:shadow-none hover:-translate-y-1">
                                {loading ? 'Saving Changes...' : 'Save Profile'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProfileEditPage;
