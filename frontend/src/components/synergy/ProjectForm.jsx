import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { availableSkills } from './mockData';

const API_BASE_URL = 'http://localhost:5001/api/synergy';

const ProjectForm = ({ onSuccess, onProjectCreated }) => {
    const { user } = useSelector((state) => state.auth);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        requiredSkills: '',
        deadline: '',
        teamSize: ''
    });

    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [apiError, setApiError] = useState(null);

    // Validate a single field
    const validateField = (name, value) => {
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
            case 'requiredSkills':
                if (!value.trim()) return 'Required skills are required';
                const skills = value.split(',').map(s => s.trim()).filter(s => s);
                for (let skill of skills) {
                    if (!/^[a-zA-Z\s]+$/.test(skill)) return 'Skills can only contain letters';
                }
                if (skills.length === 0) return 'Please enter at least one skill';
                return '';
            case 'deadline':
                if (!value) return 'Deadline is required';
                const selectedDate = new Date(value);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (selectedDate < today) return 'Deadline must be a future date';
                return '';
            case 'teamSize':
                if (!value) return 'Team size is required';
                if (!/^\d+$/.test(value)) return 'Team size must be a number';
                const size = parseInt(value);
                if (isNaN(size) || size < 1) return 'Team size must be at least 1';
                if (size > 20) return 'Team size cannot exceed 20';
                return '';
            default:
                return '';
        }
    };

    // Validate all fields
    const validateForm = () => {
        const newErrors = {};
        Object.keys(formData).forEach(key => {
            const error = validateField(key, formData[key]);
            if (error) newErrors[key] = error;
        });
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle input change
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
            case 'requiredSkills':
                // Only letters, commas, and spaces
                filteredValue = value.replace(/[^a-zA-Z,\s]/g, '');
                break;
            case 'teamSize':
                // Only numbers
                filteredValue = value.replace(/\D/g, '');
                break;
            default:
                break;
        }

        setFormData(prev => ({ ...prev, [name]: filteredValue }));

        // Clear error when user starts typing (if field was touched)
        if (touched[name]) {
            const error = validateField(name, filteredValue);
            setErrors(prev => ({ ...prev, [name]: error }));
        }
    };

    // Handle blur (field loses focus)
    const handleBlur = (e) => {
        const { name, value } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
        const error = validateField(name, value);
        setErrors(prev => ({ ...prev, [name]: error }));
    };

    // Handle form submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError(null);

        // Check if user is logged in
        if (!user) {
            setApiError('You must be logged in to create a project');
            return;
        }

        // Mark all fields as touched
        const allTouched = {};
        Object.keys(formData).forEach(key => allTouched[key] = true);
        setTouched(allTouched);

        if (validateForm()) {
            setSubmitting(true);
            try {
                const response = await fetch(`${API_BASE_URL}/projects`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        title: formData.title.trim(),
                        description: formData.description.trim(),
                        requiredSkills: formData.requiredSkills.split(',').map(s => s.trim()).filter(s => s),
                        deadline: formData.deadline,
                        teamSize: parseInt(formData.teamSize)
                    })
                });

                const data = await response.json();

                if (data.success) {
                    // Pass new project to parent (for refreshing the list)
                    if (onProjectCreated) {
                        onProjectCreated(data.data);
                    }

                    // Show success and close form
                    alert('Project created successfully!');
                    onSuccess();
                } else {
                    setApiError(data.message || 'Failed to create project');
                }
            } catch (err) {
                setApiError('Failed to connect to server. Please try again.');
                console.error('Error creating project:', err);
            } finally {
                setSubmitting(false);
            }
        }
    };

    // Get today's date for min date attribute
    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="bg-surface border border-border p-6 rounded-xl mb-8 animate-fade-in shadow-lg">
            <h2 className="text-2xl font-black text-accent mb-6">Create New Project</h2>

            {apiError && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4">
                    <p className="text-red-500 text-sm">! {apiError}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Project Title */}
                <div>
                    <label className="block text-sm font-bold opacity-80 mb-2">
                        Project Title <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                            errors.title && touched.title
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                : 'border-border focus:border-primary focus:ring-primary'
                        }`}
                        placeholder="e.g. NextGen E-Commerce App"
                    />
                    {errors.title && touched.title && (
                        <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                            <span>!</span> {errors.title}
                        </p>
                    )}
                </div>

                {/* Description */}
                <div>
                    <label className="block text-sm font-bold opacity-80 mb-2">
                        Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all min-h-[120px] ${
                            errors.description && touched.description
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                : 'border-border focus:border-primary focus:ring-primary'
                        }`}
                        placeholder="Describe your project, goals, and what you're looking for in team members..."
                    />
                    {errors.description && touched.description && (
                        <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                            <span>!</span> {errors.description}
                        </p>
                    )}
                    <p className="text-xs opacity-50 mt-1">{formData.description.length}/500 characters</p>
                </div>

                {/* Required Skills */}
                <div>
                    <label className="block text-sm font-bold opacity-80 mb-2">
                        Required Skills <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="requiredSkills"
                        value={formData.requiredSkills}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                            errors.requiredSkills && touched.requiredSkills
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                : 'border-border focus:border-primary focus:ring-primary'
                        }`}
                        placeholder="e.g. React, Node.js, MongoDB, UI/UX"
                    />
                    {errors.requiredSkills && touched.requiredSkills && (
                        <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                            <span>!</span> {errors.requiredSkills}
                        </p>
                    )}
                    <p className="text-xs opacity-50 mt-1">Separate skills with commas</p>

                    {/* Skill suggestions */}
                    <div className="flex flex-wrap gap-2 mt-3">
                        <span className="text-xs opacity-60">Suggestions:</span>
                        {availableSkills.slice(0, 6).map(skill => (
                            <button
                                type="button"
                                key={skill}
                                onClick={() => {
                                    const currentSkills = formData.requiredSkills.split(',').map(s => s.trim()).filter(s => s);
                                    if (!currentSkills.includes(skill)) {
                                        const newValue = currentSkills.length > 0
                                            ? `${formData.requiredSkills}, ${skill}`
                                            : skill;
                                        setFormData(prev => ({ ...prev, requiredSkills: newValue }));
                                    }
                                }}
                                className="px-2 py-1 rounded text-xs bg-background border border-border hover:border-primary hover:text-primary transition-all"
                            >
                                + {skill}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Deadline */}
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
                            className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                errors.deadline && touched.deadline
                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                    : 'border-border focus:border-primary focus:ring-primary'
                            }`}
                        />
                        {errors.deadline && touched.deadline && (
                            <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                <span>!</span> {errors.deadline}
                            </p>
                        )}
                    </div>

                    {/* Team Size */}
                    <div>
                        <label className="block text-sm font-bold opacity-80 mb-2">
                            Team Size <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            name="teamSize"
                            min="1"
                            max="20"
                            value={formData.teamSize}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`w-full bg-background border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all ${
                                errors.teamSize && touched.teamSize
                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                    : 'border-border focus:border-primary focus:ring-primary'
                            }`}
                            placeholder="e.g. 4"
                        />
                        {errors.teamSize && touched.teamSize && (
                            <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                <span>!</span> {errors.teamSize}
                            </p>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-6 flex justify-end gap-4 border-t border-border mt-8">
                    <button
                        type="button"
                        onClick={onSuccess}
                        disabled={submitting}
                        className="px-5 py-2 hover:bg-background border border-border rounded-lg font-bold transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="px-8 py-2 bg-primary hover:opacity-90 text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-50"
                    >
                        {submitting ? 'Creating...' : 'Create Project'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProjectForm;
