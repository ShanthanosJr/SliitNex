import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { setCredentials } from '../redux/slices/authSlice';
import { setTheme } from '../redux/slices/themeSlice';

const LoginRegister = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [step, setStep] = useState(1);
    
    // Core Form State
    const [formData, setFormData] = useState({
        sliitId: '', password: '', firstName: '', lastName: '', email: '',
        phone: '', year: 1, semester: 1, gender: 'Prefer not to say', age: 20,
        interests: '', hobbies: '', funActivities: '', relationshipGoals: '',
        bio: '', vibeTags: '', profilePicture: ''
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

    const validateSLIITId = (id) => {
        return /^IT2[0-9]{7}$/.test(id) || /^SLIIT\/202[0-9]\/[0-9]{3}$/.test(id);
    };

    const handleNext = () => {
        setError('');
        if (step === 2 && formData.sliitId) {
            if (!validateSLIITId(formData.sliitId)) {
                setError('Invalid SLIIT ID format. Use ITXXXXXXXX or SLIIT/202X/XXX');
                return;
            }
        }
        setStep(prev => prev + 1);
    };
    const handlePrev = () => { setError(''); setStep(prev => prev - 1); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';

            const payload = { ...formData };
            if (!isLogin) {
                payload.interests = formData.interests.split(',').map(i => i.trim()).filter(i => i);
                payload.hobbies = formData.hobbies.split(',').map(i => i.trim()).filter(i => i);
                payload.vibeTags = formData.vibeTags.split(',').map(i => i.trim()).filter(i => i);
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
            if (data.user.themePrefs) dispatch(setTheme(data.user.themePrefs));

            navigate('/');
        } catch (err) {
            setError(err.message);
            // If registering and error occurs, maybe throw them to step 1
            if (!isLogin) setStep(1);
        } finally {
            setLoading(false);
        }
    };

    // Animation Variants
    const slideVariants = {
        enter: (direction) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (direction) => ({ x: direction < 0 ? 50 : -50, opacity: 0 })
    };

    return (
        <div className="theme-soulsync flex min-h-screen bg-background text-text font-sans">
            
            {/* Split Screen - Left Editorial Panel */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-soft-surface border-r border-divider overflow-hidden group p-16 flex-col justify-between">
                
                {/* Abstract subtle background blobs */}
                <div className="absolute -top-32 -left-32 w-96 h-96 bg-primary opacity-5 rounded-full blur-3xl mix-blend-multiply group-hover:scale-110 transition-transform duration-1000 ease-in-out"></div>
                <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-[#D6C4B2] opacity-20 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-1000 ease-in-out"></div>

                <div className="relative z-10">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-muted mb-8 block">SLIITNEX Identity</span>
                    <h1 className="font-serif text-6xl xl:text-7xl font-light text-primary leading-tight tracking-tight max-w-lg mb-8">
                        {isLogin ? "Return to Your Circle." : "Enter the Ecosystem."}
                    </h1>
                    <p className="text-xl text-text-secondary font-light max-w-md leading-relaxed">
                        {isLogin 
                            ? "A quiet, curated space designed for genuine student connections and collaborative growth." 
                            : "Create your curated persona. Discover genuine relationships, share your vibe, and build secure connections."}
                    </p>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-divider pt-8 w-full max-w-lg">
                    <div className="text-xs uppercase tracking-widest text-text-muted font-bold">Soul-Sync Module Active</div>
                    <div className="w-16 h-[1px] bg-primary/20"></div>
                </div>
            </div>

            {/* Split Screen - Right Form Panel */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-12 md:px-16 xl:px-32 bg-background relative overflow-hidden">
                
                <div className="w-full max-w-md mx-auto">
                    
                    {/* Switcher Toggle */}
                    <div className="flex items-center gap-6 mb-16 border-b border-divider pb-4">
                        <button 
                            type="button" 
                            onClick={() => { setIsLogin(true); setError(''); setStep(1); }} 
                            className={`text-sm uppercase tracking-widest font-bold transition-all ${isLogin ? 'text-primary' : 'text-text-muted hover:text-text'}`}
                        >
                            Log In
                        </button>
                        <button 
                            type="button" 
                            onClick={() => { setIsLogin(false); setError(''); setStep(1); }} 
                            className={`text-sm uppercase tracking-widest font-bold transition-all ${!isLogin ? 'text-primary' : 'text-text-muted hover:text-text'}`}
                        >
                            Register
                        </button>
                    </div>

                    {error && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 border border-[#B89F8B] bg-[#B89F8B]/10 text-primary text-xs uppercase tracking-widest font-bold px-4 py-3 text-center">
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={isLogin ? handleSubmit : (e) => e.preventDefault()} className="relative">
                        <AnimatePresence mode="wait" custom={step}>
                            {/* ================= LOGIN ================= */}
                            {isLogin && (
                                <motion.div key="login" variants={slideVariants} initial="enter" animate="center" exit="exit" custom={1} transition={{ duration: 0.4, ease: "easeInOut" }} className="space-y-8">
                                    <h2 className="font-serif text-4xl text-primary mb-2">Welcome Back</h2>
                                    <p className="text-sm text-text-secondary font-light mb-8">Please enter your credentials to continue.</p>
                                    
                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Identity (SLIIT ID or Email)</label>
                                        <input type="text" placeholder="IT21xxx or ...." required className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted" 
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                if (val.includes('@')) setFormData({ ...formData, email: val, sliitId: '' });
                                                else setFormData({ ...formData, sliitId: val, email: '' });
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Password</label>
                                        <input type="password" required className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                                        <div className="text-right mt-2">
                                            <button type="button" className="text-[10px] text-text-muted hover:text-primary uppercase tracking-widest transition-colors font-bold">Forgot Password?</button>
                                        </div>
                                    </div>

                                    <button type="submit" disabled={loading} className="w-full mt-10 px-8 py-4 bg-primary text-background text-sm font-bold uppercase tracking-widest hover:shadow-strong transition-all duration-500 disabled:opacity-50 disabled:shadow-none">
                                        {loading ? 'Authenticating...' : 'Enter Ecosystem'}
                                    </button>
                                </motion.div>
                            )}

                            {/* ================= REGISTER WIZARD ================= */}
                            {!isLogin && step === 1 && (
                                <motion.div key="step1" variants={slideVariants} initial="enter" animate="center" exit="exit" custom={1} transition={{ duration: 0.4, ease: "easeInOut" }} className="space-y-8">
                                    <div className="mb-8">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2 block">Step 1 of 4</span>
                                        <h2 className="font-serif text-3xl text-primary">Basic Details</h2>
                                        <p className="text-sm text-text-secondary font-light mt-1">Foundational credentials for your account.</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">First Name</label>
                                            <input type="text" name="firstName" required className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors" value={formData.firstName} onChange={handleChange} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Last Name</label>
                                            <input type="text" name="lastName" required className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors" value={formData.lastName} onChange={handleChange} />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">SLIIT Email</label>
                                        <input type="email" name="email" required placeholder="name@my.sliit.lk" className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted" value={formData.email} onChange={handleChange} />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Password</label>
                                        <input type="password" name="password" required className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors" value={formData.password} onChange={handleChange} />
                                    </div>

                                    <button type="button" onClick={handleNext} disabled={!formData.firstName || !formData.lastName || !formData.email || !formData.password} className="w-full mt-10 px-8 py-4 border border-divider text-text-secondary text-sm font-bold uppercase tracking-widest hover:border-text transition-all duration-300 disabled:opacity-50">
                                        Continue
                                    </button>
                                </motion.div>
                            )}

                            {!isLogin && step === 2 && (
                                <motion.div key="step2" variants={slideVariants} initial="enter" animate="center" exit="exit" custom={1} transition={{ duration: 0.4, ease: "easeInOut" }} className="space-y-8">
                                    <div className="mb-8">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2 block">Step 2 of 4</span>
                                        <h2 className="font-serif text-3xl text-primary">Student Identity</h2>
                                        <p className="text-sm text-text-secondary font-light mt-1">Verification of your campus presence.</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">SLIIT ID</label>
                                            <input type="text" name="sliitId" placeholder="IT21000000" required className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted uppercase" value={formData.sliitId} onChange={handleChange} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Age</label>
                                            <input type="number" name="age" min="16" max="100" required className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors" value={formData.age} onChange={handleChange} />
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Year</label>
                                            <select name="year" className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors text-text" value={formData.year} onChange={handleChange}>
                                                <option value={1}>Year 1</option><option value={2}>Year 2</option><option value={3}>Year 3</option><option value={4}>Year 4</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Semester</label>
                                            <select name="semester" className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors text-text" value={formData.semester} onChange={handleChange}>
                                                <option value={1}>Sem 1</option><option value={2}>Sem 2</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Gender</label>
                                            <select name="gender" className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors text-text" value={formData.gender} onChange={handleChange}>
                                                <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Phone</label>
                                            <input type="text" name="phone" placeholder="+94..." className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted" value={formData.phone} onChange={handleChange} />
                                        </div>
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button type="button" onClick={handlePrev} className="px-8 py-4 bg-transparent text-text-muted text-sm font-bold uppercase tracking-widest hover:text-text transition-colors">
                                            Back
                                        </button>
                                        <button type="button" onClick={handleNext} disabled={!formData.sliitId} className="flex-1 px-8 py-4 border border-divider text-text-secondary text-sm font-bold uppercase tracking-widest hover:border-text transition-all duration-300 disabled:opacity-50">
                                            Continue
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {!isLogin && step === 3 && (
                                <motion.div key="step3" variants={slideVariants} initial="enter" animate="center" exit="exit" custom={1} transition={{ duration: 0.4, ease: "easeInOut" }} className="space-y-8">
                                    <div className="mb-8">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2 block">Step 3 of 4</span>
                                        <h2 className="font-serif text-3xl text-primary">Persona & Connection</h2>
                                        <p className="text-sm text-text-secondary font-light mt-1">Helps Soul-Sync curate your ecosystem matches.</p>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Interests <span className="text-text-muted font-normal normal-case">(Comma Separated)</span></label>
                                        <input type="text" name="interests" placeholder="e.g. Graphic Design, Tennis, Coffee" className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted" value={formData.interests} onChange={handleChange} />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Vibe Tags <span className="text-text-muted font-normal normal-case">(Comma Separated)</span></label>
                                        <input type="text" name="vibeTags" placeholder="e.g. Quiet, Night Owl, Creative" className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted" value={formData.vibeTags} onChange={handleChange} />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Relationship Goals</label>
                                        <select name="relationshipGoals" className="w-full bg-transparent border-b border-divider text-lg font-serif italic pb-2 focus:outline-none focus:border-primary transition-colors text-text" value={formData.relationshipGoals} onChange={handleChange}>
                                            <option value="">Undisclosed</option><option value="friends">Friends</option><option value="study partner">Study Partner</option><option value="networking">Networking</option><option value="relationship">Relationship</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Short Biography</label>
                                        <textarea name="bio" rows="2" placeholder="A brief narrative..." className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted resize-none overflow-hidden" value={formData.bio} onChange={handleChange}></textarea>
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button type="button" onClick={handlePrev} className="px-8 py-4 bg-transparent text-text-muted text-sm font-bold uppercase tracking-widest hover:text-text transition-colors">Back</button>
                                        <button type="button" onClick={handleNext} className="flex-1 px-8 py-4 border border-divider text-text-secondary text-sm font-bold uppercase tracking-widest hover:border-text transition-all duration-300">Continue</button>
                                    </div>
                                </motion.div>
                            )}

                            {!isLogin && step === 4 && (
                                <motion.div key="step4" variants={slideVariants} initial="enter" animate="center" exit="exit" custom={1} transition={{ duration: 0.4, ease: "easeInOut" }} className="space-y-8">
                                    <div className="mb-8">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2 block">Step 4 of 4</span>
                                        <h2 className="font-serif text-3xl text-primary">Aesthetics & Privacy</h2>
                                        <p className="text-sm text-text-secondary font-light mt-1">Finalize your visual footprint.</p>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Profile Identity (Photo)</label>
                                        <div className="flex items-center gap-6">
                                            <div className="w-24 h-24 shrink-0 rounded-full border border-divider bg-soft-surface shadow-sm overflow-hidden flex items-center justify-center text-text-muted">
                                                {formData.profilePicture ? <img src={formData.profilePicture} alt="Preview" className="w-full h-full object-cover" /> : 'No Image'}
                                            </div>
                                            <label className="px-6 py-2 border border-divider cursor-pointer hover:border-text text-xs uppercase tracking-widest font-bold transition-colors">
                                                Upload Photo
                                                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                                            </label>
                                        </div>
                                        <p className="text-xs text-text-muted mt-4 font-light">Your picture and real identity can be hidden natively by activating Incognito Mode within the Soul-Sync application after registration.</p>
                                    </div>

                                    <div className="bg-soft-surface p-6 border border-divider border-l-4 border-l-primary mt-8">
                                        <h4 className="font-serif text-xl text-primary mb-2">Review Summary</h4>
                                        <p className="text-sm text-text-secondary font-light mb-1"><strong className="text-text font-medium">Name:</strong> {formData.firstName} {formData.lastName}</p>
                                        <p className="text-sm text-text-secondary font-light mb-1"><strong className="text-text font-medium">ID:</strong> {formData.sliitId}</p>
                                        <p className="text-sm text-text-secondary font-light"><strong className="text-text font-medium">Goals:</strong> {formData.relationshipGoals || 'Undisclosed'}</p>
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button type="button" onClick={handlePrev} className="px-8 py-4 bg-transparent text-text-muted text-sm font-bold uppercase tracking-widest hover:text-text transition-colors">Back</button>
                                        <button type="button" onClick={handleSubmit} disabled={loading} className="flex-1 px-8 py-4 bg-primary text-background text-sm font-bold uppercase tracking-widest hover:shadow-strong transition-all duration-500 disabled:opacity-50 inline-flex justify-center items-center">
                                            {loading ? <span className="animate-pulse">Synthesizing...</span> : 'Finalize Identity'}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </form>

                </div>
            </div>
        </div>
    );
};

export default LoginRegister;
