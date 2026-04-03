import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const API_BASE_URL = 'http://localhost:5001/api/synergy';

const PostBounty = () => {
    const { user } = useSelector((state) => state.auth);
    const [activeTab, setActiveTab] = useState('browse');
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [selectedBounty, setSelectedBounty] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [bounties, setBounties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    // Form state
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        budget: '',
        deadline: '',
        skills: '',
        difficulty: 'Beginner',
        contactEmail: '',
        contactPhone: '',
        contactWhatsapp: '',
        preferredContact: 'email'
    });
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [submitting, setSubmitting] = useState(false);

    // Fetch bounties from API
    useEffect(() => {
        fetchBounties();
    }, []);

    const fetchBounties = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/bounties`);
            const data = await response.json();
            if (data.success) {
                setBounties(data.data || []);
            } else {
                setError(data.message || 'Failed to load bounties');
            }
        } catch (err) {
            setError('Failed to connect to server');
            console.error('Error fetching bounties:', err);
        } finally {
            setLoading(false);
        }
    };

    const validateField = (name, value) => {
        switch (name) {
            case 'title':
                if (!value.trim()) return 'Title is required';
                if (!/^[a-zA-Z\s]+$/.test(value)) return 'Title can only contain letters and spaces';
                if (value.length < 10) return 'Title must be at least 10 characters';
                return '';
            case 'description':
                if (!value.trim()) return 'Description is required';
                if (!/^[a-zA-Z0-9\s]+$/.test(value)) return 'Description can only contain letters, numbers, and spaces';
                if (value.length < 30) return 'Description must be at least 30 characters';
                return '';
            case 'budget':
                if (!value.trim()) return 'Budget is required';
                if (!/^[0-9]+$/.test(value.replace(/,/g, ''))) return 'Budget can only contain numbers';
                return '';
            case 'deadline':
                if (!value) return 'Deadline is required';
                if (new Date(value) < new Date()) return 'Deadline must be a future date';
                return '';
            case 'skills':
                if (!value.trim()) return 'At least one skill is required';
                const skillsArray = value.split(',').map(s => s.trim()).filter(s => s);
                for (let skill of skillsArray) {
                    if (!/^[a-zA-Z\s]+$/.test(skill)) return 'Skills can only contain letters';
                }
                return '';
            case 'contactEmail':
                if (value.trim() && !/^[a-zA-Z0-9@.]+$/.test(value)) return 'Email can only contain letters, numbers, @ and . symbols';
                if (value.trim() && !/@/.test(value)) return 'Email must contain @ symbol';
                return '';
            case 'contactPhone':
                if (value.trim() && !/^\d{10}$/.test(value.replace(/\D/g, ''))) return 'Phone number must be exactly 10 digits';
                return '';
            case 'contactWhatsapp':
                if (value.trim() && !/^\d{10}$/.test(value.replace(/\D/g, ''))) return 'WhatsApp number must be exactly 10 digits';
                return '';
            default:
                return '';
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        let filteredValue = value;

        // Apply character filtering based on field
        switch (name) {
            case 'title':
                // Only letters and spaces
                filteredValue = value.replace(/[^a-zA-Z\s]/g, '');
                break;
            case 'description':
                // Only letters, numbers, and spaces
                filteredValue = value.replace(/[^a-zA-Z0-9\s]/g, '');
                break;
            case 'budget':
                // Only numbers and commas
                filteredValue = value.replace(/[^\d,]/g, '');
                break;
            case 'skills':
                // Only letters, commas, and spaces
                filteredValue = value.replace(/[^a-zA-Z,\s]/g, '');
                break;
            case 'contactEmail':
                // Only letters, numbers, @, and .
                filteredValue = value.replace(/[^a-zA-Z0-9@.]/g, '');
                break;
            case 'contactPhone':
            case 'contactWhatsapp':
                // Only numbers
                filteredValue = value.replace(/\D/g, '').slice(0, 10);
                break;
            default:
                break;
        }

        setFormData(prev => ({ ...prev, [name]: filteredValue }));
        if (touched[name]) {
            setErrors(prev => ({ ...prev, [name]: validateField(name, filteredValue) }));
        }
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
        setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const allTouched = {};
        const newErrors = {};
        Object.keys(formData).forEach(key => {
            allTouched[key] = true;
            const error = validateField(key, formData[key]);
            if (error) newErrors[key] = error;
        });
        setTouched(allTouched);
        setErrors(newErrors);

        // Validate at least one contact method
        if (!formData.contactEmail && !formData.contactPhone && !formData.contactWhatsapp) {
            setErrors(prev => ({ ...prev, contact: 'At least one contact method is required' }));
            return;
        }

        if (Object.keys(newErrors).length === 0) {
            setSubmitting(true);
            try {
                const response = await fetch(`${API_BASE_URL}/bounties`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-test-user-id': user?._id || '',
                        'x-test-user-name': user?.name || user?.firstName || '',
                        'x-test-user-email': user?.email || ''
                    },
                    body: JSON.stringify({
                        title: formData.title,
                        description: formData.description,
                        budget: formData.budget,
                        deadline: formData.deadline,
                        requiredSkills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
                        difficulty: formData.difficulty,
                        contactInfo: {
                            email: formData.contactEmail,
                            phone: formData.contactPhone,
                            whatsapp: formData.contactWhatsapp,
                            preferredContact: formData.preferredContact
                        }
                    })
                });
                const data = await response.json();
                if (data.success) {
                    setShowSuccessModal(true);
                    setFormData({
                        title: '',
                        description: '',
                        budget: '',
                        deadline: '',
                        skills: '',
                        difficulty: 'Beginner',
                        contactEmail: '',
                        contactPhone: '',
                        contactWhatsapp: '',
                        preferredContact: 'email'
                    });
                    setTouched({});
                    fetchBounties(); // Refresh bounties list
                } else {
                    setError(data.message || 'Failed to create bounty');
                }
            } catch (err) {
                setError('Failed to create bounty');
                console.error('Error creating bounty:', err);
            } finally {
                setSubmitting(false);
            }
        }
    };

    const handleApply = async (bounty) => {
        setSelectedBounty(bounty);
        try {
            // Express interest in the bounty
            await fetch(`${API_BASE_URL}/bounties/${bounty._id}/interest`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            setShowApplyModal(true);
            fetchBounties(); // Refresh to update applicant count
        } catch (err) {
            console.error('Error expressing interest:', err);
            setShowApplyModal(true); // Still show modal
        }
    };

    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case 'Beginner': return 'bg-green-500/10 text-green-500 border-green-500/30';
            case 'Intermediate': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30';
            case 'Advanced': return 'bg-red-500/10 text-red-500 border-red-500/30';
            default: return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
        }
    };

    // Check if current user owns a bounty
    const isOwner = (bounty) => {
        const posterId = typeof bounty.poster === 'string' ? bounty.poster : bounty.poster?._id;
        return posterId === user?._id;
    };

    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="animate-fade-in p-6 bg-surface border border-border rounded-xl">
            <Link to="/synergy" className="text-primary hover:underline font-bold mb-6 inline-block">
                &larr; Back to Synergy Hub
            </Link>

            {/* Header */}
            <div className="mb-8 border-b border-border pb-6">
                <h1 className="text-3xl font-black text-accent mb-2">Bounty Board</h1>
                <p className="opacity-80">Post project opportunities or find bounties to work on</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 flex-wrap">
                <button
                    onClick={() => setActiveTab('browse')}
                    className={`px-6 py-2 rounded-lg font-bold transition-all ${
                        activeTab === 'browse'
                            ? 'bg-primary text-white'
                            : 'bg-background border border-border hover:border-primary'
                    }`}
                >
                    Browse Bounties
                </button>
                <button
                    onClick={() => setActiveTab('my')}
                    className={`px-6 py-2 rounded-lg font-bold transition-all ${
                        activeTab === 'my'
                            ? 'bg-primary text-white'
                            : 'bg-background border border-border hover:border-primary'
                    }`}
                >
                    My Bounties
                </button>
                <button
                    onClick={() => setActiveTab('create')}
                    className={`px-6 py-2 rounded-lg font-bold transition-all ${
                        activeTab === 'create'
                            ? 'bg-primary text-white'
                            : 'bg-background border border-border hover:border-primary'
                    }`}
                >
                    + Post a Bounty
                </button>
            </div>

            {/* Browse Bounties Tab */}
            {activeTab === 'browse' && (
                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center py-8">
                            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                            <p className="opacity-60">Loading bounties...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
                            <p className="text-red-500">{error}</p>
                            <button onClick={fetchBounties} className="mt-2 text-primary hover:underline">Try again</button>
                        </div>
                    ) : bounties.length === 0 ? (
                        <div className="bg-background border border-border rounded-xl p-8 text-center">
                            <span className="text-4xl block mb-3">📋</span>
                            <p className="opacity-60 mb-2 font-bold text-lg">No bounties available</p>
                            <p className="opacity-50 text-sm">Be the first to post a bounty!</p>
                        </div>
                    ) : (
                        bounties.map(bounty => (
                            <div key={bounty._id} className={`bg-background border rounded-xl p-5 transition-all ${isOwner(bounty) ? 'border-primary/50 ring-1 ring-primary/20' : 'border-border hover:border-primary/50'}`}>
                                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                    <div className="flex-grow">
                                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                                            <h3 className="text-xl font-bold">{bounty.title}</h3>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getDifficultyColor(bounty.difficulty)}`}>
                                                {bounty.difficulty}
                                            </span>
                                            {isOwner(bounty) && (
                                                <span className="text-xs font-bold px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/30">
                                                    Your Bounty
                                                </span>
                                            )}
                                        </div>
                                        <p className="opacity-70 text-sm mb-3">{bounty.description}</p>
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            {(bounty.requiredSkills || []).map((skill, idx) => (
                                                <span key={idx} className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-medium">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                        <div className="flex flex-wrap gap-4 text-sm opacity-60">
                                            {bounty.budget && <span>💰 {bounty.budget}</span>}
                                            {bounty.deadline && <span>📅 Due: {new Date(bounty.deadline).toLocaleDateString()}</span>}
                                            <span>👤 By: {bounty.posterName || 'Anonymous'}</span>
                                            <span>📝 {bounty.applicants || 0} interested</span>
                                        </div>
                                        {/* Contact Information */}
                                        {bounty.contactInfo && (
                                            <div className="mt-3 pt-3 border-t border-border">
                                                <p className="text-xs font-bold opacity-60 mb-2">Contact Info:</p>
                                                <div className="flex flex-wrap gap-3 text-sm">
                                                    {bounty.contactInfo.email && (
                                                        <a href={`mailto:${bounty.contactInfo.email}`} className="text-primary hover:underline">
                                                            📧 {bounty.contactInfo.email}
                                                        </a>
                                                    )}
                                                    {bounty.contactInfo.phone && (
                                                        <a href={`tel:${bounty.contactInfo.phone}`} className="text-primary hover:underline">
                                                            📞 {bounty.contactInfo.phone}
                                                        </a>
                                                    )}
                                                    {bounty.contactInfo.whatsapp && (
                                                        <a href={`https://wa.me/${bounty.contactInfo.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-green-500 hover:underline">
                                                            💬 WhatsApp
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex gap-2 flex-shrink-0">
                                        <button
                                            onClick={() => navigate(`/synergy/bounty/${bounty._id}`)}
                                            className={`px-4 py-2 rounded-lg font-bold transition-all whitespace-nowrap ${
                                                isOwner(bounty)
                                                    ? 'bg-primary text-white hover:opacity-90'
                                                    : 'bg-background border border-border hover:border-primary'
                                            }`}
                                        >
                                            {isOwner(bounty) ? 'Manage Bounty' : 'View Details'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* My Bounties Tab */}
            {activeTab === 'my' && (
                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center py-8">
                            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                            <p className="opacity-60">Loading your bounties...</p>
                        </div>
                    ) : bounties.filter(b => isOwner(b)).length === 0 ? (
                        <div className="bg-background border border-border rounded-xl p-8 text-center">
                            <span className="text-4xl block mb-3">📋</span>
                            <p className="opacity-60 mb-2 font-bold text-lg">You haven't posted any bounties yet</p>
                            <button
                                onClick={() => setActiveTab('create')}
                                className="mt-4 bg-primary text-white px-6 py-2 rounded-lg font-bold hover:opacity-90 transition-all"
                            >
                                Post Your First Bounty
                            </button>
                        </div>
                    ) : (
                        bounties.filter(b => isOwner(b)).map(bounty => (
                            <div key={bounty._id} className="bg-background border border-primary/50 ring-1 ring-primary/20 rounded-xl p-5 transition-all">
                                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                    <div className="flex-grow">
                                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                                            <h3 className="text-xl font-bold">{bounty.title}</h3>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getDifficultyColor(bounty.difficulty)}`}>
                                                {bounty.difficulty}
                                            </span>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                                                bounty.status === 'open' ? 'bg-blue-500/10 text-blue-500 border-blue-500/30' :
                                                bounty.status === 'in-progress' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30' :
                                                'bg-green-500/10 text-green-500 border-green-500/30'
                                            }`}>
                                                {bounty.status}
                                            </span>
                                        </div>
                                        <p className="opacity-70 text-sm mb-3 line-clamp-2">{bounty.description}</p>
                                        <div className="flex flex-wrap gap-4 text-sm opacity-60">
                                            {bounty.budget && <span>💰 {bounty.budget}</span>}
                                            {bounty.deadline && <span>📅 Due: {new Date(bounty.deadline).toLocaleDateString()}</span>}
                                            <span>📝 {bounty.applicants || 0} interested</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 flex-shrink-0">
                                        <button
                                            onClick={() => navigate(`/synergy/bounty/${bounty._id}`)}
                                            className="bg-primary text-white px-4 py-2 rounded-lg font-bold transition-all whitespace-nowrap hover:opacity-90"
                                        >
                                            Manage Bounty
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Create Bounty Tab */}
            {activeTab === 'create' && (
                <div className="bg-background border border-border rounded-xl p-6">
                    <h2 className="text-xl font-bold mb-6">Create New Bounty</h2>
                    {errors.contact && (
                        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4">
                            <p className="text-red-500 text-sm">! {errors.contact}</p>
                        </div>
                    )}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-bold opacity-80 mb-2">
                                Bounty Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                placeholder="e.g. Build a responsive landing page"
                                className={`w-full bg-surface border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                    errors.title && touched.title ? 'border-red-500' : 'border-border focus:border-primary'
                                }`}
                            />
                            {errors.title && touched.title && (
                                <p className="text-red-500 text-sm mt-1">! {errors.title}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-bold opacity-80 mb-2">
                                Description <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                placeholder="Describe the task, requirements, and deliverables..."
                                rows={4}
                                className={`w-full bg-surface border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                    errors.description && touched.description ? 'border-red-500' : 'border-border focus:border-primary'
                                }`}
                            />
                            {errors.description && touched.description && (
                                <p className="text-red-500 text-sm mt-1">! {errors.description}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold opacity-80 mb-2">
                                    Budget <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="budget"
                                    value={formData.budget}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    placeholder="e.g. LKR 10,000 - 15,000"
                                    className={`w-full bg-surface border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                        errors.budget && touched.budget ? 'border-red-500' : 'border-border focus:border-primary'
                                    }`}
                                />
                                {errors.budget && touched.budget && (
                                    <p className="text-red-500 text-sm mt-1">! {errors.budget}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold opacity-80 mb-2">
                                    Deadline <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="deadline"
                                    value={formData.deadline}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    min={today}
                                    className={`w-full bg-surface border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                        errors.deadline && touched.deadline ? 'border-red-500' : 'border-border focus:border-primary'
                                    }`}
                                />
                                {errors.deadline && touched.deadline && (
                                    <p className="text-red-500 text-sm mt-1">! {errors.deadline}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold opacity-80 mb-2">
                                    Required Skills <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="skills"
                                    value={formData.skills}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    placeholder="e.g. React, Node.js, MongoDB"
                                    className={`w-full bg-surface border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                        errors.skills && touched.skills ? 'border-red-500' : 'border-border focus:border-primary'
                                    }`}
                                />
                                {errors.skills && touched.skills && (
                                    <p className="text-red-500 text-sm mt-1">! {errors.skills}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold opacity-80 mb-2">
                                    Difficulty Level
                                </label>
                                <select
                                    name="difficulty"
                                    value={formData.difficulty}
                                    onChange={handleChange}
                                    className="w-full bg-surface border border-border rounded-lg p-3 focus:outline-none focus:border-primary transition-all"
                                >
                                    <option value="Beginner">Beginner</option>
                                    <option value="Intermediate">Intermediate</option>
                                    <option value="Advanced">Advanced</option>
                                </select>
                            </div>
                        </div>

                        {/* Contact Information Section */}
                        <div className="border-t border-border pt-5 mt-5">
                            <h3 className="text-lg font-bold mb-4">Contact Information</h3>
                            <p className="text-sm opacity-60 mb-4">Provide at least one way for interested developers to contact you.</p>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-bold opacity-80 mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        name="contactEmail"
                                        value={formData.contactEmail}
                                        onChange={handleChange}
                                        placeholder="your@email.com"
                                        className="w-full bg-surface border border-border rounded-lg p-3 focus:outline-none focus:border-primary transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold opacity-80 mb-2">
                                        Phone
                                    </label>
                                    <input
                                        type="tel"
                                        name="contactPhone"
                                        value={formData.contactPhone}
                                        onChange={handleChange}
                                        placeholder="+94 77 123 4567"
                                        className="w-full bg-surface border border-border rounded-lg p-3 focus:outline-none focus:border-primary transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold opacity-80 mb-2">
                                        WhatsApp
                                    </label>
                                    <input
                                        type="tel"
                                        name="contactWhatsapp"
                                        value={formData.contactWhatsapp}
                                        onChange={handleChange}
                                        placeholder="+94 77 123 4567"
                                        className="w-full bg-surface border border-border rounded-lg p-3 focus:outline-none focus:border-primary transition-all"
                                    />
                                </div>
                            </div>

                            <div className="mt-4">
                                <label className="block text-sm font-bold opacity-80 mb-2">
                                    Preferred Contact Method
                                </label>
                                <select
                                    name="preferredContact"
                                    value={formData.preferredContact}
                                    onChange={handleChange}
                                    className="w-full md:w-48 bg-surface border border-border rounded-lg p-3 focus:outline-none focus:border-primary transition-all"
                                >
                                    <option value="email">Email</option>
                                    <option value="phone">Phone</option>
                                    <option value="whatsapp">WhatsApp</option>
                                </select>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-border">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="bg-primary hover:opacity-90 text-white px-8 py-3 rounded-lg font-bold transition-all disabled:opacity-50"
                            >
                                {submitting ? 'Posting...' : 'Post Bounty'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Apply Modal */}
            {showApplyModal && selectedBounty && (
                <div
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4"
                    onClick={(e) => e.target === e.currentTarget && setShowApplyModal(false)}
                >
                    <div className="bg-surface border border-border rounded-xl p-6 max-w-md w-full shadow-2xl animate-scale-in">
                        <div className="flex justify-center mb-4">
                            <div className="w-16 h-16 bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center">
                                <span className="text-3xl">✓</span>
                            </div>
                        </div>
                        <h2 className="text-xl font-bold text-center mb-2">Application Submitted!</h2>
                        <p className="text-center opacity-80 mb-6">
                            Your application for <span className="font-semibold text-primary">"{selectedBounty.title}"</span> has been submitted. The bounty poster will review and contact you.
                        </p>
                        <button
                            onClick={() => setShowApplyModal(false)}
                            className="w-full bg-primary hover:opacity-90 text-white py-3 rounded-lg font-bold transition-all"
                        >
                            Got it!
                        </button>
                    </div>
                </div>
            )}

            {/* Success Modal for Posting */}
            {showSuccessModal && (
                <div
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4"
                    onClick={(e) => e.target === e.currentTarget && setShowSuccessModal(false)}
                >
                    <div className="bg-surface border border-border rounded-xl p-6 max-w-md w-full shadow-2xl animate-scale-in">
                        <div className="flex justify-center mb-4">
                            <div className="w-16 h-16 bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center">
                                <span className="text-3xl">🎉</span>
                            </div>
                        </div>
                        <h2 className="text-xl font-bold text-center mb-2">Bounty Posted!</h2>
                        <p className="text-center opacity-80 mb-6">
                            Your bounty has been posted successfully. Developers will be able to apply for it.
                        </p>
                        <button
                            onClick={() => {
                                setShowSuccessModal(false);
                                setActiveTab('browse');
                            }}
                            className="w-full bg-primary hover:opacity-90 text-white py-3 rounded-lg font-bold transition-all"
                        >
                            View Bounties
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PostBounty;
