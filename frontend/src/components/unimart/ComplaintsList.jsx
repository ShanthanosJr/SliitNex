import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { setAllComplaints, updateComplaint } from '../../redux/slices/uniMartSlice';

const ComplaintsList = ({ api }) => {
    const dispatch = useDispatch();
    const allComplaints = useSelector((state) => state.uniMart.allComplaints);
    
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [filters, setFilters] = useState({
        status: 'pending',
        priority: 'all',
        category: 'all'
    });
    const [loading, setLoading] = useState(false);
    const [noteText, setNoteText] = useState('');
    const [resolutionText, setResolutionText] = useState('');
    const [replyText, setReplyText] = useState('');

    useEffect(() => {
        setReplyText(selectedComplaint?.staffReply?.message || '');
        setResolutionText(selectedComplaint?.resolution || '');
    }, [selectedComplaint?._id, selectedComplaint?.staffReply?.message, selectedComplaint?.resolution]);

    useEffect(() => {
        fetchComplaints();
    }, [filters]);

    const fetchComplaints = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams();
            
            if (filters.status && filters.status !== 'all') queryParams.append('status', filters.status);
            if (filters.priority && filters.priority !== 'all') queryParams.append('priority', filters.priority);
            if (filters.category && filters.category !== 'all') queryParams.append('category', filters.category);

            const url = `/api/unimart/complaints/staff/all?${queryParams.toString()}`;
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            const data = await response.json();
            if (data.success) {
                dispatch(setAllComplaints(data.complaints));
            }
        } catch (error) {
            console.error('Error fetching complaints:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddNote = async () => {
        if (!selectedComplaint || !noteText.trim()) return;

        try {
            const response = await fetch(
                `/api/unimart/complaints/staff/${selectedComplaint._id}/note`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({ note: noteText })
                }
            );

            const data = await response.json();
            if (data.success) {
                setSelectedComplaint(data.complaint);
                dispatch(updateComplaint(data.complaint));
                setNoteText('');
            }
        } catch (error) {
            console.error('Error adding note:', error);
        }
    };

    const handleUpdateStatus = async (newStatus, newPriority) => {
        if (!selectedComplaint) return;

        try {
            const response = await fetch(
                `/api/unimart/complaints/staff/${selectedComplaint._id}/status`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({
                        status: newStatus || selectedComplaint.status,
                        priority: newPriority || selectedComplaint.priority
                    })
                }
            );

            const data = await response.json();
            if (data.success) {
                setSelectedComplaint(data.complaint);
                dispatch(updateComplaint(data.complaint));
            }
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const handleResolve = async () => {
        if (!selectedComplaint || !resolutionText.trim()) return;

        try {
            const response = await fetch(
                `/api/unimart/complaints/staff/${selectedComplaint._id}/resolve`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({ 
                        resolution: resolutionText,
                        status: 'resolved'
                    })
                }
            );

            const data = await response.json();
            if (data.success) {
                setSelectedComplaint(data.complaint);
                dispatch(updateComplaint(data.complaint));
                setResolutionText('');
            }
        } catch (error) {
            console.error('Error resolving complaint:', error);
        }
    };

    const handleReply = async () => {
        if (!selectedComplaint || !replyText.trim()) return;

        try {
            const response = await fetch(
                `/api/unimart/complaints/staff/${selectedComplaint._id}/reply`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({ message: replyText.trim() })
                }
            );

            const data = await response.json();
            if (data.success) {
                setSelectedComplaint(data.complaint);
                dispatch(updateComplaint(data.complaint));
            }
        } catch (error) {
            console.error('Error saving complaint reply:', error);
        }
    };

    const filteredComplaints = allComplaints.filter(complaint => {
        let match = true;
        if (filters.status && filters.status !== 'all' && complaint.status !== filters.status) match = false;
        if (filters.priority && filters.priority !== 'all' && complaint.priority !== filters.priority) match = false;
        if (filters.category && filters.category !== 'all' && complaint.category !== filters.category) match = false;
        return match;
    });

    const priorityColor = {
        low: 'bg-blue-500/10 text-blue-600 border-blue-500',
        medium: 'bg-yellow-500/10 text-yellow-600 border-yellow-500',
        high: 'bg-orange-500/10 text-orange-600 border-orange-500',
        critical: 'bg-red-500/10 text-red-600 border-red-500'
    };

    const statusColor = {
        pending: 'bg-gray-500/10 text-gray-600',
        under_investigation: 'bg-blue-500/10 text-blue-600',
        resolved: 'bg-green-500/10 text-green-600',
        rejected: 'bg-red-500/10 text-red-600'
    };

    return (
        <div className="space-y-6">
            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-text-secondary text-xs mb-2">Status</label>
                    <select
                        value={filters.status}
                        onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                        className="w-full bg-background border border-border rounded px-3 py-2 text-text text-sm"
                    >
                        <option value="all">All</option>
                        <option value="pending">Pending</option>
                        <option value="under_investigation">Under Investigation</option>
                        <option value="resolved">Resolved</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>

                <div>
                    <label className="block text-text-secondary text-xs mb-2">Priority</label>
                    <select
                        value={filters.priority}
                        onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
                        className="w-full bg-background border border-border rounded px-3 py-2 text-text text-sm"
                    >
                        <option value="all">All</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                    </select>
                </div>

                <div>
                    <label className="block text-text-secondary text-xs mb-2">Category</label>
                    <select
                        value={filters.category}
                        onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full bg-background border border-border rounded px-3 py-2 text-text text-sm"
                    >
                        <option value="all">All</option>
                        <option value="food">Food</option>
                        <option value="stationery">Stationery</option>
                        <option value="general">General</option>
                    </select>
                </div>
            </div>

            {/* Complaints Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* List */}
                <div className="lg:col-span-1 border border-border rounded-lg bg-soft-surface max-h-96 overflow-y-auto">
                    {loading ? (
                        <div className="p-4 text-center text-text-muted">Loading...</div>
                    ) : filteredComplaints.length === 0 ? (
                        <div className="p-4 text-center text-text-muted">No complaints</div>
                    ) : (
                        <div className="space-y-2 p-2">
                            {filteredComplaints.map((complaint) => (
                                <motion.button
                                    key={complaint._id}
                                    onClick={() => setSelectedComplaint(complaint)}
                                    whileHover={{ scale: 1.02 }}
                                    className={`w-full text-left p-3 rounded border transition ${
                                        selectedComplaint?._id === complaint._id
                                            ? 'bg-primary/10 border-primary'
                                            : 'border-border hover:bg-background'
                                    }`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="font-semibold text-text text-sm">{complaint.title}</p>
                                        <span className={`px-2 py-1 rounded text-xs font-bold border ${priorityColor[complaint.priority]}`}>
                                            {complaint.priority}
                                        </span>
                                    </div>
                                    <p className="text-text-secondary text-xs">ID: {complaint._id.substring(0, 8)}</p>
                                    <p className="text-text-secondary text-xs mt-1">Product: {complaint.itemId?.name || 'Not linked'}</p>
                                </motion.button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Details */}
                <div className="lg:col-span-2">
                    <AnimatePresence>
                        {selectedComplaint ? (
                            <motion.div
                                key={selectedComplaint._id}
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 10 }}
                                className="border border-border rounded-lg bg-soft-surface p-6 space-y-4"
                            >
                                {/* Header */}
                                <div>
                                    <h2 className="font-bold text-2xl text-text mb-2">{selectedComplaint.title}</h2>
                                    <div className="flex gap-2 mb-3">
                                        <span className={`px-3 py-1 rounded text-xs font-bold border ${priorityColor[selectedComplaint.priority]}`}>
                                            {selectedComplaint.priority.toUpperCase()}
                                        </span>
                                        <span className={`px-3 py-1 rounded text-xs font-bold border ${statusColor[selectedComplaint.status]}`}>
                                            {selectedComplaint.status.replace('_', ' ').toUpperCase()}
                                        </span>
                                        <span className="px-3 py-1 rounded text-xs font-bold bg-primary/10 text-primary border border-primary">
                                            {selectedComplaint.category.toUpperCase()}
                                        </span>
                                    </div>
                                </div>

                                {/* Complaint Info */}
                                <div className="bg-background rounded p-4 space-y-2 text-sm">
                                    <p><span className="text-text-secondary">User:</span> {selectedComplaint.userId?.firstName} {selectedComplaint.userId?.lastName}</p>
                                    <p><span className="text-text-secondary">SLIIT ID:</span> {selectedComplaint.userId?.sliitId}</p>
                                    <p><span className="text-text-secondary">Type:</span> {selectedComplaint.complaintType.replace('_', ' ')}</p>
                                    <p><span className="text-text-secondary">Product:</span> {selectedComplaint.itemId?.name || 'Not linked'}</p>
                                    <p><span className="text-text-secondary">Filed:</span> {new Date(selectedComplaint.createdAt).toLocaleString()}</p>
                                </div>

                                {/* Description */}
                                <div className="bg-background rounded p-4">
                                    <p className="text-text-secondary text-xs mb-2">COMPLAINT DESCRIPTION</p>
                                    <p className="text-text text-sm leading-relaxed">{selectedComplaint.description}</p>
                                </div>

                                {/* Status & Priority Update */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-text-secondary text-xs mb-2">Update Status</label>
                                        <select
                                            value={selectedComplaint.status}
                                            onChange={(e) => handleUpdateStatus(e.target.value, null)}
                                            className="w-full bg-background border border-border rounded px-3 py-2 text-text text-sm"
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="under_investigation">Under Investigation</option>
                                            <option value="resolved">Resolved</option>
                                            <option value="rejected">Rejected</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-text-secondary text-xs mb-2">Priority</label>
                                        <select
                                            value={selectedComplaint.priority}
                                            onChange={(e) => handleUpdateStatus(null, e.target.value)}
                                            className="w-full bg-background border border-border rounded px-3 py-2 text-text text-sm"
                                        >
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="high">High</option>
                                            <option value="critical">Critical</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Internal Notes */}
                                <div className="bg-background rounded p-4 space-y-3">
                                    <p className="text-text-secondary text-xs font-bold">INTERNAL NOTES</p>
                                    
                                    {selectedComplaint.internalNotes?.length > 0 && (
                                        <div className="space-y-2 max-h-32 overflow-y-auto">
                                            {selectedComplaint.internalNotes.map((note, idx) => (
                                                <div key={idx} className="bg-soft-surface rounded p-2 border border-border text-xs">
                                                    <p className="font-semibold text-text">{note.staffId?.firstName} {note.staffId?.lastName}</p>
                                                    <p className="text-text-secondary">{new Date(note.createdAt).toLocaleString()}</p>
                                                    <p className="text-text mt-1">{note.note}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={noteText}
                                            onChange={(e) => setNoteText(e.target.value)}
                                            placeholder="Add internal note..."
                                            className="flex-1 bg-soft-surface border border-border rounded px-3 py-2 text-text text-sm"
                                        />
                                        <button
                                            onClick={handleAddNote}
                                            className="px-3 py-2 bg-primary text-background rounded font-semibold text-sm hover:opacity-90 transition"
                                        >
                                            Add
                                        </button>
                                    </div>
                                </div>

                                {/* Resolution */}
                                <div className="bg-background rounded p-4 space-y-3">
                                    <label className="block text-text-secondary text-xs font-bold">REPLY TO STUDENT</label>
                                    {selectedComplaint.staffReply?.message && (
                                        <div className="bg-soft-surface rounded border border-border p-3">
                                            <p className="text-xs text-text-secondary">Current reply</p>
                                            <p className="text-sm text-text mt-1">{selectedComplaint.staffReply.message}</p>
                                        </div>
                                    )}
                                    <textarea
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        placeholder="Write a reply visible to the student"
                                        rows="3"
                                        maxLength="500"
                                        className="w-full bg-soft-surface border border-border rounded px-3 py-2 text-text text-sm resize-none"
                                    />
                                    <button
                                        onClick={handleReply}
                                        className="w-full py-2 px-3 bg-primary text-background rounded font-semibold text-sm hover:opacity-90 transition"
                                    >
                                        {selectedComplaint.staffReply?.message ? 'Update Reply' : 'Send Reply'}
                                    </button>
                                </div>

                                {selectedComplaint.status !== 'resolved' && (
                                    <div className="bg-background rounded p-4 space-y-3">
                                        <label className="block text-text-secondary text-xs font-bold">MARK AS RESOLVED</label>
                                        <textarea
                                            value={resolutionText}
                                            onChange={(e) => setResolutionText(e.target.value)}
                                            placeholder="Describe the resolution..."
                                            rows="3"
                                            maxLength="500"
                                            className="w-full bg-soft-surface border border-border rounded px-3 py-2 text-text text-sm resize-none"
                                        />
                                        <button
                                            onClick={handleResolve}
                                            className="w-full py-2 px-3 bg-green-500 text-white rounded font-semibold text-sm hover:bg-green-600 transition"
                                        >
                                            Resolve Complaint
                                        </button>
                                    </div>
                                )}

                                {/* Resolution Info */}
                                {selectedComplaint.resolution && (
                                    <div className="bg-green-500/10 border border-green-500 rounded p-4">
                                        <p className="text-green-600 text-xs font-bold mb-2">✓ RESOLVED</p>
                                        <p className="text-text text-sm mb-2">{selectedComplaint.resolution}</p>
                                        <p className="text-text-secondary text-xs">
                                            Resolved by: {selectedComplaint.resolvedBy?.firstName} on {new Date(selectedComplaint.resolvedAt).toLocaleString()}
                                        </p>
                                    </div>
                                )}
                            </motion.div>
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-text-muted">Select a complaint to view details</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default ComplaintsList;
