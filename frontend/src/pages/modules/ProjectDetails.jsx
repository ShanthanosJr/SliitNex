import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import TaskManagement from '../../components/synergy/TaskManagement';
import ApplicationModal from '../../components/synergy/ApplicationModal';

const API_BASE_URL = 'http://localhost:5001/api/synergy';

const ProjectDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [hasApplied, setHasApplied] = useState(false);
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [applications, setApplications] = useState([]);
    const [showApplications, setShowApplications] = useState(false);

    // Edit form state
    const [editForm, setEditForm] = useState({
        title: '',
        description: '',
        requiredSkills: '',
        deadline: '',
        teamSize: '',
        status: ''
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [editErrors, setEditErrors] = useState({});
    const [editTouched, setEditTouched] = useState({});

    useEffect(() => {
        fetchProject();
    }, [id]);

    useEffect(() => {
        if (user) {
            fetchMyApplicationStatus();
        }
    }, [id, user]);

    const getRequestHeaders = (includeContentType = false) => {
        const headers = {};

        if (includeContentType) {
            headers['Content-Type'] = 'application/json';
        }

        return headers;
    };

    const fetchProject = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/projects/${id}`, {
                headers: getRequestHeaders()
            });
            const data = await res.json();
            if (data.success) {
                setProject(data.data);
                setEditForm({
                    title: data.data.title || '',
                    description: data.data.description || '',
                    requiredSkills: (data.data.requiredSkills || []).join(', '),
                    deadline: data.data.deadline ? data.data.deadline.split('T')[0] : '',
                    teamSize: data.data.teamSize ? String(data.data.teamSize).replace(/\D/g, '') : '',
                    status: data.data.status || 'open'
                });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMyApplicationStatus = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/applications/my`, {
                headers: getRequestHeaders()
            });
            const data = await res.json();

            if (data.success) {
                const alreadyApplied = (data.data || []).some((application) => {
                    if (application.status !== 'pending') {
                        return false;
                    }
                    const projectId = typeof application.project === 'string'
                        ? application.project
                        : application.project?._id;
                    return projectId === id;
                });

                setHasApplied(alreadyApplied);
            }
        } catch (fetchError) {
            console.error('Error fetching application status:', fetchError);
        }
    };

    const fetchApplications = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/projects/${id}/applications`, {
                headers: getRequestHeaders()
            });
            const data = await res.json();
            if (data.success) {
                setApplications(data.data || []);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const validateEditField = (name, value) => {
        switch (name) {
            case 'title':
                if (!value.trim()) return 'Project title is required';
                if (!/^[a-zA-Z\s]+$/.test(value)) return 'Title can only contain letters and spaces';
                if (value.trim().length < 3) return 'Title must be at least 3 characters';
                if (value.trim().length > 100) return 'Title must be less than 100 characters';
                return '';
            case 'description':
                if (!value.trim()) return 'Description is required';
                if (!/^[a-zA-Z0-9\s]+$/.test(value)) return 'Description can only contain letters, numbers, and spaces';
                if (value.trim().length < 20) return 'Description must be at least 20 characters';
                if (value.trim().length > 500) return 'Description must be less than 500 characters';
                return '';
            case 'requiredSkills': {
                if (!value.trim()) return 'Required skills are required';
                const skills = value.split(',').map(s => s.trim()).filter(s => s);
                for (const skill of skills) {
                    if (!/^[a-zA-Z\s]+$/.test(skill)) return 'Skills can only contain letters';
                }
                if (skills.length === 0) return 'Please enter at least one skill';
                return '';
            }
            case 'deadline': {
                if (!value) return 'Deadline is required';
                const selectedDate = new Date(value);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (selectedDate < today) return 'Deadline must be a future date';
                return '';
            }
            case 'teamSize': {
                if (!value) return 'Team size is required';
                if (!/^\d+$/.test(value.toString())) return 'Team size must be a number';
                const size = parseInt(value, 10);
                if (Number.isNaN(size) || size < 1) return 'Team size must be at least 1';
                if (size > 20) return 'Team size cannot exceed 20';
                return '';
            }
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
            }
        });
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
            case 'teamSize':
                filteredValue = value.replace(/\D/g, '');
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
        const normalizedValue = name === 'teamSize' ? value.replace(/\D/g, '') : value;
        setEditTouched((prev) => ({ ...prev, [name]: true }));
        const validationError = validateEditField(name, normalizedValue);
        setEditErrors((prev) => ({ ...prev, [name]: validationError }));
    };

    const handleApply = async () => {
        if (isDeadlinePassed) return;
        setShowApplyModal(true);
    };

    const handleCloseApplyModal = () => {
        setShowApplyModal(false);
        fetchMyApplicationStatus();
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
            const res = await fetch(`${API_BASE_URL}/projects/${id}`, {
                method: 'PUT',
                headers: getRequestHeaders(true),
                body: JSON.stringify({
                    title: editForm.title.trim(),
                    description: editForm.description.trim(),
                    requiredSkills: editForm.requiredSkills.split(',').map(s => s.trim()).filter(s => s),
                    deadline: editForm.deadline,
                    teamSize: parseInt(editForm.teamSize),
                    status: editForm.status
                })
            });
            const data = await res.json();
            if (data.success) {
                setProject(data.data);
                setShowEditModal(false);
                setEditTouched({});
                setEditErrors({});
            } else {
                setError(data.message || 'Failed to update project');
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
            const res = await fetch(`${API_BASE_URL}/projects/${id}`, {
                method: 'DELETE',
                headers: getRequestHeaders()
            });
            const data = await res.json();
            if (data.success) {
                navigate('/synergy');
            } else {
                setError(data.message || 'Failed to delete project');
            }
        } catch (error) {
            setError('Failed to connect to server');
            console.error(error);
        } finally {
            setDeleting(false);
        }
    };

    const handleApplicationAction = async (appId, action) => {
        try {
            const res = await fetch(`${API_BASE_URL}/applications/${appId}/${action}`, {
                method: 'PATCH',
                headers: getRequestHeaders()
            });
            const data = await res.json();
            if (data.success) {
                fetchApplications();
                if (action === 'accept') {
                    fetchProject(); // Refresh project to show new member
                }
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div className="p-8 text-center animate-pulse font-mono flex justify-center h-[50vh] items-center">Loading project data...</div>;
    if (!project) return <div className="p-8 text-center text-red-500 font-bold h-[50vh] flex items-center justify-center">Project not found</div>;

    // Check if current user is the owner or member
    // Handle both cases: creator/member as string ID or as populated object
    const creatorId = typeof project.creator === 'string' ? project.creator : project.creator?._id;
    const isOwner = creatorId === user?._id;
    const isMember = project.members?.some(m => {
        const memberId = typeof m === 'string' ? m : m._id;
        return memberId === user?._id;
    });
    const isDeadlinePassed = project.deadline
        ? new Date(project.deadline).setHours(23, 59, 59, 999) < Date.now()
        : false;
    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="animate-fade-in py-4">
            <Link to="/synergy" className="text-primary hover:underline font-bold mb-6 inline-flex border border-border bg-surface px-4 py-1.5 rounded-full items-center gap-2 transition-all hover:bg-background">&larr; Back to Synergy Hub</Link>

            <div className="bg-surface border border-border rounded-xl p-8 mb-8 shadow-sm">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-6 border-b border-border pb-6">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <h1 className="text-3xl md:text-4xl font-black text-accent tracking-tight">{project.title}</h1>
                            {project.status && (
                                <span className={`text-xs font-bold px-2 py-1 rounded border ${
                                    project.status === 'completed' ? 'bg-green-500/10 text-green-500 border-green-500/30' :
                                    project.status === 'in-progress' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30' :
                                    'bg-blue-500/10 text-blue-500 border-blue-500/30'
                                }`}>
                                    {project.status === 'open' ? 'Open' : project.status}
                                </span>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {project.requiredSkills?.map((skill, index) => (
                                <span key={index} className="bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider">
                                    {skill}
                                </span>
                            ))}
                        </div>
                        {project.creatorName && (
                            <p className="text-sm opacity-60 mt-2">Created by: {project.creatorName}</p>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-3">
                        {isOwner ? (
                            <>
                                <button
                                    onClick={() => setShowEditModal(true)}
                                    className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2.5 rounded-lg font-bold transition-all"
                                >
                                    Edit Project
                                </button>
                                <button
                                    onClick={() => setShowDeleteModal(true)}
                                    className="bg-red-500/10 border border-red-500 text-red-500 hover:bg-red-500/20 px-6 py-2.5 rounded-lg font-bold transition-all"
                                >
                                    Delete
                                </button>
                                <button
                                    onClick={() => { setShowApplications(true); fetchApplications(); }}
                                    className="bg-primary/10 border border-primary text-primary hover:bg-primary/20 px-6 py-2.5 rounded-lg font-bold transition-all"
                                >
                                    Applications
                                </button>
                            </>
                        ) : !isMember ? (
                            <div className="space-y-2">
                                <button
                                onClick={handleApply}
                                disabled={hasApplied || project.members?.length >= project.teamSize || isDeadlinePassed}
                                className="bg-primary hover:opacity-90 text-white px-8 py-3 rounded-lg font-bold transition-all shadow hover:shadow-md disabled:opacity-50 min-w-[200px]"
                            >
                                {isDeadlinePassed ? 'Deadline Passed' : hasApplied ? 'Applied' : (project.members?.length >= project.teamSize ? 'Team Full' : 'Apply')}
                                </button>
                            </div>
                        ) : (
                            <div className="bg-green-500/10 text-green-500 border border-green-500 px-6 py-2.5 rounded-lg font-bold flex items-center gap-2">
                                <span className="text-xl leading-none">✓</span> Member
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <h2 className="text-xl font-bold mb-3 flex items-center gap-2"><span className="text-primary">#</span> About this project</h2>
                    <div className="bg-background/50 p-6 rounded-lg border border-border/50">
                        <p className="opacity-90 whitespace-pre-wrap leading-relaxed text-lg">{project.description}</p>
                    </div>
                    <div className="mt-6 flex items-center gap-4">
                        <div className="flex-grow bg-border h-2 rounded-full overflow-hidden">
                            <div
                                className="bg-primary h-full"
                                style={{ width: `${Math.min(100, (project.members?.length || 1) / project.teamSize * 100)}%` }}
                            />
                        </div>
                        <div className="opacity-80 font-bold text-sm whitespace-nowrap">
                            Team: {project.members?.length || 1} / {project.teamSize}
                        </div>
                    </div>
                    {project.deadline && (
                        <div className="mt-4 text-sm opacity-60">
                            Deadline: {new Date(project.deadline).toLocaleDateString()}
                        </div>
                    )}
                </div>
            </div>

            <TaskManagement projectId={project._id} isMember={isMember || isOwner} />

            {/* Edit Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && setShowEditModal(false)}>
                    <div className="bg-surface border border-border rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-4">Edit Project</h2>
                        {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4 text-red-500 text-sm">{error}</div>}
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
                                        editErrors.title && editTouched.title
                                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                            : 'border-border focus:border-primary focus:ring-primary'
                                    }`}
                                    required
                                />
                                {editErrors.title && editTouched.title && (
                                    <p className="text-red-500 text-sm mt-1">! {editErrors.title}</p>
                                )}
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
                                        editErrors.description && editTouched.description
                                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                            : 'border-border focus:border-primary focus:ring-primary'
                                    }`}
                                    required
                                />
                                {editErrors.description && editTouched.description && (
                                    <p className="text-red-500 text-sm mt-1">! {editErrors.description}</p>
                                )}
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
                                        editErrors.requiredSkills && editTouched.requiredSkills
                                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                            : 'border-border focus:border-primary focus:ring-primary'
                                    }`}
                                    required
                                />
                                {editErrors.requiredSkills && editTouched.requiredSkills && (
                                    <p className="text-red-500 text-sm mt-1">! {editErrors.requiredSkills}</p>
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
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
                                            editErrors.deadline && editTouched.deadline
                                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                                : 'border-border focus:border-primary focus:ring-primary'
                                        }`}
                                        required
                                    />
                                    {editErrors.deadline && editTouched.deadline && (
                                        <p className="text-red-500 text-sm mt-1">! {editErrors.deadline}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-2">Team Size <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        name="teamSize"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        value={editForm.teamSize}
                                        onChange={handleEditChange}
                                        onBlur={handleEditBlur}
                                        onKeyDown={(e) => {
                                            if (['-', '+', 'e', 'E', '.'].includes(e.key)) {
                                                e.preventDefault();
                                            }
                                        }}
                                        className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                            editErrors.teamSize && editTouched.teamSize
                                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                                : 'border-border focus:border-primary focus:ring-primary'
                                        }`}
                                        required
                                    />
                                    {editErrors.teamSize && editTouched.teamSize && (
                                        <p className="text-red-500 text-sm mt-1">! {editErrors.teamSize}</p>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-2">Status</label>
                                <select
                                    value={editForm.status}
                                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                                    className="w-full bg-background border border-border rounded-lg p-3 focus:border-primary outline-none"
                                >
                                    <option value="open">Open</option>
                                    <option value="in-progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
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
                        <h2 className="text-2xl font-bold mb-4 text-red-500">Delete Project</h2>
                        <p className="opacity-80 mb-6">Are you sure you want to delete "{project.title}"? This action cannot be undone and will also delete all associated tasks.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-2.5 border border-border rounded-lg font-bold hover:bg-background">Cancel</button>
                            <button onClick={handleDelete} disabled={deleting} className="flex-1 bg-red-500 text-white py-2.5 rounded-lg font-bold hover:bg-red-600 disabled:opacity-50">
                                {deleting ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Applications Modal */}
            {showApplications && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && setShowApplications(false)}>
                    <div className="bg-surface border border-border rounded-xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-4">Project Applications</h2>
                        {applications.length === 0 ? (
                            <p className="text-center opacity-60 py-8">No applications yet</p>
                        ) : (
                            <div className="space-y-4">
                                {applications.map(app => (
                                    <div key={app._id} className="bg-background border border-border rounded-lg p-4">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="font-bold">{app.applicantName || 'Anonymous'}</p>
                                                <p className="text-xs opacity-60">{new Date(app.createdAt).toLocaleDateString()}</p>
                                            </div>
                                            <span className={`text-xs font-bold px-2 py-1 rounded ${
                                                app.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                                                app.status === 'accepted' ? 'bg-green-500/10 text-green-500' :
                                                'bg-red-500/10 text-red-500'
                                            }`}>{app.status}</span>
                                        </div>
                                        {app.message && <p className="text-sm opacity-80 mb-3">{app.message}</p>}
                                        {app.status === 'pending' && (
                                            <div className="flex gap-2">
                                                <button onClick={() => handleApplicationAction(app._id, 'accept')} className="flex-1 bg-green-500 text-white py-1.5 rounded font-bold text-sm hover:bg-green-600">Accept</button>
                                                <button onClick={() => handleApplicationAction(app._id, 'reject')} className="flex-1 bg-red-500/10 text-red-500 border border-red-500 py-1.5 rounded font-bold text-sm hover:bg-red-500/20">Reject</button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                        <button onClick={() => setShowApplications(false)} className="w-full mt-4 py-2.5 border border-border rounded-lg font-bold hover:bg-background">Close</button>
                    </div>
                </div>
            )}

            {/* Apply Modal */}
            {showApplyModal && (
                <ApplicationModal
                    projectId={project._id || project.id}
                    projectTitle={project.title}
                    onClose={handleCloseApplyModal}
                />
            )}
        </div>
    );
};

export default ProjectDetails;
