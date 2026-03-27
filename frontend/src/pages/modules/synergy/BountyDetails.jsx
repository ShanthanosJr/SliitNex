import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const API_BASE_URL = 'http://localhost:5000/api/synergy';

const BountyDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const [bounty, setBounty] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState(null);

    // Edit form state
    const [editForm, setEditForm] = useState({
        title: '',
        description: '',
        requiredSkills: '',
        budget: '',
        deadline: '',
        difficulty: '',
        status: '',
        contactEmail: '',
        contactPhone: '',
        contactWhatsapp: '',
        preferredContact: ''
    });
    const [saving, setSaving] = useState(false);
    const [editErrors, setEditErrors] = useState({});
    const [editTouched, setEditTouched] = useState({});

    useEffect(() => {
        fetchBounty();
    }, [id]);

    const fetchBounty = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/bounties/${id}`);
            const data = await res.json();
            if (data.success) {
                setBounty(data.data);
                setEditForm({
                    title: data.data.title || '',
                    description: data.data.description || '',
                    requiredSkills: (data.data.requiredSkills || []).join(', '),
                    budget: data.data.budget || '',
                    deadline: data.data.deadline ? data.data.deadline.split('T')[0] : '',
                    difficulty: data.data.difficulty || 'Intermediate',
                    status: data.data.status || 'open',
                    contactEmail: data.data.contactInfo?.email || '',
                    contactPhone: data.data.contactInfo?.phone || '',
                    contactWhatsapp: data.data.contactInfo?.whatsapp || '',
                    preferredContact: data.data.contactInfo?.preferredContact || 'email'
                });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleInterest = async () => {
        try {
            await fetch(`${API_BASE_URL}/bounties/${id}/interest`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            fetchBounty();
        } catch (error) {
            console.error(error);
        }
    };

    const validateEditField = (name, value) => {
        switch (name) {
            case 'title':
                if (!value.trim()) return 'Title is required';
                if (!/^[a-zA-Z\s]+$/.test(value)) return 'Title can only contain letters and spaces';
                if (value.trim().length < 10) return 'Title must be at least 10 characters';
                return '';
            case 'description':
                if (!value.trim()) return 'Description is required';
                if (!/^[a-zA-Z0-9\s]+$/.test(value)) return 'Description can only contain letters, numbers, and spaces';
                if (value.trim().length < 30) return 'Description must be at least 30 characters';
                return '';
            case 'requiredSkills': {
                if (!value.trim()) return 'At least one skill is required';
                const skillsArray = value.split(',').map((s) => s.trim()).filter((s) => s);
                for (const skill of skillsArray) {
                    if (!/^[a-zA-Z\s]+$/.test(skill)) return 'Skills can only contain letters';
                }
                return '';
            }
            case 'budget':
                if (!value.trim()) return 'Budget is required';
                if (!/^[0-9]+$/.test(value.replace(/,/g, ''))) return 'Budget can only contain numbers';
                return '';
            case 'deadline': {
                if (!value) return 'Deadline is required';
                const selectedDate = new Date(value);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (selectedDate < today) return 'Deadline must be a future date';
                return '';
            }
            case 'contactEmail':
                if (value.trim() && !/^[a-zA-Z0-9@.]+$/.test(value)) return 'Email can only contain letters, numbers, @ and . symbols';
                if (value.trim() && !/@/.test(value)) return 'Email must contain @ symbol';
                return '';
            case 'contactPhone':
            case 'contactWhatsapp':
                if (value.trim() && !/^\d{10}$/.test(value.replace(/\D/g, ''))) return 'Phone numbers must be exactly 10 digits';
                return '';
            default:
                return '';
        }
    };

    const validateEditForm = () => {
        const nextErrors = {};

        Object.keys(editForm).forEach((key) => {
            const validationError = validateEditField(key, editForm[key]);
            if (validationError) {
                nextErrors[key] = validationError;
                console.log(`Validation error in ${key}: ${validationError}`); // Debug log for validation errors
            }
        });

        if (!editForm.contactEmail && !editForm.contactPhone && !editForm.contactWhatsapp) {
            nextErrors.contact = 'At least one contact method is required';
        }

        setEditErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        let filteredValue = value;

        switch (name) {
            case 'title':
                filteredValue = value.replace(/[^a-zA-Z\s]/g, '');
                break;
            case 'description':
                filteredValue = value.replace(/[^a-zA-Z0-9\s]/g, '');
                break;
            case 'requiredSkills':
                filteredValue = value.replace(/[^a-zA-Z,\s]/g, '');
                break;
            case 'budget':
                filteredValue = value.replace(/[^\d,]/g, '');
                break;
            case 'contactEmail':
                filteredValue = value.replace(/[^a-zA-Z0-9@.]/g, '');
                break;
            case 'contactPhone':
            case 'contactWhatsapp':
                filteredValue = value.replace(/\D/g, '').slice(0, 10);
                break;
            default:
                break;
        }

        setEditForm((prev) => ({ ...prev, [name]: filteredValue }));

        if (editTouched[name]) {
            const validationError = validateEditField(name, filteredValue);
            setEditErrors((prev) => ({ ...prev, [name]: validationError }));
        }
    };

    const handleEditBlur = (e) => {
        const { name, value } = e.target;
        setEditTouched((prev) => ({ ...prev, [name]: true }));
        const validationError = validateEditField(name, value);
        setEditErrors((prev) => ({ ...prev, [name]: validationError }));
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        const touchedFields = {};
        Object.keys(editForm).forEach((key) => {
            touchedFields[key] = true;
        });
        setEditTouched(touchedFields);

        if (!validateEditForm()) {
            return;
        }

        setSaving(true);
        setError(null);

        try {
            const res = await fetch(`${API_BASE_URL}/bounties/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-test-user-id': user?._id || '',
                    'x-test-user-name': user?.name || user?.firstName || '',
                    'x-test-user-email': user?.email || ''
                },
                body: JSON.stringify({
                    title: editForm.title.trim(),
                    description: editForm.description.trim(),
                    requiredSkills: editForm.requiredSkills.split(',').map(s => s.trim()).filter(s => s),
                    budget: editForm.budget,
                    deadline: editForm.deadline,
                    difficulty: editForm.difficulty,
                    status: editForm.status,
                    contactInfo: {
                        email: editForm.contactEmail,
                        phone: editForm.contactPhone,
                        whatsapp: editForm.contactWhatsapp,
                        preferredContact: editForm.preferredContact
                    }
                })
            });
            const data = await res.json();
            if (data.success) {
                setBounty(data.data);
                setShowEditModal(false);
                setEditTouched({});
                setEditErrors({});
            } else {
                setError(data.message || 'Failed to update bounty');
            }
        } catch (error) {
            setError('Failed to connect to server');
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            const res = await fetch(`${API_BASE_URL}/bounties/${id}`, {
                method: 'DELETE',
                headers: {
                    'x-test-user-id': user?._id || '',
                    'x-test-user-name': user?.name || user?.firstName || '',
                    'x-test-user-email': user?.email || ''
                }
            });
            const data = await res.json();
            if (data.success) {
                navigate('/synergy/bounties');
            } else {
                setError(data.message || 'Failed to delete bounty');
            }
        } catch (error) {
            setError('Failed to connect to server');
            console.error(error);
        } finally {
            setDeleting(false);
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

    const getStatusColor = (status) => {
        switch (status) {
            case 'open': return 'bg-blue-500/10 text-blue-500 border-blue-500/30';
            case 'in-progress': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30';
            case 'completed': return 'bg-green-500/10 text-green-500 border-green-500/30';
            default: return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
        }
    };

    if (loading) return <div className="p-8 text-center animate-pulse font-mono flex justify-center h-[50vh] items-center">Loading bounty data...</div>;
    if (!bounty) return <div className="p-8 text-center text-red-500 font-bold h-[50vh] flex items-center justify-center">Bounty not found</div>;

    // Check if current user is the owner (handle both string ID and populated object)
    const posterId = typeof bounty.poster === 'string' ? bounty.poster : bounty.poster?._id;
    const isOwner = posterId === user?._id;
    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="animate-fade-in py-4">
            <Link to="/synergy/bounties" className="text-primary hover:underline font-bold mb-6 inline-flex border border-border bg-surface px-4 py-1.5 rounded-full items-center gap-2 transition-all hover:bg-background">&larr; Back to Bounty Board</Link>

            <div className="bg-surface border border-border rounded-xl p-6 md:p-8 mb-8 shadow-sm">
                <div className="flex flex-col gap-6 mb-6 border-b border-border pb-6">
                    <div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                            <h1 className="text-2xl md:text-4xl font-black text-accent tracking-tight">{bounty.title}</h1>
                            <div className="flex gap-2">
                                <span className={`text-xs font-bold px-2 py-1 rounded border ${getDifficultyColor(bounty.difficulty)}`}>
                                    {bounty.difficulty}
                                </span>
                                <span className={`text-xs font-bold px-2 py-1 rounded border ${getStatusColor(bounty.status)}`}>
                                    {bounty.status}
                                </span>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {bounty.requiredSkills?.map((skill, index) => (
                                <span key={index} className="bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider">
                                    {skill}
                                </span>
                            ))}
                        </div>
                        <p className="text-sm opacity-60 mt-2">Posted by: {bounty.posterName || 'Anonymous'}</p>
                    </div>

                    {isOwner && (
                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={() => setShowEditModal(true)}
                                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2.5 rounded-lg font-bold transition-all"
                            >
                                Edit Bounty
                            </button>
                            <button
                                onClick={() => setShowDeleteModal(true)}
                                className="bg-red-500/10 border border-red-500 text-red-500 hover:bg-red-500/20 px-6 py-2.5 rounded-lg font-bold transition-all"
                            >
                                Delete
                            </button>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-6">
                    <div className="bg-background border border-border rounded-lg p-4 text-center">
                        <div className="text-2xl font-black text-green-500">{bounty.budget || 'Negotiable'}</div>
                        <div className="text-sm opacity-60">Budget</div>
                    </div>
                    <div className="bg-background border border-border rounded-lg p-4 text-center">
                        <div className="text-2xl font-black text-primary">{bounty.applicants || 0}</div>
                        <div className="text-sm opacity-60">Interested</div>
                    </div>
                    <div className="bg-background border border-border rounded-lg p-4 text-center">
                        <div className="text-2xl font-black text-yellow-500">
                            {bounty.deadline ? new Date(bounty.deadline).toLocaleDateString() : 'Flexible'}
                        </div>
                        <div className="text-sm opacity-60">Deadline</div>
                    </div>
                </div>

                <div className="mb-6">
                    <h2 className="text-xl font-bold mb-3 flex items-center gap-2"><span className="text-primary">#</span> Description</h2>
                    <div className="bg-background/50 p-6 rounded-lg border border-border/50">
                        <p className="opacity-90 whitespace-pre-wrap leading-relaxed text-lg">{bounty.description}</p>
                    </div>
                </div>

                {/* Contact Information */}
                {bounty.contactInfo && (bounty.contactInfo.email || bounty.contactInfo.phone || bounty.contactInfo.whatsapp) && (
                    <div>
                        <h2 className="text-xl font-bold mb-3 flex items-center gap-2"><span className="text-primary">#</span> Contact Information</h2>
                        <div className="bg-background border border-border rounded-lg p-4">
                            <div className="flex flex-wrap gap-4">
                                {bounty.contactInfo.email && (
                                    <a href={`mailto:${bounty.contactInfo.email}`} className="flex items-center gap-2 text-primary hover:underline">
                                        <span>📧</span> {bounty.contactInfo.email}
                                    </a>
                                )}
                                {bounty.contactInfo.phone && (
                                    <a href={`tel:${bounty.contactInfo.phone}`} className="flex items-center gap-2 text-primary hover:underline">
                                        <span>📞</span> {bounty.contactInfo.phone}
                                    </a>
                                )}
                                {bounty.contactInfo.whatsapp && (
                                    <a href={`https://wa.me/${bounty.contactInfo.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-green-500 hover:underline">
                                        <span>💬</span> WhatsApp
                                    </a>
                                )}
                            </div>
                            {bounty.contactInfo.preferredContact && (
                                <p className="text-sm opacity-60 mt-2">Preferred: {bounty.contactInfo.preferredContact}</p>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && setShowEditModal(false)}>
                    <div className="bg-surface border border-border rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-4">Edit Bounty</h2>
                        {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4 text-red-500 text-sm">{error}</div>}
                        {editErrors.contact && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4 text-red-500 text-sm">{editErrors.contact}</div>}
                        <form onSubmit={handleUpdate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-2">Title <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="title"
                                    value={editForm.title}
                                    onChange={handleEditChange}
                                    onBlur={handleEditBlur}
                                    className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                        editErrors.title && editTouched.title ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-border focus:border-primary focus:ring-primary'
                                    }`}
                                    required
                                />
                                {editErrors.title && editTouched.title && (<p className="text-red-500 text-sm mt-1">! {editErrors.title}</p>)}
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-2">Description <span className="text-red-500">*</span></label>
                                <textarea
                                    name="description"
                                    value={editForm.description}
                                    onChange={handleEditChange}
                                    onBlur={handleEditBlur}
                                    rows={4}
                                    className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                        editErrors.description && editTouched.description ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-border focus:border-primary focus:ring-primary'
                                    }`}
                                    required
                                />
                                {editErrors.description && editTouched.description && (<p className="text-red-500 text-sm mt-1">! {editErrors.description}</p>)}
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-2">Required Skills (comma-separated) <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="requiredSkills"
                                    value={editForm.requiredSkills}
                                    onChange={handleEditChange}
                                    onBlur={handleEditBlur}
                                    className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                        editErrors.requiredSkills && editTouched.requiredSkills ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-border focus:border-primary focus:ring-primary'
                                    }`}
                                    required
                                />
                                {editErrors.requiredSkills && editTouched.requiredSkills && (<p className="text-red-500 text-sm mt-1">! {editErrors.requiredSkills}</p>)}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold mb-2">Budget <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        name="budget"
                                        value={editForm.budget}
                                        onChange={handleEditChange}
                                        onBlur={handleEditBlur}
                                        className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                            editErrors.budget && editTouched.budget ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-border focus:border-primary focus:ring-primary'
                                        }`}
                                        placeholder="e.g. LKR 10,000"
                                        required
                                    />
                                    {editErrors.budget && editTouched.budget && (<p className="text-red-500 text-sm mt-1">! {editErrors.budget}</p>)}
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-2">Deadline <span className="text-red-500">*</span></label>
                                    <input
                                        type="date"
                                        name="deadline"
                                        value={editForm.deadline}
                                        onChange={handleEditChange}
                                        onBlur={handleEditBlur}
                                        min={today}
                                        className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                            editErrors.deadline && editTouched.deadline ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-border focus:border-primary focus:ring-primary'
                                        }`}
                                        required
                                    />
                                    {editErrors.deadline && editTouched.deadline && (<p className="text-red-500 text-sm mt-1">! {editErrors.deadline}</p>)}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold mb-2">Difficulty</label>
                                    <select
                                        name="difficulty"
                                        value={editForm.difficulty}
                                        onChange={handleEditChange}
                                        className="w-full bg-background border border-border rounded-lg p-3 focus:border-primary outline-none"
                                    >
                                        <option value="Beginner">Beginner</option>
                                        <option value="Intermediate">Intermediate</option>
                                        <option value="Advanced">Advanced</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-2">Status</label>
                                    <select
                                        name="status"
                                        value={editForm.status}
                                        onChange={handleEditChange}
                                        className="w-full bg-background border border-border rounded-lg p-3 focus:border-primary outline-none"
                                    >
                                        <option value="open">Open</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>
                            </div>

                            <div className="border-t border-border pt-4 mt-4">
                                <h3 className="font-bold mb-3">Contact Information</h3>
                                <div className="grid grid-cols-1 gap-3">
                                    <input
                                        type="email"
                                        name="contactEmail"
                                        value={editForm.contactEmail}
                                        onChange={handleEditChange}
                                        onBlur={handleEditBlur}
                                        placeholder="Email"
                                        className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                            editErrors.contactEmail && editTouched.contactEmail ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-border focus:border-primary focus:ring-primary'
                                        }`}
                                    />
                                    {editErrors.contactEmail && editTouched.contactEmail && (<p className="text-red-500 text-sm mt-1">! {editErrors.contactEmail}</p>)}
                                    <input
                                        type="tel"
                                        name="contactPhone"
                                        value={editForm.contactPhone}
                                        onChange={handleEditChange}
                                        onBlur={handleEditBlur}
                                        placeholder="Phone"
                                        className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                            editErrors.contactPhone && editTouched.contactPhone ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-border focus:border-primary focus:ring-primary'
                                        }`}
                                    />
                                    {editErrors.contactPhone && editTouched.contactPhone && (<p className="text-red-500 text-sm mt-1">! {editErrors.contactPhone}</p>)}
                                    <input
                                        type="tel"
                                        name="contactWhatsapp"
                                        value={editForm.contactWhatsapp}
                                        onChange={handleEditChange}
                                        onBlur={handleEditBlur}
                                        placeholder="WhatsApp"
                                        className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                            editErrors.contactWhatsapp && editTouched.contactWhatsapp ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-border focus:border-primary focus:ring-primary'
                                        }`}
                                    />
                                    {editErrors.contactWhatsapp && editTouched.contactWhatsapp && (<p className="text-red-500 text-sm mt-1">! {editErrors.contactWhatsapp}</p>)}
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 py-2.5 border border-border rounded-lg font-bold hover:bg-background">Cancel</button>
                                <button type="submit" disabled={saving} className="flex-1 bg-primary text-white py-2.5 rounded-lg font-bold hover:opacity-90 disabled:opacity-50">
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && setShowDeleteModal(false)}>
                    <div className="bg-surface border border-border rounded-xl p-6 max-w-md w-full">
                        <h2 className="text-2xl font-bold mb-4 text-red-500">Delete Bounty</h2>
                        <p className="opacity-80 mb-6">Are you sure you want to delete "{bounty.title}"? This action cannot be undone.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-2.5 border border-border rounded-lg font-bold hover:bg-background">Cancel</button>
                            <button onClick={handleDelete} disabled={deleting} className="flex-1 bg-red-500 text-white py-2.5 rounded-lg font-bold hover:bg-red-600 disabled:opacity-50">
                                {deleting ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BountyDetails;
