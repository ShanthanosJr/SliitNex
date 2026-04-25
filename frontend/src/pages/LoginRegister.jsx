import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { setCredentials } from '../redux/slices/authSlice';
import { setTheme } from '../redux/slices/themeSlice';
import { getStaffDashboardPath, isPrivilegedUser } from '../utils/staffDashboard';

const LoginRegister = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [step, setStep] = useState(1);
    const [isAdminStaffLogin, setIsAdminStaffLogin] = useState(false);
    
    // Core Form State
    const [formData, setFormData] = useState({
        sliitId: '', username: '', password: '', firstName: '', lastName: '', email: '',
        phone: '', year: 1, semester: 1, gender: 'Prefer not to say', age: 20,
        interests: [], hobbies: '', funActivities: '', relationshipGoals: '',
        bio: '', vibeTags: [], profilePictures: [], identity: ''
    });
    
    const [errors, setErrors] = useState({});
    
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const validateField = (name, value) => {
        let newErrors = { ...errors };
        
        if (name === 'firstName' || name === 'lastName') {
            if (/[0-9!@#$%^&*(),.?":{}|<>]/.test(value)) {
                newErrors[name] = 'Names cannot contain numbers or symbols';
            } else {
                delete newErrors[name];
            }
        }

        if (name === 'email') {
            if (value && !/^[a-zA-Z0-9._%+-]+@(my\.)?sliit\.lk$/.test(value)) {
                newErrors.email = 'Please use a valid SLIIT email';
            } else {
                delete newErrors.email;
                // Auto-extract SLIIT ID
                const match = value.match(/^([a-z]{2}\d{8})@/i);
                if (match) {
                    const extractedId = match[1].toUpperCase();
                    setFormData(prev => ({ ...prev, sliitId: extractedId }));
                }
            }
        }

        if (name === 'phone') {
            if (value && !/^(\+94|0)7[0-9]{8}$/.test(value)) {
                newErrors.phone = 'Use +94XXXXXXXXX or 07XXXXXXXX format';
            } else {
                delete newErrors.phone;
            }
        }

        if (name === 'username') {
            if (value && value.length < 3) {
                newErrors.username = 'Username must be at least 3 characters';
            } else {
                delete newErrors.username;
            }
        }

        if (name === 'age') {
            if (value && value < 18) {
                newErrors.age = 'You must be at least 18 years old to join SoulSync';
            } else if (value && value > 100) {
                newErrors.age = 'Please enter a valid age';
            } else {
                delete newErrors.age;
            }
        }

        setErrors(newErrors);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const updated = { ...prev, [name]: value };
            
            // Auto-generate username if not manually edited and names change
            if ((name === 'firstName' || name === 'lastName') && !updated.usernameManual) {
                const first = (name === 'firstName' ? value : updated.firstName).toLowerCase().replace(/[^a-z]/g, '');
                const last = (name === 'lastName' ? value : updated.lastName).toLowerCase().replace(/[^a-z]/g, '');
                if (first || last) {
                    updated.username = `${first}${last}_${Math.floor(1000 + Math.random() * 9000)}`;
                }
            }

            if (name === 'username') {
                updated.usernameManual = true;
            }

            return updated;
        });
        validateField(name, value);
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 5) {
            setError('Maximum 5 photos allowed');
            return;
        }
        
        // Validate file types and sizes
        for (const file of files) {
            if (!file.type.startsWith('image/')) {
                setError('Only image files are allowed');
                return;
            }
            if (file.size > 5 * 1024 * 1024) { // 5MB
                setError('Each image must be less than 5MB');
                return;
            }
        }
        
        setFormData({ ...formData, profilePictures: files });
        setError('');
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
            // Declare data in outer scope so it's accessible after the if/else
            let data;

            if (isLogin) {
                const payload = {
                    identity: formData.identity,
                    password: formData.password,
                    isAdminStaffLogin
                };
                const res = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                data = await res.json();
                if (!res.ok || !data.success) {
                    throw new Error(data.message || 'Authentication failed');
                }
            } else {
                // Registration with file upload
                const formDataToSend = new FormData();

                Object.keys(formData).forEach(key => {
                    if (key === 'profilePictures') {
                        formData[key].forEach((file) => {
                            formDataToSend.append('profilePictures', file);
                        });
                    } else if (key === 'interests' || key === 'vibeTags') {
                        // interests and vibeTags are now arrays
                        formData[key].forEach(item => formDataToSend.append(key, item));
                    } else if (key !== 'usernameManual') {
                        formDataToSend.append(key, formData[key]);
                    }
                });

                const res = await fetch(endpoint, {
                    method: 'POST',
                    body: formDataToSend
                });
                data = await res.json();
                if (!res.ok || !data.success) {
                    throw new Error(data.message || 'Registration failed');
                }
            }

            // data is now in scope for both login and register paths
            localStorage.setItem('token', data.token);
            localStorage.setItem('userToken', data.token);
            localStorage.setItem('userInfo', JSON.stringify(data.user));

            dispatch(setCredentials({ user: data.user, token: data.token }));
            if (data.user?.themePrefs) dispatch(setTheme(data.user.themePrefs));

            if (isPrivilegedUser(data.user)) {
                navigate(getStaffDashboardPath(data.user));
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.message);
            // Only reset to step 1 for server-side validation errors (not network errors)
            // Keep user on the last step if it was a generic failure
        } finally {
            setLoading(false);
        }
    };

    
    // Tag Input Sub-component
    const TagInput = ({ name, placeholder, tags, setTags }) => {
        const [inputValue, setInputValue] = useState('');
        const [suggestions, setSuggestions] = useState([]);
        
        const allSuggestions = name === 'interests' 
            ? ['Graphic Design', 'Tennis', 'Coffee', 'Photography', 'Coding', 'Music Production', 'Hiking', 'Gaming', 'Reading', 'Travel']
            : ['Quiet', 'Night Owl', 'Creative', 'Extrovert', 'Introvert', 'Minimalist', 'Ambitious', 'Chill', 'Energetic', 'Thoughtful'];

        const handleKeyDown = (e) => {
            if ((e.key === ',' || e.key === 'Enter') && inputValue.trim()) {
                e.preventDefault();
                const newTag = inputValue.trim().replace(/,$/, '');
                if (!tags.includes(newTag)) {
                    setTags([...tags, newTag]);
                }
                setInputValue('');
                setSuggestions([]);
            } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
                setTags(tags.slice(0, -1));
            }
        };

        const handleInputChange = (e) => {
            const val = e.target.value;
            setInputValue(val);
            if (val.trim()) {
                const filtered = allSuggestions.filter(s => 
                    s.toLowerCase().includes(val.toLowerCase()) && !tags.includes(s)
                );
                setSuggestions(filtered);
            } else {
                setSuggestions([]);
            }
        };

        const addTag = (tag) => {
            if (!tags.includes(tag)) {
                setTags([...tags, tag]);
            }
            setInputValue('');
            setSuggestions([]);
        };

        const removeTag = (index) => {
            setTags(tags.filter((_, i) => i !== index));
        };

        return (
            <div className="relative">
                <div className="flex flex-wrap gap-2 min-h-[40px] p-2 border-b border-divider bg-transparent focus-within:border-primary transition-colors">
                    {tags.map((tag, index) => (
                        <motion.span 
                            initial={{ scale: 0.8, opacity: 0 }} 
                            animate={{ scale: 1, opacity: 1 }}
                            key={index} 
                            className="flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest rounded-full border border-primary/20"
                        >
                            {tag}
                            <button type="button" onClick={() => removeTag(index)} className="hover:text-red-500 transition-colors">×</button>
                        </motion.span>
                    ))}
                    <input 
                        type="text" 
                        value={inputValue} 
                        onChange={handleInputChange} 
                        onKeyDown={handleKeyDown}
                        placeholder={tags.length === 0 ? placeholder : ''}
                        className="flex-1 bg-transparent text-lg font-light focus:outline-none min-w-[120px]"
                    />
                </div>
                {suggestions.length > 0 && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }} 
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute z-50 w-full mt-1 bg-background border border-divider shadow-strong max-h-40 overflow-y-auto"
                    >
                        {suggestions.map((s, i) => (
                            <button 
                                key={i} 
                                type="button" 
                                onClick={() => addTag(s)} 
                                className="w-full text-left px-4 py-2 text-sm hover:bg-primary hover:text-background transition-colors uppercase tracking-widest font-bold"
                            >
                                {s}
                            </button>
                        ))}
                    </motion.div>
                )}
            </div>
        );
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

                    <form onSubmit={handleSubmit} className="relative">
                        <AnimatePresence mode="wait" custom={step}>
                            {/* ================= LOGIN ================= */}
                            {isLogin && (
                                <motion.div key="login" variants={slideVariants} initial="enter" animate="center" exit="exit" custom={1} transition={{ duration: 0.4, ease: "easeInOut" }} className="space-y-8">
                                    <h2 className="font-serif text-4xl text-primary mb-2">Welcome Back</h2>
                                    <p className="text-sm text-text-secondary font-light mb-8">Please enter your credentials to continue.</p>
                                    
                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Identity (Username, SLIIT ID or Email)</label>
                                        <input type="text" name="identity" placeholder="Username, IT21xxx or ...." required className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted" 
                                            value={formData.identity}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Password</label>
                                        <input type="password" required className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                                        <div className="text-right mt-2">
                                            <button type="button" className="text-[10px] text-text-muted hover:text-primary uppercase tracking-widest transition-colors font-bold">Forgot Password?</button>
                                        </div>
                                    </div>

                                    <label className="flex items-center gap-3 text-sm text-text-secondary mt-2 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={isAdminStaffLogin}
                                            onChange={(e) => setIsAdminStaffLogin(e.target.checked)}
                                            className="h-4 w-4 accent-primary"
                                        />
                                        <span>Login as Admin/Staff</span>
                                    </label>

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
                                        <div className="relative">
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">First Name</label>
                                            <input type="text" name="firstName" required className={`w-full bg-transparent border-b ${errors.firstName ? 'border-red-500' : 'border-divider'} text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors`} value={formData.firstName} onChange={handleChange} />
                                            {errors.firstName && <p className="text-[10px] text-red-500 mt-1 absolute">{errors.firstName}</p>}
                                        </div>
                                        <div className="relative">
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Last Name</label>
                                            <input type="text" name="lastName" required className={`w-full bg-transparent border-b ${errors.lastName ? 'border-red-500' : 'border-divider'} text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors`} value={formData.lastName} onChange={handleChange} />
                                            {errors.lastName && <p className="text-[10px] text-red-500 mt-1 absolute">{errors.lastName}</p>}
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Username</label>
                                        <input type="text" name="username" required placeholder="Pick a unique handle" className={`w-full bg-transparent border-b ${errors.username ? 'border-red-500' : 'border-divider'} text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted`} value={formData.username} onChange={handleChange} />
                                        {errors.username && <p className="text-[10px] text-red-500 mt-1 absolute">{errors.username}</p>}
                                        <p className="text-[9px] text-text-muted mt-1 uppercase tracking-tighter">Enter a custom handle or use the generated one</p>
                                    </div>

                                    <div className="relative">
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">SLIIT Email</label>
                                        <input type="email" name="email" required placeholder="it21xxxxxx@my.sliit.lk" className={`w-full bg-transparent border-b ${errors.email ? 'border-red-500' : 'border-divider'} text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted`} value={formData.email} onChange={handleChange} />
                                        {errors.email && <p className="text-[10px] text-red-500 mt-1 absolute">{errors.email}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Password</label>
                                        <input type="password" name="password" required className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors" value={formData.password} onChange={handleChange} />
                                    </div>

                                    <button type="button" onClick={handleNext} disabled={!formData.firstName || !formData.lastName || !formData.email || !formData.password || !formData.username || Object.keys(errors).length > 0} className="w-full mt-10 px-8 py-4 border border-divider text-text-secondary text-sm font-bold uppercase tracking-widest hover:border-text transition-all duration-300 disabled:opacity-50">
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
                                        <div className="relative">
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">SLIIT ID</label>
                                            <input type="text" name="sliitId" placeholder="IT21000000" readOnly required className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none text-text-muted uppercase cursor-not-allowed" value={formData.sliitId} />
                                            <p className="text-[9px] text-text-muted mt-1 uppercase">Extracted from email</p>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Age</label>
                                            <input type="number" name="age" min="18" max="100" required className={`w-full bg-transparent border-b ${errors.age ? 'border-red-500' : 'border-divider'} text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors`} value={formData.age} onChange={handleChange} />
                                            {errors.age && <p className="text-[10px] text-red-500 mt-1 absolute">{errors.age}</p>}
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
                                        <div className="relative">
                                            <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Phone</label>
                                            <input type="text" name="phone" placeholder="+94..." className={`w-full bg-transparent border-b ${errors.phone ? 'border-red-500' : 'border-divider'} text-lg font-light pb-2 focus:outline-none focus:border-primary transition-colors placeholder-text-muted`} value={formData.phone} onChange={handleChange} />
                                            {errors.phone && <p className="text-[10px] text-red-500 mt-1 absolute">{errors.phone}</p>}
                                        </div>
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button type="button" onClick={handlePrev} className="px-8 py-4 bg-transparent text-text-muted text-sm font-bold uppercase tracking-widest hover:text-text transition-colors">
                                            Back
                                        </button>
                                        <button type="button" onClick={handleNext} disabled={!formData.sliitId || Object.keys(errors).length > 0} className="flex-1 px-8 py-4 border border-divider text-text-secondary text-sm font-bold uppercase tracking-widest hover:border-text transition-all duration-300 disabled:opacity-50">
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
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Interests <span className="text-text-muted font-normal normal-case">(Type and press Enter or Comma)</span></label>
                                        <TagInput 
                                            name="interests" 
                                            placeholder="e.g. Graphic Design, Tennis, Coffee" 
                                            tags={formData.interests} 
                                            setTags={(newTags) => setFormData({ ...formData, interests: newTags })} 
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Vibe Tags <span className="text-text-muted font-normal normal-case">(Type and press Enter or Comma)</span></label>
                                        <TagInput 
                                            name="vibeTags" 
                                            placeholder="e.g. Quiet, Night Owl, Creative" 
                                            tags={formData.vibeTags} 
                                            setTags={(newTags) => setFormData({ ...formData, vibeTags: newTags })} 
                                        />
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
                                        <label className="block text-xs font-bold tracking-widest uppercase text-text-secondary mb-3">Profile Photos (Up to 5)</label>
                                        <div className="space-y-4">
                                            <div className="flex flex-wrap gap-4">
                                                {formData.profilePictures.map((file, index) => (
                                                    <div key={index} className="relative w-20 h-20 rounded-lg border border-divider bg-soft-surface shadow-sm overflow-hidden">
                                                        <img src={URL.createObjectURL(file)} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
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
                                                                    setError('Maximum 5 photos allowed');
                                                                    return;
                                                                }
                                                                setFormData({ 
                                                                    ...formData, 
                                                                    profilePictures: [...formData.profilePictures, ...newFiles] 
                                                                });
                                                                setError('');
                                                            }} 
                                                        />
                                                    </label>
                                                )}
                                            </div>
                                            <p className="text-xs text-text-muted font-light">
                                                Upload up to 5 photos to showcase your personality. Your pictures and real identity can be hidden by activating Incognito Mode after registration.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="bg-soft-surface p-6 border border-divider border-l-4 border-l-primary mt-8">
                                        <h4 className="font-serif text-xl text-primary mb-2">Review Summary</h4>
                                        <p className="text-sm text-text-secondary font-light mb-1"><strong className="text-text font-medium">Name:</strong> {formData.firstName} {formData.lastName}</p>
                                        <p className="text-sm text-text-secondary font-light mb-1"><strong className="text-text font-medium">Username:</strong> @{formData.username}</p>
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
