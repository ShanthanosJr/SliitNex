import React, { useState } from 'react';
import { motion } from 'framer-motion';

const ComplaintForm = ({
    bookingId,
    category = 'general',
    itemOptions = [],
    onSubmit,
    loading = false,
    submitted = false
}) => {
    const [formData, setFormData] = useState({
        itemId: itemOptions[0]?.id || '',
        complaintType: 'quality_issue',
        title: '',
        description: ''
    });
    const [showForm, setShowForm] = useState(false);

    const complaintTypes = [
        { value: 'quality_issue', label: 'Quality Issue' },
        { value: 'damaged_item', label: 'Damaged Item' },
        { value: 'wrong_item', label: 'Wrong Item Received' },
        { value: 'missing_item', label: 'Missing Item' },
        { value: 'expired_product', label: 'Expired Product' },
        { value: 'service_issue', label: 'Service Issue' },
        { value: 'other', label: 'Other' }
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const selectedItemId = formData.itemId || itemOptions[0]?.id || '';
        
        if (!formData.title.trim() || !formData.description.trim()) {
            alert('Please fill in all fields');
            return;
        }

        if (itemOptions.length > 0 && !selectedItemId) {
            alert('Please select the product related to this complaint');
            return;
        }

        await onSubmit({
            ...formData,
            itemId: selectedItemId,
            category,
            bookingId
        });

        setFormData({
            itemId: itemOptions[0]?.id || '',
            complaintType: 'quality_issue',
            title: '',
            description: ''
        });
        setShowForm(false);
    };

    // If complaint already submitted, show success message
    if (submitted) {
        return (
            <div className="w-full py-2 px-3 bg-green-400/10 border border-green-400 text-green-600 rounded font-semibold text-sm text-center">
                ✓ Complaint submitted
            </div>
        );
    }

    return (
        <div className="relative">
            {!showForm ? (
                <button
                    onClick={() => setShowForm(true)}
                    className="w-full py-2 px-3 bg-red-500/10 text-red-600 rounded font-semibold text-sm hover:bg-red-500/20 transition border border-red-500"
                >
                    ⚠️ File a Complaint
                </button>
            ) : (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="border border-border bg-soft-surface rounded-lg p-4 mt-3"
                >
                    <h3 className="font-bold text-text mb-4">File a Complaint</h3>
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {itemOptions.length > 0 && (
                            <div>
                                <label className="block text-text-secondary text-xs mb-2">Product</label>
                                <select
                                    name="itemId"
                                    value={formData.itemId}
                                    onChange={handleChange}
                                    className="w-full bg-background border border-border rounded px-3 py-2 text-text text-sm"
                                >
                                    {itemOptions.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Complaint Type */}
                        <div>
                            <label className="block text-text-secondary text-xs mb-2">Complaint Type</label>
                            <select
                                name="complaintType"
                                value={formData.complaintType}
                                onChange={handleChange}
                                className="w-full bg-background border border-border rounded px-3 py-2 text-text text-sm"
                            >
                                {complaintTypes.map(type => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Title */}
                        <div>
                            <label className="block text-text-secondary text-xs mb-2">Title</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Brief description of the issue"
                                className="w-full bg-background border border-border rounded px-3 py-2 text-text text-sm"
                                maxLength="100"
                            />
                            <p className="text-text-muted text-xs mt-1">{formData.title.length}/100</p>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-text-secondary text-xs mb-2">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Detailed description of the complaint..."
                                rows="4"
                                className="w-full bg-background border border-border rounded px-3 py-2 text-text text-sm resize-none"
                                maxLength="1000"
                            />
                            <p className="text-text-muted text-xs mt-1">{formData.description.length}/1000</p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="flex-1 py-2 px-3 bg-background border border-border text-text rounded font-semibold text-sm hover:bg-hover transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 py-2 px-3 bg-red-500 text-white rounded font-semibold text-sm hover:bg-red-600 disabled:opacity-50 transition"
                            >
                                {loading ? 'Submitting...' : 'Submit Complaint'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}
        </div>
    );
};

export default ComplaintForm;
