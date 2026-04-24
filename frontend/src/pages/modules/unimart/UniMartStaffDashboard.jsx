import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { useUnimartAPI } from '../../../services/unimartService';
import { getDashboardMeta, getStaffDashboardPath, getStaffDepartment } from '../../../utils/staffDashboard';

const STAFF_ROLES = ['staff', 'admin', 'management'];

const UniMartStaffDashboard = ({ dashboardType = 'canteen' }) => {
    const { user } = useSelector((state) => state.auth);
    const api = useUnimartAPI();
    const dashboardMeta = getDashboardMeta(dashboardType);
    const enforcedCategory = dashboardMeta.category;

    const [inventory, setInventory] = useState([]);
    const [summary, setSummary] = useState({
        totalItems: 0,
        availableItems: 0,
        unavailableItems: 0,
        lowStockItems: 0
    });
    const [complaints, setComplaints] = useState([]);
    const [reviews, setReviews] = useState([]);

    const [inventoryFilters, setInventoryFilters] = useState({ category: enforcedCategory, availability: 'all' });
    const [complaintFilters, setComplaintFilters] = useState({ status: 'pending', priority: 'all', category: enforcedCategory });
    const [reviewFilters, setReviewFilters] = useState({ category: enforcedCategory, rating: 'all', reply: 'all' });

    const [itemForm, setItemForm] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
        category: enforcedCategory,
        image: '',
        isAvailable: true
    });
    const [stockDrafts, setStockDrafts] = useState({});

    const [selectedComplaintId, setSelectedComplaintId] = useState(null);
    const [noteText, setNoteText] = useState('');
    const [resolutionText, setResolutionText] = useState('');
    const [reviewReplyDrafts, setReviewReplyDrafts] = useState({});

    const [loadingInventory, setLoadingInventory] = useState(true);
    const [loadingComplaints, setLoadingComplaints] = useState(true);
    const [loadingReviews, setLoadingReviews] = useState(true);
    const [processingAction, setProcessingAction] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const selectedComplaint = useMemo(
        () => complaints.find((complaint) => complaint._id === selectedComplaintId) || null,
        [complaints, selectedComplaintId]
    );

    const isStaff = STAFF_ROLES.includes(user?.role);
    const canManageThisDashboard = user?.role !== 'staff' || getStaffDepartment(user) === dashboardType;

    const clearStatus = () => {
        setError('');
        setSuccess('');
    };

    useEffect(() => {
        setInventoryFilters((prev) => ({ ...prev, category: enforcedCategory }));
        setComplaintFilters((prev) => ({ ...prev, category: enforcedCategory }));
        setReviewFilters((prev) => ({ ...prev, category: enforcedCategory }));
        setItemForm((prev) => ({ ...prev, category: enforcedCategory }));
    }, [enforcedCategory]);

    const loadInventory = async () => {
        try {
            setLoadingInventory(true);
            const data = await api.getStaffInventory(inventoryFilters);
            setInventory(data.items || []);
            setSummary(data.summary || {
                totalItems: 0,
                availableItems: 0,
                unavailableItems: 0,
                lowStockItems: 0
            });

            setStockDrafts((prev) => {
                const next = { ...prev };
                (data.items || []).forEach((item) => {
                    if (next[item._id] === undefined) {
                        next[item._id] = String(item.stock ?? 0);
                    }
                });
                return next;
            });
        } catch (err) {
            setError(err.message || 'Failed to load inventory');
        } finally {
            setLoadingInventory(false);
        }
    };

    const loadComplaints = async () => {
        try {
            setLoadingComplaints(true);
            const data = await api.getStaffComplaints(complaintFilters);
            const allComplaints = data.complaints || [];
            setComplaints(allComplaints);

            if (allComplaints.length > 0 && !allComplaints.some((complaint) => complaint._id === selectedComplaintId)) {
                setSelectedComplaintId(allComplaints[0]._id);
            }
            if (allComplaints.length === 0) {
                setSelectedComplaintId(null);
            }
        } catch (err) {
            setError(err.message || 'Failed to load complaints');
        } finally {
            setLoadingComplaints(false);
        }
    };

    const loadReviews = async () => {
        try {
            setLoadingReviews(true);
            const data = await api.getStaffReviews(reviewFilters);
            const reviewList = data.reviews || [];
            setReviews(reviewList);

            setReviewReplyDrafts((prev) => {
                const next = { ...prev };
                reviewList.forEach((review) => {
                    if (next[review._id] === undefined) {
                        next[review._id] = review.staffReply?.message || '';
                    }
                });
                return next;
            });
        } catch (err) {
            setError(err.message || 'Failed to load reviews');
        } finally {
            setLoadingReviews(false);
        }
    };

    useEffect(() => {
        if (isStaff) {
            loadInventory();
        }
    }, [inventoryFilters, isStaff]);

    useEffect(() => {
        if (isStaff) {
            loadComplaints();
        }
    }, [complaintFilters, isStaff]);

    useEffect(() => {
        if (isStaff) {
            loadReviews();
        }
    }, [reviewFilters, isStaff]);

    if (!isStaff) {
        return <Navigate to="/" replace />;
    }

    if (!canManageThisDashboard) {
        return <Navigate to={getStaffDashboardPath(user)} replace />;
    }

    const handleAddItem = async (e) => {
        e.preventDefault();
        clearStatus();

        try {
            setProcessingAction(true);

            const payload = {
                ...itemForm,
                name: itemForm.name.trim(),
                description: itemForm.description.trim(),
                price: Number(itemForm.price),
                stock: Number(itemForm.stock),
                category: enforcedCategory,
                image: itemForm.image.trim()
            };

            if (!payload.name || !payload.category || Number.isNaN(payload.price) || Number.isNaN(payload.stock)) {
                throw new Error('Please provide valid name, category, price, and stock values');
            }

            if (payload.price < 0 || payload.stock < 0) {
                throw new Error('Price and stock must be non-negative numbers');
            }

            await api.createStaffInventoryItem(payload);
            setItemForm({
                name: '',
                description: '',
                price: '',
                stock: '',
                category: enforcedCategory,
                image: '',
                isAvailable: true
            });
            setSuccess('Item added successfully');
            await loadInventory();
        } catch (err) {
            setError(err.message || 'Failed to add item');
        } finally {
            setProcessingAction(false);
        }
    };

    const handleAvailabilityToggle = async (item) => {
        clearStatus();

        try {
            setProcessingAction(true);
            await api.updateStaffInventoryAvailability(item._id, !item.isAvailable);
            setSuccess(`Availability updated for ${item.name}`);
            await loadInventory();
        } catch (err) {
            setError(err.message || 'Failed to update availability');
        } finally {
            setProcessingAction(false);
        }
    };

    const handleStockUpdate = async (itemId) => {
        clearStatus();

        try {
            const nextStock = Number(stockDrafts[itemId]);
            if (!Number.isInteger(nextStock) || nextStock < 0) {
                throw new Error('Stock must be a non-negative integer');
            }

            setProcessingAction(true);
            await api.updateStaffInventoryStock(itemId, nextStock);
            setSuccess('Stock updated successfully');
            await loadInventory();
        } catch (err) {
            setError(err.message || 'Failed to update stock');
        } finally {
            setProcessingAction(false);
        }
    };

    const handleDeleteItem = async (item) => {
        clearStatus();

        const confirmed = window.confirm(`Delete ${item.name}? This action cannot be undone.`);
        if (!confirmed) return;

        try {
            setProcessingAction(true);
            await api.deleteStaffInventoryItem(item._id);
            setSuccess(`${item.name} removed successfully`);
            await loadInventory();
        } catch (err) {
            setError(err.message || 'Failed to delete item');
        } finally {
            setProcessingAction(false);
        }
    };

    const handleComplaintStatus = async (status, priority) => {
        if (!selectedComplaint) return;
        clearStatus();

        try {
            setProcessingAction(true);
            await api.updateComplaintStatus(
                selectedComplaint._id,
                status || selectedComplaint.status,
                priority || selectedComplaint.priority
            );
            setSuccess('Complaint updated successfully');
            await loadComplaints();
        } catch (err) {
            setError(err.message || 'Failed to update complaint');
        } finally {
            setProcessingAction(false);
        }
    };

    const handleAddNote = async () => {
        if (!selectedComplaint || !noteText.trim()) return;
        clearStatus();

        try {
            setProcessingAction(true);
            await api.addComplaintNote(selectedComplaint._id, noteText.trim());
            setNoteText('');
            setSuccess('Internal note added successfully');
            await loadComplaints();
        } catch (err) {
            setError(err.message || 'Failed to add note');
        } finally {
            setProcessingAction(false);
        }
    };

    const handleResolve = async () => {
        if (!selectedComplaint || !resolutionText.trim()) return;
        clearStatus();

        try {
            setProcessingAction(true);
            await api.resolveComplaint(selectedComplaint._id, resolutionText.trim());
            setResolutionText('');
            setSuccess('Complaint resolved successfully');
            await loadComplaints();
        } catch (err) {
            setError(err.message || 'Failed to resolve complaint');
        } finally {
            setProcessingAction(false);
        }
    };

    const handleReviewReply = async (reviewId) => {
        clearStatus();
        const message = (reviewReplyDrafts[reviewId] || '').trim();

        if (!message) {
            setError('Please enter a reply before saving');
            return;
        }

        try {
            setProcessingAction(true);
            await api.replyToReview(reviewId, message);
            setSuccess('Review reply saved successfully');
            await loadReviews();
        } catch (err) {
            setError(err.message || 'Failed to save review reply');
        } finally {
            setProcessingAction(false);
        }
    };

    const statCards = [
        { label: 'Total Items', value: summary.totalItems, tone: 'text-primary' },
        { label: 'Available', value: summary.availableItems, tone: 'text-green-600' },
        { label: 'Unavailable', value: summary.unavailableItems, tone: 'text-orange-600' },
        { label: 'Low Stock (<=5)', value: summary.lowStockItems, tone: 'text-red-600' }
    ];

    return (
        <div className="min-h-screen bg-background text-text">
            <div className="p-6 md:p-12 lg:p-24 border-b border-border">
                <div className="max-w-7xl mx-auto">
                    <Link to={dashboardMeta.routePath} className="inline-flex items-center gap-2 text-primary hover:underline mb-6 font-bold">
                        ← {dashboardMeta.sectionLabel} Dashboard Home
                    </Link>

                    <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
                        <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-3">{dashboardMeta.title}</h1>
                        <p className="text-text-secondary">
                            {dashboardMeta.subtitle}
                        </p>
                    </motion.div>
                </div>
            </div>

            <div className="p-6 md:p-12 lg:p-24 space-y-10">
                <div className="max-w-7xl mx-auto space-y-10">
                {(error || success) && (
                    <div className={`rounded-lg border px-4 py-3 ${error ? 'border-red-300 bg-red-500/10 text-red-700' : 'border-green-300 bg-green-500/10 text-green-700'}`}>
                        {error || success}
                    </div>
                )}

                <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    {statCards.map((card) => (
                        <div key={card.label} className="border border-border bg-soft-surface rounded-xl p-5">
                            <p className="text-text-secondary text-xs uppercase tracking-widest mb-2">{card.label}</p>
                            <p className={`text-3xl font-bold ${card.tone}`}>{card.value}</p>
                        </div>
                    ))}
                </section>

                <section className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                    <div className="xl:col-span-7 space-y-6">
                        <div className="border border-border bg-soft-surface rounded-xl p-6">
                            <h2 className="text-2xl font-bold text-text mb-4">Add {dashboardMeta.sectionLabel} Item</h2>
                            <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <input
                                    type="text"
                                    placeholder="Item name"
                                    value={itemForm.name}
                                    onChange={(e) => setItemForm((prev) => ({ ...prev, name: e.target.value }))}
                                    className="bg-background border border-border rounded px-3 py-2 text-text"
                                    required
                                />
                                <div className="bg-background border border-border rounded px-3 py-2 text-text flex items-center text-sm">
                                    Category: {dashboardMeta.sectionLabel}
                                </div>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="Price"
                                    value={itemForm.price}
                                    onChange={(e) => setItemForm((prev) => ({ ...prev, price: e.target.value }))}
                                    className="bg-background border border-border rounded px-3 py-2 text-text"
                                    required
                                />
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="Stock"
                                    value={itemForm.stock}
                                    onChange={(e) => setItemForm((prev) => ({ ...prev, stock: e.target.value }))}
                                    className="bg-background border border-border rounded px-3 py-2 text-text"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Image URL (optional)"
                                    value={itemForm.image}
                                    onChange={(e) => setItemForm((prev) => ({ ...prev, image: e.target.value }))}
                                    className="bg-background border border-border rounded px-3 py-2 text-text md:col-span-2"
                                />
                                <textarea
                                    rows="3"
                                    placeholder="Description"
                                    value={itemForm.description}
                                    onChange={(e) => setItemForm((prev) => ({ ...prev, description: e.target.value }))}
                                    className="bg-background border border-border rounded px-3 py-2 text-text md:col-span-2"
                                />
                                <label className="md:col-span-2 flex items-center gap-2 text-sm text-text-secondary">
                                    <input
                                        type="checkbox"
                                        checked={itemForm.isAvailable}
                                        onChange={(e) => setItemForm((prev) => ({ ...prev, isAvailable: e.target.checked }))}
                                    />
                                    Mark item as available now
                                </label>
                                <button
                                    type="submit"
                                    disabled={processingAction}
                                    className="md:col-span-2 bg-primary text-background py-3 rounded font-bold hover:opacity-90 transition disabled:opacity-60"
                                >
                                    {processingAction ? 'Processing...' : 'Add Item'}
                                </button>
                            </form>
                        </div>

                        <div className="border border-border bg-soft-surface rounded-xl p-6">
                            <div className="flex flex-wrap gap-3 justify-between items-center mb-4">
                                <h2 className="text-2xl font-bold text-text">{dashboardMeta.sectionLabel} Inventory Management</h2>
                                <div className="flex gap-2">
                                    <select
                                        value={inventoryFilters.availability}
                                        onChange={(e) => setInventoryFilters((prev) => ({ ...prev, availability: e.target.value }))}
                                        className="bg-background border border-border rounded px-3 py-2 text-sm text-text"
                                    >
                                        <option value="all">All Availability</option>
                                        <option value="available">Available</option>
                                        <option value="unavailable">Unavailable</option>
                                    </select>
                                </div>
                            </div>

                            {loadingInventory ? (
                                <p className="text-text-muted">Loading inventory...</p>
                            ) : inventory.length === 0 ? (
                                <p className="text-text-muted">No items found for selected filters.</p>
                            ) : (
                                <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
                                    {inventory.map((item) => (
                                        <div key={item._id} className="border border-border rounded-lg p-4 bg-background">
                                            <div className="flex flex-wrap justify-between gap-3">
                                                <div>
                                                    <h3 className="font-bold text-text">{item.name}</h3>
                                                    <p className="text-xs text-text-secondary uppercase tracking-widest">{item.category}</p>
                                                    <p className="text-sm text-text-secondary mt-1">Rs. {Number(item.price).toFixed(2)}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className={`px-2 py-1 rounded text-xs font-bold ${item.isAvailable ? 'bg-green-500/10 text-green-700' : 'bg-orange-500/10 text-orange-700'}`}>
                                                        {item.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}
                                                    </span>
                                                    <button
                                                        onClick={() => handleAvailabilityToggle(item)}
                                                        disabled={processingAction}
                                                        className="px-3 py-1 border border-border rounded text-xs font-semibold hover:bg-hover transition"
                                                    >
                                                        Toggle
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                                <label className="text-xs uppercase tracking-widest text-text-secondary">Stock</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="1"
                                                    value={stockDrafts[item._id] ?? String(item.stock ?? 0)}
                                                    onChange={(e) => setStockDrafts((prev) => ({ ...prev, [item._id]: e.target.value }))}
                                                    className="w-24 bg-soft-surface border border-border rounded px-2 py-1 text-sm text-text"
                                                />
                                                <button
                                                    onClick={() => handleStockUpdate(item._id)}
                                                    disabled={processingAction}
                                                    className="px-3 py-1 bg-primary text-background rounded text-xs font-semibold hover:opacity-90 transition"
                                                >
                                                    Save Stock
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteItem(item)}
                                                    disabled={processingAction}
                                                    className="px-3 py-1 border border-red-300 text-red-600 rounded text-xs font-semibold hover:bg-red-500/10 transition"
                                                >
                                                    Remove Item
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="xl:col-span-5 border border-border bg-soft-surface rounded-xl p-6">
                        <div className="flex flex-wrap gap-2 justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold text-text">Complaints Desk</h2>
                            <div className="flex gap-2">
                                <select
                                    value={complaintFilters.status}
                                    onChange={(e) => setComplaintFilters((prev) => ({ ...prev, status: e.target.value }))}
                                    className="bg-background border border-border rounded px-3 py-2 text-sm text-text"
                                >
                                    <option value="all">All Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="under_investigation">Under Investigation</option>
                                    <option value="resolved">Resolved</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                                <select
                                    value={complaintFilters.priority}
                                    onChange={(e) => setComplaintFilters((prev) => ({ ...prev, priority: e.target.value }))}
                                    className="bg-background border border-border rounded px-3 py-2 text-sm text-text"
                                >
                                    <option value="all">All Priority</option>
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>
                        </div>

                        {loadingComplaints ? (
                            <p className="text-text-muted">Loading complaints...</p>
                        ) : complaints.length === 0 ? (
                            <p className="text-text-muted">No complaints found for selected filters.</p>
                        ) : (
                            <div className="grid grid-cols-1 2xl:grid-cols-2 gap-4">
                                <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
                                    {complaints.map((complaint) => (
                                        <button
                                            key={complaint._id}
                                            onClick={() => setSelectedComplaintId(complaint._id)}
                                            className={`w-full text-left border rounded-lg p-3 transition ${selectedComplaintId === complaint._id ? 'border-primary bg-primary/10' : 'border-border bg-background hover:bg-hover'}`}
                                        >
                                            <p className="font-semibold text-text text-sm">{complaint.title}</p>
                                            <p className="text-xs text-text-secondary mt-1">{complaint.userId?.firstName} {complaint.userId?.lastName}</p>
                                            <p className="text-xs text-text-muted mt-1">{complaint.status.replace('_', ' ')} · {complaint.priority}</p>
                                        </button>
                                    ))}
                                </div>

                                <div>
                                    {!selectedComplaint ? (
                                        <p className="text-text-muted">Select a complaint to view details.</p>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="bg-background border border-border rounded-lg p-4">
                                                <h3 className="font-bold text-text text-lg mb-1">{selectedComplaint.title}</h3>
                                                <p className="text-xs text-text-secondary mb-2">{selectedComplaint.category} · {selectedComplaint.complaintType.replace('_', ' ')}</p>
                                                <p className="text-sm text-text">{selectedComplaint.description}</p>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                                <select
                                                    value={selectedComplaint.status}
                                                    onChange={(e) => handleComplaintStatus(e.target.value, null)}
                                                    className="bg-background border border-border rounded px-3 py-2 text-sm text-text"
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="under_investigation">Under Investigation</option>
                                                    <option value="resolved">Resolved</option>
                                                    <option value="rejected">Rejected</option>
                                                </select>
                                                <select
                                                    value={selectedComplaint.priority}
                                                    onChange={(e) => handleComplaintStatus(null, e.target.value)}
                                                    className="bg-background border border-border rounded px-3 py-2 text-sm text-text"
                                                >
                                                    <option value="low">Low</option>
                                                    <option value="medium">Medium</option>
                                                    <option value="high">High</option>
                                                    <option value="critical">Critical</option>
                                                </select>
                                            </div>

                                            <div className="bg-background border border-border rounded-lg p-4 space-y-3">
                                                <p className="text-xs uppercase tracking-widest text-text-secondary">Internal Notes</p>
                                                <div className="max-h-28 overflow-y-auto space-y-2">
                                                    {(selectedComplaint.internalNotes || []).length === 0 ? (
                                                        <p className="text-xs text-text-muted">No internal notes yet.</p>
                                                    ) : (
                                                        selectedComplaint.internalNotes.map((note, idx) => (
                                                            <div key={idx} className="border border-border rounded p-2 text-xs">
                                                                <p className="font-semibold text-text">{note.staffId?.firstName || 'Staff'} {note.staffId?.lastName || ''}</p>
                                                                <p className="text-text-secondary mt-1">{note.note}</p>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        placeholder="Add internal note"
                                                        value={noteText}
                                                        onChange={(e) => setNoteText(e.target.value)}
                                                        className="flex-1 bg-soft-surface border border-border rounded px-3 py-2 text-sm text-text"
                                                    />
                                                    <button
                                                        onClick={handleAddNote}
                                                        disabled={processingAction || !noteText.trim()}
                                                        className="px-3 py-2 bg-primary text-background rounded text-sm font-semibold hover:opacity-90 transition disabled:opacity-50"
                                                    >
                                                        Add
                                                    </button>
                                                </div>
                                            </div>

                                            {selectedComplaint.status !== 'resolved' && (
                                                <div className="bg-background border border-border rounded-lg p-4 space-y-2">
                                                    <p className="text-xs uppercase tracking-widest text-text-secondary">Reply / Resolution</p>
                                                    <textarea
                                                        rows="3"
                                                        maxLength="500"
                                                        value={resolutionText}
                                                        onChange={(e) => setResolutionText(e.target.value)}
                                                        placeholder="Write resolution message for this complaint"
                                                        className="w-full bg-soft-surface border border-border rounded px-3 py-2 text-sm text-text"
                                                    />
                                                    <button
                                                        onClick={handleResolve}
                                                        disabled={processingAction || !resolutionText.trim()}
                                                        className="w-full py-2 bg-green-600 text-white rounded text-sm font-semibold hover:bg-green-700 transition disabled:opacity-50"
                                                    >
                                                        Mark Resolved
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                <section className="border border-border bg-soft-surface rounded-xl p-6 space-y-5">
                    <div className="flex flex-wrap gap-3 justify-between items-center">
                        <h2 className="text-2xl font-bold text-text">{dashboardMeta.sectionLabel} Item Reviews</h2>
                        <div className="flex gap-2">
                            <select
                                value={reviewFilters.rating}
                                onChange={(e) => setReviewFilters((prev) => ({ ...prev, rating: e.target.value }))}
                                className="bg-background border border-border rounded px-3 py-2 text-sm text-text"
                            >
                                <option value="all">All Ratings</option>
                                <option value="5">5 Stars</option>
                                <option value="4">4 Stars</option>
                                <option value="3">3 Stars</option>
                                <option value="2">2 Stars</option>
                                <option value="1">1 Star</option>
                            </select>
                            <select
                                value={reviewFilters.reply}
                                onChange={(e) => setReviewFilters((prev) => ({ ...prev, reply: e.target.value }))}
                                className="bg-background border border-border rounded px-3 py-2 text-sm text-text"
                            >
                                <option value="all">All Replies</option>
                                <option value="replied">Replied</option>
                                <option value="not_replied">Not Replied</option>
                            </select>
                        </div>
                    </div>

                    {loadingReviews ? (
                        <p className="text-text-muted">Loading reviews...</p>
                    ) : reviews.length === 0 ? (
                        <p className="text-text-muted">No reviews found for selected filters.</p>
                    ) : (
                        <div className="space-y-4 max-h-[680px] overflow-y-auto pr-1">
                            {reviews.map((review) => {
                                const hasReply = !!review.staffReply?.message;
                                const reviewerName = review.userId?.firstName
                                    ? `${review.userId.firstName} ${review.userId?.lastName || ''}`.trim()
                                    : review.userId?.username || 'Student';

                                return (
                                    <div key={review._id} className="border border-border rounded-xl p-4 bg-background space-y-3">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <p className="font-semibold text-text">{review.itemId?.name || 'Item'}</p>
                                                <p className="text-xs uppercase tracking-widest text-text-secondary mt-1">
                                                    {review.category}
                                                </p>
                                            </div>
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${hasReply ? 'bg-green-500/10 text-green-700' : 'bg-orange-500/10 text-orange-700'}`}>
                                                {hasReply ? 'REPLIED' : 'PENDING REPLY'}
                                            </span>
                                        </div>

                                        <div className="text-sm text-text-secondary">
                                            <p className="font-medium">{reviewerName}</p>
                                            <p className="mt-1 text-amber-600">{'★'.repeat(Math.max(0, Math.min(5, review.rating || 0)))}{'☆'.repeat(Math.max(0, 5 - (review.rating || 0)))}</p>
                                            <p className="mt-2 text-text">{review.reviewText || 'No written comment provided.'}</p>
                                        </div>

                                        {hasReply && (
                                            <div className="border border-border rounded p-3 bg-soft-surface">
                                                <p className="text-xs uppercase tracking-widest text-text-secondary">Current Staff Reply</p>
                                                <p className="text-sm text-text mt-1">{review.staffReply.message}</p>
                                                <p className="text-xs text-text-muted mt-2">
                                                    By {review.staffReply.repliedByName || 'Staff'}
                                                </p>
                                            </div>
                                        )}

                                        <div className="space-y-2">
                                            <label className="text-xs uppercase tracking-widest text-text-secondary">Reply to Review</label>
                                            <textarea
                                                rows="3"
                                                maxLength="500"
                                                value={reviewReplyDrafts[review._id] ?? ''}
                                                onChange={(e) => setReviewReplyDrafts((prev) => ({ ...prev, [review._id]: e.target.value }))}
                                                placeholder="Write a helpful response to the student"
                                                className="w-full bg-soft-surface border border-border rounded px-3 py-2 text-sm text-text"
                                            />
                                            <button
                                                onClick={() => handleReviewReply(review._id)}
                                                disabled={processingAction || !(reviewReplyDrafts[review._id] || '').trim()}
                                                className="px-4 py-2 bg-primary text-background rounded text-sm font-semibold hover:opacity-90 transition disabled:opacity-50"
                                            >
                                                {hasReply ? 'Update Reply' : 'Send Reply'}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
                </div>
            </div>
        </div>
    );
};

export default UniMartStaffDashboard;
