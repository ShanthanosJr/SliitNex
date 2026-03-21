import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setCredentials } from '../redux/slices/authSlice';
import { setTheme } from '../redux/slices/themeSlice';

const LoginRegister = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        sliitId: '', password: '', firstName: '', lastName: '', email: '',
        phone: '', year: 1, semester: 1, gender: 'Prefer not to say', age: 20,
        interests: '', hobbies: '', funActivities: '', relationshipGoals: '',
        bio: '', profilePicture: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, profilePicture: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';

            // Format data
            const payload = { ...formData };
            if (!isLogin) {
                payload.interests = formData.interests.split(',').map(i => i.trim()).filter(i => i);
                payload.hobbies = formData.hobbies.split(',').map(i => i.trim()).filter(i => i);
                payload.year = parseInt(formData.year);
                payload.semester = parseInt(formData.semester);
                payload.age = parseInt(formData.age);
            }

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (!res.ok || !data.success) {
                throw new Error(data.message || 'Authentication failed');
            }

            localStorage.setItem('token', data.token);
            localStorage.setItem('userToken', data.token);
            localStorage.setItem('userInfo', JSON.stringify(data.user));

            dispatch(setCredentials({ user: data.user, token: data.token }));
            if (data.user.themePrefs) {
                dispatch(setTheme(data.user.themePrefs));
            }

            navigate('/');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center py-10 min-h-screen">
            <div className="bg-surface p-8 rounded-xl shadow-2xl w-full max-w-2xl border border-border animate-fade-in transition-all">
                <h2 className="text-3xl font-black text-center mb-6 text-primary">
                    {isLogin ? 'Welcome Back' : 'Join SLIITNEX'}
                </h2>

                {error && <div className="bg-red-500/10 border border-red-500 text-red-500 text-sm p-3 rounded mb-4">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {isLogin ? (
                        <>
                            <div>
                                <label className="block text-sm font-medium mb-1">SLIIT ID or Email</label>
                                <input
                                    type="text" name="emailOrId" placeholder="IT21xxx or email" required
                                    className="w-full p-2 bg-background border border-border rounded focus:outline-none focus:border-primary text-text"
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val.includes('@')) {
                                            setFormData({ ...formData, email: val, sliitId: '' });
                                        } else {
                                            setFormData({ ...formData, sliitId: val, email: '' });
                                        }
                                    }}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Password</label>
                                <input
                                    type="password" name="password" required
                                    className="w-full p-2 bg-background border border-border rounded focus:outline-none focus:border-primary text-text"
                                    value={formData.password} onChange={handleChange}
                                />
                            </div>
                        </>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">First Name</label>
                                <input type="text" name="firstName" required className="w-full p-2 bg-background border border-border rounded text-text" value={formData.firstName} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Last Name</label>
                                <input type="text" name="lastName" required className="w-full p-2 bg-background border border-border rounded text-text" value={formData.lastName} onChange={handleChange} />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">SLIIT ID</label>
                                <input type="text" name="sliitId" placeholder="IT2100xxxx" required className="w-full p-2 bg-background border border-border rounded text-text" value={formData.sliitId} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">SLIIT Email</label>
                                <input type="email" name="email" placeholder="xxx@my.sliit.lk" required className="w-full p-2 bg-background border border-border rounded text-text" value={formData.email} onChange={handleChange} />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Phone</label>
                                <input type="text" name="phone" className="w-full p-2 bg-background border border-border rounded text-text" value={formData.phone} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Age</label>
                                <input type="number" name="age" min="16" max="100" required className="w-full p-2 bg-background border border-border rounded text-text" value={formData.age} onChange={handleChange} />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Year</label>
                                <select name="year" className="w-full p-2 bg-background border border-border rounded text-text" value={formData.year} onChange={handleChange}>
                                    <option value={1}>1</option><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Semester</label>
                                <select name="semester" className="w-full p-2 bg-background border border-border rounded text-text" value={formData.semester} onChange={handleChange}>
                                    <option value={1}>1</option><option value={2}>2</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Gender</label>
                                <select name="gender" className="w-full p-2 bg-background border border-border rounded text-text" value={formData.gender} onChange={handleChange}>
                                    <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Relationship Goals</label>
                                <select name="relationshipGoals" className="w-full p-2 bg-background border border-border rounded text-text" value={formData.relationshipGoals} onChange={handleChange}>
                                    <option value="">None</option><option value="friends">Friends</option><option value="study partner">Study Partner</option><option value="networking">Networking</option><option value="relationship">Relationship</option>
                                </select>
                            </div>

                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-sm font-medium mb-1">Interests (comma separated)</label>
                                <input type="text" name="interests" placeholder="Gaming, Coding, Nature" className="w-full p-2 bg-background border border-border rounded text-text" value={formData.interests} onChange={handleChange} />
                                <p className="text-xs opacity-60 mt-1">This powers your generative UI theme and Soul-Sync matching!</p>
                            </div>

                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-sm font-medium mb-1">Hobbies (comma separated)</label>
                                <input type="text" name="hobbies" placeholder="Guitar, Reading" className="w-full p-2 bg-background border border-border rounded text-text" value={formData.hobbies} onChange={handleChange} />
                            </div>

                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-sm font-medium mb-1">Fun Activities & Vibe</label>
                                <input type="text" name="funActivities" placeholder="Night owl, Coffee lover" className="w-full p-2 bg-background border border-border rounded text-text" value={formData.funActivities} onChange={handleChange} />
                            </div>

                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-sm font-medium mb-1">Short Bio</label>
                                <textarea name="bio" rows="2" className="w-full p-2 bg-background border border-border rounded text-text" value={formData.bio} onChange={handleChange}></textarea>
                            </div>

                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-sm font-medium mb-1">Profile Picture (Optional)</label>
                                <input type="file" accept="image/*" onChange={handleFileChange} className="w-full p-2 bg-background border border-border rounded text-text" />
                            </div>

                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-sm font-medium mb-1">Password</label>
                                <input type="password" name="password" required className="w-full p-2 bg-background border border-border rounded text-text" value={formData.password} onChange={handleChange} />
                            </div>
                        </div>
                    )}

                    <button type="submit" disabled={loading} className="w-full py-3 bg-primary text-white font-bold rounded hover:opacity-90 transition-opacity mt-6 disabled:opacity-50">
                        {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button type="button" onClick={() => { setIsLogin(!isLogin); setError(''); }} className="text-primary font-semibold hover:underline">
                        {isLogin ? 'Register' : 'Login'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginRegister;
