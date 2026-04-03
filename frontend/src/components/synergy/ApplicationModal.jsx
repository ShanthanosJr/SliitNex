import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

const API_BASE_URL = 'http://localhost:5001/api/synergy';

const ApplicationModal = ({ projectId, projectTitle, onClose, onSubmitted }) => {
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState(null);
    const { user } = useSelector((state) => state.auth);

    // Close modal on Escape key
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [onClose]);

    // Prevent body scroll when modal is open
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    const handleSubmit = async () => {
        setSubmitting(true);
        setError(null);

        try {
            const response = await fetch(`${API_BASE_URL}/projects/${projectId}/apply`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-test-user-id': user?._id || '',
                    'x-test-user-name': user?.name || user?.firstName || '',
                    'x-test-user-email': user?.email || ''
                },
                body: JSON.stringify({ message })
            });

            const data = await response.json();

            if (data.success) {
                setSubmitted(true);
                if (onSubmitted) {
                    onSubmitted();
                }
            } else {
                setError(data.message || 'Failed to submit application');
            }
        } catch (err) {
            setError('Failed to connect to server');
            console.error('Error submitting application:', err);
        } finally {
            setSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4"
                onClick={(e) => {
                    if (e.target === e.currentTarget) onClose();
                }}
            >
                <div className="bg-surface border border-border rounded-xl p-6 max-w-md w-full shadow-2xl animate-scale-in">
                    {/* Success Icon */}
                    <div className="flex justify-center mb-4">
                        <div className="w-16 h-16 bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center">
                            <span className="text-3xl">✓</span>
                        </div>
                    </div>

                    {/* Title */}
                    <h2 className="text-xl font-bold text-center mb-2">
                        Application Sent!
                    </h2>

                    {/* Message */}
                    <p className="text-center opacity-80 mb-6">
                        Your application to join <span className="font-semibold text-primary">"{projectTitle}"</span> has been submitted successfully. The project owner will review your application soon.
                    </p>

                    {/* Info Box */}
                    <div className="bg-background border border-border rounded-lg p-4 mb-6">
                        <div className="flex items-start gap-3">
                            <span className="text-lg">💡</span>
                            <div className="text-sm opacity-70">
                                <p className="font-medium mb-1">What's next?</p>
                                <ul className="list-disc list-inside space-y-1 opacity-80">
                                    <li>Wait for the project owner to review</li>
                                    <li>You'll receive a notification</li>
                                    <li>Check your messages regularly</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="w-full bg-primary hover:opacity-90 text-white py-3 rounded-lg font-bold transition-all shadow-sm hover:shadow-md"
                    >
                        Got it!
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="bg-surface border border-border rounded-xl p-6 max-w-md w-full shadow-2xl animate-scale-in">
                {/* Header */}
                <h2 className="text-xl font-bold mb-2">
                    Apply to Join Project
                </h2>
                <p className="opacity-70 mb-4 text-sm">
                    <span className="font-semibold text-primary">"{projectTitle}"</span>
                </p>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4">
                        <p className="text-red-500 text-sm">! {error}</p>
                    </div>
                )}

                {/* Message Input */}
                <div className="mb-4">
                    <label className="block text-sm font-bold opacity-80 mb-2">
                        Message to Project Owner (Optional)
                    </label>
                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Introduce yourself and explain why you'd like to join this project..."
                        rows={4}
                        className="w-full bg-background border border-border rounded-lg p-3 focus:outline-none focus:border-primary transition-all"
                    />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        disabled={submitting}
                        className="flex-1 py-2.5 border border-border rounded-lg font-bold hover:bg-background transition-all disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="flex-1 bg-primary hover:opacity-90 text-white py-2.5 rounded-lg font-bold transition-all shadow-sm hover:shadow-md disabled:opacity-50"
                    >
                        {submitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ApplicationModal;
