import React, { useState, useEffect } from 'react';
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

// Tag Input Sub-component (copied from LoginRegister)
const TagInput = ({ name, placeholder, tags, setTags }) => {
    const [inputValue, setInputValue] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    
    const allSuggestions = name === 'interests' 
        ? ['Graphic Design', 'Tennis', 'Coffee', 'Photography', 'Coding', 'Music Production', 'Hiking', 'Gaming', 'Reading', 'Travel']
        : name === 'vibeTags'
        ? ['Quiet', 'Night Owl', 'Creative', 'Extrovert', 'Introvert', 'Minimalist', 'Ambitious', 'Chill', 'Energetic', 'Thoughtful']
        : name === 'favoriteGenres'
        ? ['Pop', 'Rock', 'Jazz', 'Classical', 'Hip Hop', 'R&B', 'Electronic', 'Country', 'Indie', 'Alternative']
        : name === 'funActivities'
        ? ['Basement', 'Birdnest', 'Main Study Area', 'New Study Area', 'Library', 'Canteen', 'Gym', 'Cafeteria', 'Student Center']
        : [];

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
            <div className={`flex flex-wrap gap-2 p-3 bg-transparent border-b ${inputValue.trim() || tags.length > 0 ? 'border-primary' : 'border-divider'} focus-within:border-primary transition-colors min-h-[44px]`}>
                {tags.map((tag, index) => (
                    <motion.span 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        key={index} 
                        className="bg-primary/10 text-primary px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 border border-primary/20"
                    >
                        {tag}
                        <button type="button" onClick={() => removeTag(index)} className="hover:text-red-500 transition-colors">
                            <span className="text-sm">×</span>
                        </button>
                    </motion.span>
                ))}
                <input
                    type="text"
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    placeholder={tags.length === 0 ? placeholder : ''}
                    className="flex-1 bg-transparent border-none outline-none text-md min-w-[120px] placeholder:text-text-muted"
                />
            </div>
            
            <AnimatePresence>
                {suggestions.length > 0 && (
                    <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-10 w-full mt-1 bg-surface border border-divider shadow-xl rounded-xl overflow-hidden"
                    >
                        {suggestions.map((suggestion, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => addTag(suggestion)}
                                className="w-full text-left px-4 py-3 hover:bg-soft-surface text-sm transition-colors border-b border-divider last:border-none"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};


const ProfileEditPage = () => {
    const { user, token } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { apiCall, loading } = useSoulSync();

    const [isEditing, setIsEditing] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [step, setStep] = useState(1);
    const [errors, setErrors] = useState({});
    const [showTrackModal, setShowTrackModal] = useState(false);
    const [trackInput, setTrackInput] = useState({ title: '', artist: '', url: '' });
    
    // Verification state
    const [showVerifyModal, setShowVerifyModal] = useState(false);
    const [verifyStep, setVerifyStep] = useState('request'); // 'request' | 'enter-code'
    const [verifyCode, setVerifyCode] = useState('');
    const [verifyMsg, setVerifyMsg] = useState('');
    const [verifyLoading, setVerifyLoading] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        phone: user?.phone || '',
        age: user?.age || 20,
        year: user?.year || 1,
        semester: user?.semester || 1,
        interests: user?.interests || [],
        funActivities: Array.isArray(user?.funActivities) ? user.funActivities : [],
        relationshipGoals: user?.relationshipGoals || '',
        bio: user?.bio || '',
        vibeTags: user?.vibeTags || [],
        incognitoAlias: user?.incognitoAlias || '',
        incognitoAvatar: user?.incognitoAvatar || '',
        profilePictures: user?.profilePictures || [],
        favoriteGenres: user?.favoriteGenres || [],
        favoriteArtists: user?.favoriteArtists || [],
        favoriteTracks: user?.favoriteTracks || []
    });

    useEffect(() => {
        const fetchPersonalProfile = async () => {
            try {
                const data = await apiCall('/profile/me');
                if (data.success && data.profile) {
                    dispatch(setCredentials({ user: data.profile, token }));
                    setFormData(prev => ({
                        ...prev,
                        ...data.profile,
                        // Ensure arrays are handled correctly
                        interests: data.profile.interests || [],
                        vibeTags: data.profile.vibeTags || [],
                        funActivities: Array.isArray(data.profile.funActivities) ? data.profile.funActivities : [],
                        favoriteGenres: data.profile.favoriteGenres || [],
                        favoriteArtists: data.profile.favoriteArtists || [],
                        favoriteTracks: data.profile.favoriteTracks || [],
                        profilePictures: data.profile.profilePictures || []
                    }));
                }
            } catch (err) {
                console.error('Failed to sync personal profile:', err);
            }
        };

        if (token) fetchPersonalProfile();
    }, [token, apiCall, dispatch]);

    const [msg, setMsg] = useState('');

    const validateField = (name, value) => {
        let newErrors = { ...errors };
        
        if (name === 'firstName' || name === 'lastName') {
            if (/[0-9!@#$%^&*(),.?":{}|<>]/.test(value)) {
                newErrors[name] = 'Names cannot contain numbers or symbols';
            } else {
                delete newErrors[name];
            }
        }

        if (name === 'phone') {
            if (value && !/^(\+94|0)7[0-9]{8}$/.test(value)) {
                newErrors.phone = 'Use +94XXXXXXXXX or 07XXXXXXXX format';
            } else {
                delete newErrors.phone;
            }
        }

        if (name === 'age') {
            if (value && value < 18) {
                newErrors.age = 'You must be at least 18 years old';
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
        setFormData(prev => ({ ...prev, [name]: value }));
        validateField(name, value);
    };

    const toggleIncognito = async () => {
        try {
            const data = await apiCall('/incognito', 'PATCH', { isIncognito: !user.isIncognito });
            dispatch(setCredentials({ user: data.profile, token }));
        } catch (err) { }
    };

    const handleSave = async (e) => {
        if (e) e.preventDefault();
        
        // Final validation
        const fieldsToValidate = ['firstName', 'lastName', 'phone', 'age'];
        fieldsToValidate.forEach(field => validateField(field, formData[field]));
        
        if (Object.keys(errors).length > 0) {
            setMsg('Please fix the errors before saving.');
            setSaveSuccess(false);
            return;
        }

        setMsg('');
        setSaveSuccess(false);
        try {
            const formDataToSend = new FormData();
            
            // Add profile picture files
            const newFiles = formData.profilePictures.filter(pic => pic instanceof File);
            newFiles.forEach((file) => {
                formDataToSend.append('profilePictures', file);
            });
            
            // Add other fields
            Object.keys(formData).forEach(key => {
                if (key === 'profilePictures') return;
                
                if (Array.isArray(formData[key])) {
                    // Send arrays as separate fields for multer
                    formData[key].forEach(item => {
                        if (typeof item === 'object') {
                            // For favoriteTracks
                            formDataToSend.append(key, JSON.stringify(item));
                        } else {
                            formDataToSend.append(key, item);
                        }
                    });
                } else {
                    formDataToSend.append(key, formData[key]);
                }
            });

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

    const TrackModal = () => {
        if (!showTrackModal) return null;

        return (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    className="bg-surface border border-divider w-full max-w-md rounded-3xl p-8 shadow-2xl"
                >
                    <h3 className="font-serif text-2xl text-primary mb-6 text-center">Add Favorite Track</h3>
                    <div className="space-y-6">
                        <div>
                            <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-2">Track Title</label>
                            <input 
                                type="text" 
                                value={trackInput.title}
                                onChange={(e) => setTrackInput({ ...trackInput, title: e.target.value })}
                                className="w-full bg-transparent border-b border-divider py-2 focus:outline-none focus:border-primary transition-colors text-lg font-light"
                                placeholder="..."
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-2">Artist Name</label>
                            <input 
                                type="text" 
                                value={trackInput.artist}
                                onChange={(e) => setTrackInput({ ...trackInput, artist: e.target.value })}
                                className="w-full bg-transparent border-b border-divider py-2 focus:outline-none focus:border-primary transition-colors text-lg font-light"
                                placeholder="..."
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-2">External Link (Spotify/YouTube)</label>
                            <input 
                                type="text" 
                                value={trackInput.url}
                                onChange={(e) => setTrackInput({ ...trackInput, url: e.target.value })}
                                className="w-full bg-transparent border-b border-divider py-2 focus:outline-none focus:border-primary transition-colors text-lg font-light"
                                placeholder="https://..."
                            />
                        </div>

                        <div className="pt-4 flex gap-4">
                            <button 
                                onClick={() => { setShowTrackModal(false); setTrackInput({ title: '', artist: '', url: '' }); }}
                                className="flex-1 py-3 border border-divider rounded-xl text-xs font-bold uppercase tracking-widest hover:border-text transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={() => {
                                    if (trackInput.title && trackInput.artist) {
                                        setFormData({ 
                                            ...formData, 
                                            favoriteTracks: [...formData.favoriteTracks, trackInput] 
                                        });
                                        setShowTrackModal(false);
                                        setTrackInput({ title: '', artist: '', url: '' });
                                    }
                                }}
                                className="flex-1 py-3 bg-primary text-background rounded-xl text-xs font-bold uppercase tracking-widest hover:-translate-y-1 transition-all shadow-md"
                            >
                                Add Track
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        );
    };

    const handleSendVerification = async () => {
        setVerifyLoading(true);
        setVerifyMsg('');
        try {
            const res = await fetch('/api/auth/send-verification', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await res.json();
            
            if (data.success) {
                setVerifyStep('enter-code');
                setVerifyMsg('Code sent! Check your email or terminal if in dev mode.');
            } else {
                setVerifyMsg(data.message || 'Failed to send code.');
            }
        } catch (err) {
            setVerifyMsg(err.message || 'An error occurred.');
        } finally {
            setVerifyLoading(false);
        }
    };

    const handleVerifySubmit = async () => {
        setVerifyLoading(true);
        setVerifyMsg('');
        try {
            const res = await fetch('/api/auth/verify-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ code: verifyCode })
            });
            const data = await res.json();
            
            if (data.success && data.user) {
                dispatch(setCredentials({ user: data.user, token }));
                setVerifyMsg('Email verified successfully! ✓');
                setTimeout(() => {
                    setShowVerifyModal(false);
                    setVerifyStep('request');
                    setVerifyCode('');
                    setVerifyMsg('');
                }, 2000);
            } else {
                setVerifyMsg(data.message || 'Verification failed.');
            }
        } catch (err) {
            setVerifyMsg(err.message || 'Invalid code or error occurred.');
        } finally {
            setVerifyLoading(false);
        }
    };

    const VerifyModal = () => {
        if (!showVerifyModal) return null;

        return (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    className="bg-surface border border-divider w-full max-w-md rounded-3xl p-8 shadow-2xl relative overflow-hidden"
                >
                    <button 
                        onClick={() => { setShowVerifyModal(false); setVerifyStep('request'); setVerifyMsg(''); }}
                        className="absolute top-6 right-6 text-text-muted hover:text-text transition-colors text-xl leading-none"
                    >
                        ×
                    </button>
                    
                    <h3 className="font-serif text-3xl text-primary mb-2">Verify Email</h3>
                    <p className="text-sm text-text-secondary font-light mb-8">
                        Secure your account and increase your trust score.
                    </p>

                    {verifyMsg && (
                        <div className={`mb-6 p-4 rounded-xl text-xs tracking-widest uppercase font-bold text-center ${
                            verifyMsg.includes('success') || verifyMsg.includes('sent')
                                ? 'bg-green-100 text-green-800 border border-green-200' 
                                : 'bg-red-100 text-red-800 border border-red-200'
                        }`}>
                            {verifyMsg}
                        </div>
                    )}

                    {verifyStep === 'request' ? (
                        <div className="flex flex-col gap-6">
                            <div className="p-4 bg-soft-surface rounded-xl border border-divider text-sm text-text-secondary">
                                An email containing a 6-digit verification code will be sent to <strong>{user?.email}</strong>.
                            </div>
                            <button 
                                onClick={handleSendVerification}
                                disabled={verifyLoading}
                                className="w-full py-4 bg-primary text-background rounded-xl text-xs font-bold uppercase tracking-widest hover:-translate-y-1 transition-all shadow-md disabled:opacity-50"
                            >
                                {verifyLoading ? 'Sending...' : 'Send Verification Code'}
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-6">
                            <div>
                                <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3 text-center">Enter 6-Digit Code</label>
                                <input 
                                    type="text" 
                                    maxLength="6"
                                    value={verifyCode}
                                    onChange={(e) => setVerifyCode(e.target.value.replace(/[^0-9]/g, ''))}
                                    className="w-full bg-transparent border-b-2 border-divider py-3 text-center text-3xl tracking-[0.5em] focus:outline-none focus:border-primary transition-colors font-light"
                                    placeholder="------"
                                />
                            </div>
                            <button 
                                onClick={handleVerifySubmit}
                                disabled={verifyLoading || verifyCode.length !== 6}
                                className="w-full py-4 bg-primary text-background rounded-xl text-xs font-bold uppercase tracking-widest hover:-translate-y-1 transition-all shadow-md disabled:opacity-50"
                            >
                                {verifyLoading ? 'Verifying...' : 'Verify'}
                            </button>
                        </div>
                    )}
                </motion.div>
            </motion.div>
        );
    };

    return (
        <div className="theme-soulsync bg-background text-text font-sans min-h-[calc(100vh-64px)] pb-32 pt-8 px-4 sm:px-8 md:px-12 lg:px-20 overflow-x-hidden">
            <AnimatePresence>
                {showTrackModal && TrackModal()}
                {showVerifyModal && VerifyModal()}
            </AnimatePresence>
            <div className="max-w-7xl mx-auto">
                <header className="flex justify-between items-center mb-12 border-b border-divider pb-6">
                    <Link to="/soulsync" className="text-xs font-bold tracking-[0.2em] uppercase text-text-muted hover:text-primary transition-colors">
                        &larr; Back to Hub
                    </Link>
                    <div className="flex gap-4">
                        <button 
                            onClick={() => {
                                if (!isEditing) {
                                    setMsg('');
                                    setSaveSuccess(false);
                                    setStep(1);
                                    setErrors({});
                                }
                                setIsEditing(!isEditing);
                            }}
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
                            <div className="flex justify-between items-center mb-10">
                                <div>
                                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-2 block">Step {step} of 4</span>
                                    <h2 className="font-serif text-4xl text-primary">
                                        {step === 1 && 'Personal Identity'}
                                        {step === 2 && 'Academic Life'}
                                        {step === 3 && 'Aesthetic & Vibes'}
                                        {step === 4 && 'Music & Media'}
                                    </h2>
                                </div>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className={`h-1.5 w-8 rounded-full transition-colors duration-500 ${step >= i ? 'bg-primary' : 'bg-divider'}`} />
                                    ))}
                                </div>
                            </div>

                            {msg && (
                                <div className={`mb-8 p-4 rounded-lg text-sm tracking-widest uppercase font-bold ${
                                    saveSuccess 
                                        ? 'bg-green-100 text-green-800 border border-green-300' 
                                        : 'bg-red-100 text-red-800 border border-red-300'
                                }`}>
                                    {msg}
                                </div>
                            )}

                            <div className="space-y-12">
                                <AnimatePresence mode="wait">
                                    {step === 1 && (
                                        <motion.div 
                                            key="step1"
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="space-y-8"
                                        >
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div>
                                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">First Name</label>
                                                    <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className={`w-full bg-transparent border-b ${errors.firstName ? 'border-red-500' : 'border-divider'} text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors`} />
                                                    {errors.firstName && <p className="text-red-500 text-[10px] mt-1 uppercase tracking-wider">{errors.firstName}</p>}
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Last Name</label>
                                                    <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className={`w-full bg-transparent border-b ${errors.lastName ? 'border-red-500' : 'border-divider'} text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors`} />
                                                    {errors.lastName && <p className="text-red-500 text-[10px] mt-1 uppercase tracking-wider">{errors.lastName}</p>}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div>
                                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Phone Number</label>
                                                    <input type="text" name="phone" value={formData.phone} onChange={handleChange} className={`w-full bg-transparent border-b ${errors.phone ? 'border-red-500' : 'border-divider'} text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors`} placeholder="+94 / 07..." />
                                                    {errors.phone && <p className="text-red-500 text-[10px] mt-1 uppercase tracking-wider">{errors.phone}</p>}
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Age</label>
                                                    <input type="number" name="age" value={formData.age} onChange={handleChange} className={`w-full bg-transparent border-b ${errors.age ? 'border-red-500' : 'border-divider'} text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors`} />
                                                    {errors.age && <p className="text-red-500 text-[10px] mt-1 uppercase tracking-wider">{errors.age}</p>}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Biography</label>
                                                <textarea rows="3" name="bio" value={formData.bio} onChange={handleChange} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors resize-none" placeholder="Tell your story..." />
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === 2 && (
                                        <motion.div 
                                            key="step2"
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="space-y-8"
                                        >
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div>
                                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Academic Year</label>
                                                    <select name="year" value={formData.year} onChange={handleChange} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text cursor-pointer">
                                                        {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Semester</label>
                                                    <select name="semester" value={formData.semester} onChange={handleChange} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text cursor-pointer">
                                                        {[1, 2].map(s => <option key={s} value={s}>Semester {s}</option>)}
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="p-6 bg-soft-surface rounded-2xl border border-divider">
                                                <h4 className="font-serif text-xl text-primary mb-4">Incognito Persona</h4>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                    <div className="md:col-span-2">
                                                        <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Alias</label>
                                                        <input type="text" name="incognitoAlias" value={formData.incognitoAlias} onChange={handleChange} className="w-full bg-transparent border-b border-divider text-lg font-light pb-2 focus:outline-none focus:border-text transition-colors" placeholder="e.g. Midnight Owl" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Avatar</label>
                                                        <input type="text" name="incognitoAvatar" value={formData.incognitoAvatar} onChange={handleChange} className="w-full bg-transparent border-b border-divider text-2xl text-center pb-2 focus:outline-none focus:border-text transition-colors" placeholder="🕵️" />
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === 3 && (
                                        <motion.div 
                                            key="step3"
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="space-y-8"
                                        >
                                            <div>
                                                <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Interests</label>
                                                <TagInput 
                                                    name="interests" 
                                                    placeholder="Add interests..." 
                                                    tags={formData.interests} 
                                                    setTags={(newTags) => setFormData({ ...formData, interests: newTags })} 
                                                />
                                            </div>
                                            
                                            <div>
                                                <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Vibe Tags</label>
                                                <TagInput 
                                                    name="vibeTags" 
                                                    placeholder="Add vibe tags..." 
                                                    tags={formData.vibeTags} 
                                                    setTags={(newTags) => setFormData({ ...formData, vibeTags: newTags })} 
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Ideal Hangout Spots</label>
                                                <TagInput 
                                                    name="funActivities" 
                                                    placeholder="Add hangout spots..." 
                                                    tags={formData.funActivities} 
                                                    setTags={(newTags) => setFormData({ ...formData, funActivities: newTags })} 
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Relationship Goals</label>
                                                <select name="relationshipGoals" value={formData.relationshipGoals} onChange={handleChange} className="w-full bg-transparent border-b border-divider text-lg font-serif italic pb-2 focus:outline-none focus:border-text transition-colors cursor-pointer text-text-secondary">
                                                    <option value="">Undisclosed</option>
                                                    <option value="friends">Friends</option>
                                                    <option value="study partner">Study Partner</option>
                                                    <option value="networking">Networking</option>
                                                    <option value="relationship">Relationship</option>
                                                </select>
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === 4 && (
                                        <motion.div 
                                            key="step4"
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="space-y-8"
                                        >
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div>
                                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Favorite Genres</label>
                                                    <TagInput 
                                                        name="favoriteGenres" 
                                                        placeholder="Add genres..." 
                                                        tags={formData.favoriteGenres} 
                                                        setTags={(newTags) => setFormData({ ...formData, favoriteGenres: newTags })} 
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Top Artists</label>
                                                    <TagInput 
                                                        name="favoriteArtists" 
                                                        placeholder="Add artists..." 
                                                        tags={formData.favoriteArtists} 
                                                        setTags={(newTags) => setFormData({ ...formData, favoriteArtists: newTags })} 
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Favorite Tracks</label>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                                                    {formData.favoriteTracks.map((track, idx) => (
                                                        <div key={idx} className="p-3 bg-soft-surface border border-divider rounded-xl relative group flex flex-col justify-center">
                                                            <button 
                                                                type="button" 
                                                                onClick={() => setFormData({ ...formData, favoriteTracks: formData.favoriteTracks.filter((_, i) => i !== idx) })}
                                                                className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700"
                                                            >
                                                                ×
                                                            </button>
                                                            <p className="text-xs font-bold text-text truncate">{track.title || 'Untitled'}</p>
                                                            <p className="text-[10px] text-text-muted italic truncate">{track.artist || 'Unknown'}</p>
                                                            {track.url && <a href={track.url} target="_blank" rel="noopener noreferrer" className="text-[8px] text-primary hover:underline mt-1 truncate">Link</a>}
                                                        </div>
                                                    ))}
                                                    {formData.favoriteTracks.length < 5 && (
                                                        <button 
                                                            type="button"
                                                            onClick={() => setShowTrackModal(true)}
                                                            className="p-3 border border-dashed border-divider rounded-xl flex items-center justify-center hover:border-primary transition-colors text-text-muted hover:text-primary min-h-[50px]"
                                                        >
                                                            <span className="text-sm font-bold uppercase tracking-widest">+ Add Track</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-3">Profile Photos</label>
                                                <div className="flex flex-wrap gap-4 mt-2">
                                                    {formData.profilePictures.map((photo, index) => (
                                                        <div key={index} className="relative w-16 h-16 rounded-lg border border-divider bg-soft-surface shadow-sm overflow-hidden">
                                                            <img src={photo instanceof File ? URL.createObjectURL(photo) : photo} alt="" className="w-full h-full object-cover" />
                                                            <button type="button" onClick={() => setFormData({ ...formData, profilePictures: formData.profilePictures.filter((_, i) => i !== index) })} className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center hover:bg-red-600">×</button>
                                                        </div>
                                                    ))}
                                                    {formData.profilePictures.length < 5 && (
                                                        <label className="w-16 h-16 border-2 border-dashed border-divider rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                                                            <span className="text-xl text-text-muted">+</span>
                                                            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => {
                                                                const files = Array.from(e.target.files);
                                                                if (formData.profilePictures.length + files.length > 5) {
                                                                    setMsg('Maximum 5 photos allowed');
                                                                    return;
                                                                }
                                                                setFormData({ ...formData, profilePictures: [...formData.profilePictures, ...files] });
                                                            }} />
                                                        </label>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="pt-10 flex justify-between gap-6 border-t border-divider">
                                    <button 
                                        type="button" 
                                        onClick={() => {
                                            if (step > 1) setStep(step - 1);
                                            else setIsEditing(false);
                                        }} 
                                        className="px-8 py-3 bg-transparent border border-divider text-text-secondary text-xs uppercase tracking-[0.15em] font-bold hover:border-text transition-colors disabled:opacity-50"
                                    >
                                        {step === 1 ? 'Cancel' : 'Back'}
                                    </button>
                                    
                                    <div className="flex gap-4">
                                        {step < 4 ? (
                                            <button 
                                                type="button" 
                                                onClick={() => setStep(step + 1)}
                                                disabled={Object.keys(errors).length > 0}
                                                className="px-10 py-3 bg-primary text-background text-xs uppercase tracking-[0.15em] font-bold shadow-soft hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Continue
                                            </button>
                                        ) : (
                                            <button 
                                                type="button" 
                                                onClick={() => handleSave()} 
                                                disabled={loading || saveSuccess || Object.keys(errors).length > 0} 
                                                className="px-10 py-3 bg-primary text-background text-xs uppercase tracking-[0.15em] font-bold shadow-soft hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {loading ? 'Saving...' : saveSuccess ? 'Saved ✓' : 'Save Changes'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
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
                                        <InterestChips title="Social Vibe" subtitle="Aesthetic Personality" interests={user.vibeTags} />
                                    </div>
                                    
                                    <SuggestedMatchesPreview />
                                </div>

                                <div className="lg:col-span-4 flex flex-col gap-10">
                                    <IdentityCard user={user} onVerifyClick={() => setShowVerifyModal(true)} />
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
