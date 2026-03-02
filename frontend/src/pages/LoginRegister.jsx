import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setCredentials } from '../redux/slices/authSlice';
import { setTheme } from '../redux/slices/themeSlice';

const LoginRegister = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ sliitId: '', password: '', name: '', email: '', interests: '' });
    const [error, setError] = useState('');

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            // Stubbing the real API call for now. In a full implementation, use axios to hit /api/auth/*
            // const res = await axios.post(`/api/auth/${isLogin ? 'login' : 'register'}`, formData);

            // Fake Response
            const fakeUser = {
                _id: '123',
                sliitId: formData.sliitId,
                name: isLogin ? 'Test User' : formData.name,
                email: formData.email,
                interests: formData.interests ? formData.interests.split(',').map(i => i.trim()) : ['Coding'],
            };

            const themePrefs = isLogin ? { mode: 'dark', primaryColor: '#3b82f6' } :
                generateMockThemeResponse(fakeUser.interests); // Simulated generative theme

            fakeUser.themePrefs = themePrefs;

            dispatch(setCredentials({ user: fakeUser, token: 'fake-jwt-token' }));
            dispatch(setTheme(themePrefs));

            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed');
        }
    };

    const generateMockThemeResponse = (interests) => {
        const text = interests.join(' ').toLowerCase();
        if (text.includes('gaming')) return { mode: 'cyberpunk', primaryColor: '#00ff00' };
        if (text.includes('nature')) return { mode: 'nature', primaryColor: '#10b981' };
        if (text.includes('minimal')) return { mode: 'minimalist', primaryColor: '#64748b' };
        return { mode: 'dark', primaryColor: '#8b5cf6' };
    };

    return (
        <div className="flex justify-center items-center min-h-[80vh]">
            <div className="bg-surface p-8 rounded-xl shadow-2xl w-full max-w-md border border-border animate-fade-in transition-all">
                <h2 className="text-3xl font-black text-center mb-6 text-primary">
                    {isLogin ? 'Welcome Back' : 'Join SLIITNEX'}
                </h2>

                {error && <div className="bg-red-500/10 border border-red-500 text-red-500 text-sm p-3 rounded mb-4">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">SLIIT ID</label>
                        <input
                            type="text" name="sliitId" placeholder="SLIIT/202X/XXX" required
                            className="w-full p-2 bg-background border border-border rounded focus:outline-none focus:border-primary text-text transition-colors"
                            value={formData.sliitId} onChange={handleChange}
                        />
                    </div>

                    {!isLogin && (
                        <>
                            <div>
                                <label className="block text-sm font-medium mb-1">Name</label>
                                <input type="text" name="name" required className="w-full p-2 bg-background border border-border rounded focus:outline-none focus:border-primary text-text transition-colors" value={formData.name} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Email</label>
                                <input type="email" name="email" required placeholder="xyz@sliit.lk" className="w-full p-2 bg-background border border-border rounded focus:outline-none focus:border-primary text-text transition-colors" value={formData.email} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Interests (comma separated)</label>
                                <input type="text" name="interests" placeholder="Gaming, Coding, Nature" className="w-full p-2 bg-background border border-border rounded focus:outline-none focus:border-primary text-text transition-colors" value={formData.interests} onChange={handleChange} />
                                <p className="text-xs opacity-60 mt-1">This powers your generative UI theme!</p>
                            </div>
                        </>
                    )}

                    <div>
                        <label className="block text-sm font-medium mb-1">Password</label>
                        <input
                            type="password" name="password" required
                            className="w-full p-2 bg-background border border-border rounded focus:outline-none focus:border-primary text-text transition-colors"
                            value={formData.password} onChange={handleChange}
                        />
                    </div>

                    <button type="submit" className="w-full py-3 bg-primary text-white font-bold rounded hover:opacity-90 transition-opacity mt-4">
                        {isLogin ? 'Login' : 'Register'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button onClick={() => setIsLogin(!isLogin)} className="text-primary font-semibold hover:underline">
                        {isLogin ? 'Register' : 'Login'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginRegister;
