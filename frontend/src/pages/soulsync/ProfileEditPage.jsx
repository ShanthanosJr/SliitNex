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
        interests: '', hobbies: '', funActivities: '', relationshipGoals: '', bio: ''
    });

    const [msg, setMsg] = useState('');

    useEffect(() => {
        if (user) {
            setFormData({
                interests: user.interests ? user.interests.join(', ') : '',
                hobbies: user.hobbies ? user.hobbies.join(', ') : '',
                funActivities: user.funActivities || '',
                relationshipGoals: user.relationshipGoals || '',
                bio: user.bio || ''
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

            const data = await apiCall('/profile', 'PATCH', payload);
            dispatch(setCredentials({ user: data.profile, token }));
            setMsg('Profile updated successfully!');
        } catch (err) {
            setMsg(`Error: ${err}`);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-6 animate-fade-in">
            <Link to="/soulsync" className="text-primary hover:underline font-bold mb-6 inline-block">&larr; Back to Hub</Link>

            <div className="bg-surface rounded-xl p-8 border border-border shadow-xl">
                <h1 className="text-3xl font-black mb-6">⚙️ Edit Soul-Sync Profile</h1>

                {msg && <div className="mb-4 p-3 rounded bg-accent/20 text-accent font-bold">{msg}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold mb-1 opacity-80">Interests (Comma Separated)</label>
                        <input type="text" value={formData.interests} onChange={e => setFormData({ ...formData, interests: e.target.value })} className="w-full p-3 bg-background border border-border rounded" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 opacity-80">Hobbies (Comma Separated)</label>
                        <input type="text" value={formData.hobbies} onChange={e => setFormData({ ...formData, hobbies: e.target.value })} className="w-full p-3 bg-background border border-border rounded" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 opacity-80">Fun Activities & Vibe</label>
                        <input type="text" value={formData.funActivities} onChange={e => setFormData({ ...formData, funActivities: e.target.value })} className="w-full p-3 bg-background border border-border rounded" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 opacity-80">Relationship Goals</label>
                        <select value={formData.relationshipGoals} onChange={e => setFormData({ ...formData, relationshipGoals: e.target.value })} className="w-full p-3 bg-background border border-border rounded">
                            <option value="">None</option>
                            <option value="friends">Friends</option>
                            <option value="study partner">Study Partner</option>
                            <option value="networking">Networking</option>
                            <option value="relationship">Relationship</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 opacity-80">Bio</label>
                        <textarea rows="4" value={formData.bio} onChange={e => setFormData({ ...formData, bio: e.target.value })} className="w-full p-3 bg-background border border-border rounded resize-none"></textarea>
                    </div>
                    <button type="submit" disabled={loading} className="w-full py-3 bg-primary text-background font-black rounded hover:opacity-90 transition-opacity mt-4 disabled:opacity-50">
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ProfileEditPage;
