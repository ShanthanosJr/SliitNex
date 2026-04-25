import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
    ArrowLeft,
    BadgeAlert,
    Box,
    ClipboardList,
    Eye,
    FileText,
    MessageSquare,
    PackagePlus,
    Pencil,
    RefreshCcw,
    Search,
    Star,
    Trash2
} from 'lucide-react';
import { useUnimartAPI } from '../../../services/unimartService';
import { getDashboardMeta, getStaffDashboardPath, getStaffDepartment } from '../../../utils/staffDashboard';

const STAFF_ROLES = ['staff', 'admin', 'management'];
const TABS = ['overview', 'inventory', 'complaints', 'reviews'];

const DEFAULT_SUMMARY = {
    totalItems: 0,
    availableItems: 0,
    unavailableItems: 0,
    lowStockItems: 0
};

const createItemForm = (category) => ({
    name: '',
    description: '',
    price: '',
    stock: '',
    category,
    image: '',
    isAvailable: true
});

const priorityWeight = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1
};

const currencyFormatter = new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    maximumFractionDigits: 2
});

const formatPrice = (value) => currencyFormatter.format(Number(value) || 0);

const formatDate = (value) => {
    if (!value) return 'No timestamp';
    return new Intl.DateTimeFormat('en-LK', {
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(new Date(value));
};

const toTitleCase = (value = '') =>
    value
        .split('_')
        .filter(Boolean)
        .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
        .join(' ');

const getComplaintTone = (priority) => {
    if (priority === 'critical') return 'border-red-400/40 bg-red-500/10 text-red-800';
    if (priority === 'high') return 'border-amber-400/40 bg-amber-500/10 text-amber-800';
    if (priority === 'medium') return 'border-sky-400/40 bg-sky-500/10 text-sky-800';
    return 'border-emerald-400/40 bg-emerald-500/10 text-emerald-800';
};

const getAvailabilityTone = (isAvailable) =>
    isAvailable
        ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-800'
        : 'border-slate-300 bg-slate-500/10 text-slate-700';

const getReplyTone = (hasReply) =>
    hasReply
        ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-800'
        : 'border-amber-400/40 bg-amber-500/10 text-amber-800';

const getStockTone = (stock) => {
    if (stock <= 0) return 'text-red-700';
    if (stock <= 5) return 'text-amber-700';
    return 'text-emerald-700';
};

const getPrintStatusTone = (status) => {
    if (status === 'pending') return 'border-amber-400/40 bg-amber-500/10 text-amber-800';
    if (status === 'ready') return 'border-emerald-400/40 bg-emerald-500/10 text-emerald-800';
    if (status === 'cancelled') return 'border-red-400/40 bg-red-500/10 text-red-800';
    return 'border-sky-400/40 bg-sky-500/10 text-sky-800';
};

const getPrintStatusLabel = (status) => {
    if (status === 'pending') return 'Pending';
    if (status === 'ready') return 'Accepted';
    if (status === 'cancelled') return 'Cancelled';
    if (status === 'completed') return 'Completed';
    return toTitleCase(status);
};

const SectionCard = ({ id, eyebrow, title, description, action, children }) => (
    <section
        id={id}
        className="rounded-[2rem] border border-border/80 bg-background/90 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-sm"
    >
        <div className="flex flex-col gap-4 border-b border-border/70 px-5 py-5 md:flex-row md:items-start md:justify-between md:px-7">
            <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">{eyebrow}</p>
                <h2 className="mt-2 text-2xl font-bold text-text">{title}</h2>
                {description ? <p className="mt-2 max-w-2xl text-sm text-text-secondary">{description}</p> : null}
            </div>
            {action ? <div className="shrink-0">{action}</div> : null}
        </div>
        <div className="px-5 py-5 md:px-7 md:py-6">{children}</div>
    </section>
);

const StatCard = ({ icon, label, value, note, accent = 'from-primary/18 to-primary/5' }) => {
    const IconComponent = icon;

    return (
        <div className={`h-full rounded-[1.6rem] border border-border/70 bg-gradient-to-br ${accent} p-5 shadow-sm`}>
            <div className="flex h-full items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-text-secondary">{label}</p>
                    <p className="mt-3 text-3xl font-bold text-text">{value}</p>
                    <p className="mt-2 text-sm text-text-secondary">{note}</p>
                </div>
                <div className="shrink-0 rounded-2xl border border-border/70 bg-background/80 p-3 text-primary shadow-sm">
                    <IconComponent size={18} />
                </div>
            </div>
        </div>
    );
};

const FilterSelect = ({ value, onChange, options, className = '' }) => (
    <select
        value={value}
        onChange={onChange}
        className={`rounded-2xl border border-border bg-soft-surface px-4 py-2.5 text-sm text-text outline-none transition focus:border-primary ${className}`}
    >
        {options.map((option) => (
            <option key={option.value} value={option.value}>
                {option.label}
            </option>
        ))}
    </select>
);

const SearchField = ({ value, onChange, placeholder }) => (
    <label className="flex items-center gap-2 rounded-2xl border border-border bg-soft-surface px-4 py-2.5">
        <Search size={16} className="text-text-secondary" />
        <input
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full bg-transparent text-sm text-text outline-none placeholder:text-text-muted"
        />
    </label>
);

const StatusBanner = ({ tone, message }) => {
    if (!message) return null;

    const classes = tone === 'error'
        ? 'border-red-300 bg-red-500/10 text-red-800'
        : 'border-emerald-300 bg-emerald-500/10 text-emerald-800';

    return (
        <div className={`rounded-2xl border px-4 py-3 text-sm font-medium ${classes}`}>
            {message}
        </div>
    );
};

const EmptyState = ({ title, description }) => (
    <div className="rounded-[1.6rem] border border-dashed border-border bg-soft-surface/60 px-6 py-12 text-center">
        <p className="text-lg font-semibold text-text">{title}</p>
        <p className="mx-auto mt-2 max-w-xl text-sm text-text-secondary">{description}</p>
    </div>
);

const RatingStars = ({ rating = 0 }) => (
    <div className="flex items-center gap-1 text-amber-500">
        {Array.from({ length: 5 }).map((_, index) => (
            <Star key={index} size={15} fill={index < rating ? 'currentColor' : 'none'} />
        ))}
    </div>
);

const UniMartStaffDashboard = ({ dashboardType = 'canteen' }) => {
    const { user } = useSelector((state) => state.auth);
    const api = useUnimartAPI();
    const dashboardMeta = getDashboardMeta(dashboardType);
    const enforcedCategory = dashboardMeta.category;
    const sectionHomePath = enforcedCategory === 'food' ? '/unimart/food' : '/unimart/stationery';
    const showPrintQueue = dashboardType === 'stationery';
    const tabs = showPrintQueue ? [...TABS, 'prints'] : TABS;

    const [activeTab, setActiveTab] = useState('overview');
    const [inventory, setInventory] = useState([]);
    const [summary, setSummary] = useState(DEFAULT_SUMMARY);
    const [complaints, setComplaints] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [printRequests, setPrintRequests] = useState([]);

    const [inventoryFilters, setInventoryFilters] = useState({ category: enforcedCategory, availability: 'all' });
    const [complaintFilters, setComplaintFilters] = useState({ status: 'all', priority: 'all', category: enforcedCategory });
    const [reviewFilters, setReviewFilters] = useState({ category: enforcedCategory, rating: 'all', reply: 'all' });
    const printFilters = { status: 'pending' };

    const [inventorySearch, setInventorySearch] = useState('');
    const [complaintSearch, setComplaintSearch] = useState('');
    const [reviewSearch, setReviewSearch] = useState('');
    const [inventorySort, setInventorySort] = useState('low-stock');
    const [complaintSort, setComplaintSort] = useState('priority');
    const [reviewSort, setReviewSort] = useState('recent');

    const [itemForm, setItemForm] = useState(createItemForm(enforcedCategory));
    const [editingItemId, setEditingItemId] = useState(null);
    const [editForm, setEditForm] = useState(createItemForm(enforcedCategory));
    const [stockDrafts, setStockDrafts] = useState({});
    const [complaintNoteDrafts, setComplaintNoteDrafts] = useState({});
    const [complaintResolutionDrafts, setComplaintResolutionDrafts] = useState({});
    const [complaintReplyDrafts, setComplaintReplyDrafts] = useState({});
    const [reviewReplyDrafts, setReviewReplyDrafts] = useState({});

    const [loadingInventory, setLoadingInventory] = useState(true);
    const [loadingComplaints, setLoadingComplaints] = useState(true);
    const [loadingReviews, setLoadingReviews] = useState(true);
    const [loadingPrintRequests, setLoadingPrintRequests] = useState(true);
    const [activeAction, setActiveAction] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const isStaff = STAFF_ROLES.includes(user?.role);
    const canManageThisDashboard = user?.role !== 'staff' || getStaffDepartment(user) === dashboardType;

    const clearStatus = () => {
        setError('');
        setSuccess('');
    };

    useEffect(() => {
        if (!error && !success) return undefined;

        const timer = setTimeout(() => {
            setError('');
            setSuccess('');
        }, 4000);

        return () => clearTimeout(timer);
    }, [error, success]);

    useEffect(() => {
        setInventoryFilters((prev) => ({ ...prev, category: enforcedCategory }));
        setComplaintFilters((prev) => ({ ...prev, category: enforcedCategory }));
        setReviewFilters((prev) => ({ ...prev, category: enforcedCategory }));
        setItemForm(createItemForm(enforcedCategory));
        setEditForm(createItemForm(enforcedCategory));
        setEditingItemId(null);
    }, [enforcedCategory]);

    const loadInventory = useCallback(async () => {
        try {
            setLoadingInventory(true);
            const data = await api.getStaffInventory(inventoryFilters);
            const items = data.items || [];

            setInventory(items);
            setSummary(data.summary || DEFAULT_SUMMARY);
            setStockDrafts((prev) => {
                const next = { ...prev };
                items.forEach((item) => {
                    next[item._id] = String(item.stock ?? 0);
                });
                return next;
            });
        } catch (err) {
            setError(err.message || 'Failed to load inventory');
        } finally {
            setLoadingInventory(false);
        }
    }, [api, inventoryFilters]);

    const loadComplaints = useCallback(async () => {
        try {
            setLoadingComplaints(true);
            const data = await api.getStaffComplaints(complaintFilters);
            const complaintList = data.complaints || [];

            setComplaints(complaintList);
            setComplaintReplyDrafts((prev) => {
                const next = { ...prev };
                complaintList.forEach((complaint) => {
                    next[complaint._id] = next[complaint._id] ?? complaint.staffReply?.message ?? '';
                });
                return next;
            });
            setComplaintResolutionDrafts((prev) => {
                const next = { ...prev };
                complaintList.forEach((complaint) => {
                    next[complaint._id] = next[complaint._id] ?? complaint.resolution ?? '';
                });
                return next;
            });
            setComplaintNoteDrafts((prev) => {
                const next = { ...prev };
                complaintList.forEach((complaint) => {
                    next[complaint._id] = next[complaint._id] ?? '';
                });
                return next;
            });
        } catch (err) {
            setError(err.message || 'Failed to load complaints');
        } finally {
            setLoadingComplaints(false);
        }
    }, [api, complaintFilters]);

    const loadReviews = useCallback(async () => {
        try {
            setLoadingReviews(true);
            const data = await api.getStaffReviews(reviewFilters);
            const reviewList = data.reviews || [];

            setReviews(reviewList);
            setReviewReplyDrafts((prev) => {
                const next = { ...prev };
                reviewList.forEach((review) => {
                    next[review._id] = next[review._id] ?? review.staffReply?.message ?? '';
                });
                return next;
            });
        } catch (err) {
            setError(err.message || 'Failed to load reviews');
        } finally {
            setLoadingReviews(false);
        }
    }, [api, reviewFilters]);

    const loadPrintRequests = useCallback(async () => {
        try {
            setLoadingPrintRequests(true);
            const data = await api.getStaffPrintRequests(printFilters.status);
            setPrintRequests(data.printRequests || []);
        } catch (err) {
            setError(err.message || 'Failed to load print requests');
        } finally {
            setLoadingPrintRequests(false);
        }
    }, [api, printFilters.status]);

    useEffect(() => {
        if (isStaff) {
            loadInventory();
        }
    }, [isStaff, loadInventory]);

    useEffect(() => {
        if (isStaff) {
            loadComplaints();
        }
    }, [isStaff, loadComplaints]);

    useEffect(() => {
        if (isStaff) {
            loadReviews();
        }
    }, [isStaff, loadReviews]);

    useEffect(() => {
        if (isStaff && showPrintQueue) {
            loadPrintRequests();
        }
    }, [isStaff, showPrintQueue, loadPrintRequests]);

    const filteredInventory = useMemo(() => {
        const searchTerm = inventorySearch.trim().toLowerCase();
        const filtered = inventory.filter((item) => {
            if (!searchTerm) return true;
            return [
                item.name,
                item.description,
                item.category
            ]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(searchTerm));
        });

        return [...filtered].sort((left, right) => {
            if (inventorySort === 'low-stock') return (left.stock ?? 0) - (right.stock ?? 0);
            if (inventorySort === 'price-high') return (right.price ?? 0) - (left.price ?? 0);
            if (inventorySort === 'price-low') return (left.price ?? 0) - (right.price ?? 0);
            if (inventorySort === 'name') return (left.name || '').localeCompare(right.name || '');
            return new Date(right.createdAt || 0) - new Date(left.createdAt || 0);
        });
    }, [inventory, inventorySearch, inventorySort]);

    const filteredComplaints = useMemo(() => {
        const searchTerm = complaintSearch.trim().toLowerCase();
        const filtered = complaints.filter((complaint) => {
            if (!searchTerm) return true;

            const reporterName = complaint.userId?.firstName
                ? `${complaint.userId.firstName} ${complaint.userId?.lastName || ''}`.trim()
                : complaint.userId?.username || '';

            return [
                complaint.title,
                complaint.description,
                complaint.itemId?.name,
                reporterName,
                complaint.userId?.sliitId,
                complaint.complaintType,
                complaint.status,
                complaint.priority
            ]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(searchTerm));
        });

        return [...filtered].sort((left, right) => {
            if (complaintSort === 'oldest') return new Date(left.createdAt || 0) - new Date(right.createdAt || 0);
            if (complaintSort === 'recent') return new Date(right.createdAt || 0) - new Date(left.createdAt || 0);

            const priorityDelta = (priorityWeight[right.priority] || 0) - (priorityWeight[left.priority] || 0);
            if (priorityDelta !== 0) return priorityDelta;

            return new Date(right.updatedAt || right.createdAt || 0) - new Date(left.updatedAt || left.createdAt || 0);
        });
    }, [complaints, complaintSearch, complaintSort]);

    const filteredReviews = useMemo(() => {
        const searchTerm = reviewSearch.trim().toLowerCase();
        const filtered = reviews.filter((review) => {
            if (!searchTerm) return true;

            const reviewerName = review.userId?.firstName
                ? `${review.userId.firstName} ${review.userId?.lastName || ''}`.trim()
                : review.userId?.username || '';

            return [
                review.itemId?.name,
                reviewerName,
                review.reviewText,
                review.category,
                review.staffReply?.message
            ]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(searchTerm));
        });

        return [...filtered].sort((left, right) => {
            if (reviewSort === 'rating-high') return (right.rating ?? 0) - (left.rating ?? 0);
            if (reviewSort === 'rating-low') return (left.rating ?? 0) - (right.rating ?? 0);
            return new Date(right.createdAt || 0) - new Date(left.createdAt || 0);
        });
    }, [reviews, reviewSearch, reviewSort]);

    const lowStockItems = useMemo(
        () => [...inventory].filter((item) => (item.stock ?? 0) <= 5).sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0)).slice(0, 4),
        [inventory]
    );

    const openComplaintsCount = useMemo(
        () => complaints.filter((complaint) => !['resolved', 'rejected'].includes(complaint.status)).length,
        [complaints]
    );

    const pendingPrintRequestsCount = useMemo(
        () => printRequests.filter((request) => request.status === 'pending').length,
        [printRequests]
    );

    const unresolvedComplaintReplies = useMemo(
        () => complaints.filter((complaint) => !complaint.staffReply?.message).length,
        [complaints]
    );

    const pendingReviewReplies = useMemo(
        () => reviews.filter((review) => !review.staffReply?.message).length,
        [reviews]
    );

    const averageReviewRating = useMemo(() => {
        if (!reviews.length) return 0;
        const total = reviews.reduce((sum, review) => sum + (review.rating || 0), 0);
        return (total / reviews.length).toFixed(1);
    }, [reviews]);

    if (!isStaff) {
        return <Navigate to="/" replace />;
    }

    if (!canManageThisDashboard) {
        return <Navigate to={getStaffDashboardPath(user)} replace />;
    }

    const refreshAll = async () => {
        clearStatus();
        setActiveAction('refresh-all');

        try {
            await Promise.all([
                loadInventory(),
                loadComplaints(),
                loadReviews(),
                showPrintQueue ? loadPrintRequests() : Promise.resolve()
            ]);
            setSuccess('Dashboard data refreshed');
        } catch (err) {
            setError(err.message || 'Failed to refresh dashboard');
        } finally {
            setActiveAction('');
        }
    };

    const handleAddItem = async (event) => {
        event.preventDefault();
        clearStatus();

        try {
            const payload = {
                ...itemForm,
                name: itemForm.name.trim(),
                description: itemForm.description.trim(),
                image: itemForm.image.trim(),
                price: Number(itemForm.price),
                stock: Number(itemForm.stock),
                category: enforcedCategory
            };

            if (!payload.name || Number.isNaN(payload.price) || Number.isNaN(payload.stock)) {
                throw new Error('Please provide a valid name, price, and stock amount');
            }

            if (payload.price < 0 || payload.stock < 0) {
                throw new Error('Price and stock must be non-negative numbers');
            }

            setActiveAction('add-item');
            await api.createStaffInventoryItem(payload);
            setItemForm(createItemForm(enforcedCategory));
            await loadInventory();
            setSuccess(`${dashboardMeta.sectionLabel} item added successfully`);
        } catch (err) {
            setError(err.message || 'Failed to add item');
        } finally {
            setActiveAction('');
        }
    };

    const handleStartEdit = (item) => {
        clearStatus();
        setEditingItemId(item._id);
        setEditForm({
            name: item.name || '',
            description: item.description || '',
            price: String(item.price ?? ''),
            stock: String(item.stock ?? ''),
            category: item.category || enforcedCategory,
            image: item.image || '',
            isAvailable: item.isAvailable !== false
        });
    };

    const handleSaveEdit = async (event) => {
        event.preventDefault();
        clearStatus();

        try {
            const payload = {
                ...editForm,
                name: editForm.name.trim(),
                description: editForm.description.trim(),
                image: editForm.image.trim(),
                price: Number(editForm.price),
                stock: Number(editForm.stock),
                category: enforcedCategory
            };

            if (!payload.name || Number.isNaN(payload.price) || Number.isNaN(payload.stock)) {
                throw new Error('Please provide a valid name, price, and stock amount');
            }

            if (payload.price < 0 || payload.stock < 0) {
                throw new Error('Price and stock must be non-negative numbers');
            }

            setActiveAction(`edit-${editingItemId}`);
            await api.updateStaffInventoryItem(editingItemId, payload);
            setEditingItemId(null);
            setEditForm(createItemForm(enforcedCategory));
            await loadInventory();
            setSuccess('Item details updated successfully');
        } catch (err) {
            setError(err.message || 'Failed to update item');
        } finally {
            setActiveAction('');
        }
    };

    const handleAvailabilityToggle = async (item) => {
        clearStatus();

        try {
            setActiveAction(`availability-${item._id}`);
            await api.updateStaffInventoryAvailability(item._id, !item.isAvailable);
            await loadInventory();
            setSuccess(`Availability updated for ${item.name}`);
        } catch (err) {
            setError(err.message || 'Failed to update availability');
        } finally {
            setActiveAction('');
        }
    };

    const handleStockUpdate = async (itemId) => {
        clearStatus();

        try {
            const nextStock = Number(stockDrafts[itemId]);
            if (!Number.isInteger(nextStock) || nextStock < 0) {
                throw new Error('Stock must be a non-negative integer');
            }

            setActiveAction(`stock-${itemId}`);
            await api.updateStaffInventoryStock(itemId, nextStock);
            await loadInventory();
            setSuccess('Stock updated successfully');
        } catch (err) {
            setError(err.message || 'Failed to update stock');
        } finally {
            setActiveAction('');
        }
    };

    const handleDeleteItem = async (item) => {
        clearStatus();

        const confirmed = window.confirm(`Delete ${item.name}? This cannot be undone.`);
        if (!confirmed) return;

        try {
            setActiveAction(`delete-${item._id}`);
            await api.deleteStaffInventoryItem(item._id);
            if (editingItemId === item._id) {
                setEditingItemId(null);
                setEditForm(createItemForm(enforcedCategory));
            }
            await loadInventory();
            setSuccess(`${item.name} was removed from inventory`);
        } catch (err) {
            setError(err.message || 'Failed to delete item');
        } finally {
            setActiveAction('');
        }
    };

    const handleComplaintStatus = async (complaintId, status, priority) => {
        const complaint = complaints.find((entry) => entry._id === complaintId);
        if (!complaint) return;

        clearStatus();

        try {
            setActiveAction(`complaint-status-${complaintId}`);
            await api.updateComplaintStatus(
                complaintId,
                status || complaint.status,
                priority || complaint.priority
            );
            await loadComplaints();
            setSuccess('Complaint status updated');
        } catch (err) {
            setError(err.message || 'Failed to update complaint');
        } finally {
            setActiveAction('');
        }
    };

    const handleAddNote = async (complaintId) => {
        const draft = (complaintNoteDrafts[complaintId] || '').trim();
        if (!draft) return;

        clearStatus();

        try {
            setActiveAction(`complaint-note-${complaintId}`);
            await api.addComplaintNote(complaintId, draft);
            setComplaintNoteDrafts((prev) => ({ ...prev, [complaintId]: '' }));
            await loadComplaints();
            setSuccess('Internal note added');
        } catch (err) {
            setError(err.message || 'Failed to add note');
        } finally {
            setActiveAction('');
        }
    };

    const handleComplaintReply = async (complaintId) => {
        const message = (complaintReplyDrafts[complaintId] || '').trim();
        if (!message) return;

        clearStatus();

        try {
            setActiveAction(`complaint-reply-${complaintId}`);
            await api.replyToComplaint(complaintId, message);
            await loadComplaints();
            setSuccess('Complaint reply saved');
        } catch (err) {
            setError(err.message || 'Failed to save complaint reply');
        } finally {
            setActiveAction('');
        }
    };

    const handleResolve = async (complaintId) => {
        const resolution = (complaintResolutionDrafts[complaintId] || '').trim();
        if (!resolution) return;

        clearStatus();

        try {
            setActiveAction(`complaint-resolve-${complaintId}`);
            await api.resolveComplaint(complaintId, resolution);
            await loadComplaints();
            setSuccess('Complaint resolved successfully');
        } catch (err) {
            setError(err.message || 'Failed to resolve complaint');
        } finally {
            setActiveAction('');
        }
    };

    const handleReviewReply = async (reviewId) => {
        const message = (reviewReplyDrafts[reviewId] || '').trim();
        if (!message) return;

        clearStatus();

        try {
            setActiveAction(`review-reply-${reviewId}`);
            await api.replyToReview(reviewId, message);
            await loadReviews();
            setSuccess('Review reply saved');
        } catch (err) {
            setError(err.message || 'Failed to save review reply');
        } finally {
            setActiveAction('');
        }
    };

    const handlePrintRequestStatus = async (printId, status) => {
        clearStatus();

        try {
            setActiveAction(`print-${printId}`);
            await api.updateStaffPrintRequestStatus(printId, status);
            await loadPrintRequests();
            setSuccess(`Print request ${status === 'ready' ? 'accepted' : 'cancelled'} successfully`);
        } catch (err) {
            setError(err.message || 'Failed to update print request');
        } finally {
            setActiveAction('');
        }
    };

    const overviewCards = [
        {
            icon: Box,
            label: 'Visible Items',
            value: summary.totalItems,
            note: `${summary.availableItems} active and ${summary.unavailableItems} paused`,
            accent: 'from-primary/20 via-primary/10 to-transparent'
        },
        {
            icon: BadgeAlert,
            label: 'Low Stock Risk',
            value: summary.lowStockItems,
            note: summary.lowStockItems ? 'Items need a restock check soon' : 'Stock levels look healthy',
            accent: 'from-amber-500/20 via-amber-500/10 to-transparent'
        },
        {
            icon: ClipboardList,
            label: 'Open Complaints',
            value: openComplaintsCount,
            note: `${unresolvedComplaintReplies} still need a staff response`,
            accent: 'from-red-500/18 via-red-500/10 to-transparent'
        },
        {
            icon: MessageSquare,
            label: 'Review Queue',
            value: pendingReviewReplies,
            note: `${reviews.length} reviews loaded, avg ${averageReviewRating} stars`,
            accent: 'from-sky-500/18 via-sky-500/10 to-transparent'
        },
        ...(showPrintQueue ? [{
            icon: FileText,
            label: 'Print Queue',
            value: pendingPrintRequestsCount,
            note: `${printRequests.length} pending requests in the stationery queue`,
            accent: 'from-violet-500/18 via-violet-500/10 to-transparent'
        }] : [])
    ];

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.12),_transparent_28%),linear-gradient(180deg,_rgba(255,255,255,0.98),_rgba(247,248,250,1))] text-text">
            <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                <div
                    className="overflow-hidden rounded-[2.25rem] border border-border/70 bg-background/85 shadow-[0_30px_80px_rgba(15,23,42,0.09)] backdrop-blur-xl"
                >
                    <div className="border-b border-border/70 bg-[linear-gradient(135deg,rgba(245,158,11,0.18),rgba(15,23,42,0.02)),linear-gradient(180deg,rgba(255,255,255,0.92),rgba(255,255,255,0.78))] px-5 py-6 md:px-8 md:py-8">
                        <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
                            <div className="max-w-3xl">
                                <Link
                                    to={sectionHomePath}
                                    className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-text-secondary transition hover:border-primary hover:text-primary"
                                >
                                    <ArrowLeft size={14} />
                                    Back to {dashboardMeta.sectionLabel} home
                                </Link>

                                <div className="mt-5 flex flex-wrap items-center gap-3">
                                    <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
                                        UniMart Staff Console
                                    </span>
                                    <span className="rounded-full border border-border/80 bg-background/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-text-secondary">
                                        {dashboardMeta.sectionLabel} operations
                                    </span>
                                </div>

                                <h1 className="mt-5 text-4xl font-bold tracking-tight text-text md:text-5xl">
                                    {dashboardMeta.title}
                                </h1>
                                <p className="mt-4 max-w-2xl text-base leading-7 text-text-secondary">
                                    {dashboardMeta.subtitle} Track live stock health, keep complaints moving, and respond to reviews from one cleaner workspace.
                                </p>
                            </div>

                            <div className="grid w-full items-stretch gap-3 sm:grid-cols-3 xl:w-[420px]">
                                <div className="flex h-full flex-col justify-center rounded-[1.5rem] border border-border/70 bg-background/80 p-4 shadow-sm">
                                    <p className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Staff role</p>
                                    <p className="mt-2 text-lg font-semibold text-text">{user?.role || 'Staff'}</p>
                                </div>
                                <div className="flex h-full flex-col justify-center rounded-[1.5rem] border border-border/70 bg-background/80 p-4 shadow-sm">
                                    <p className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Department</p>
                                    <p className="mt-2 text-lg font-semibold text-text">{dashboardMeta.sectionLabel}</p>
                                </div>
                                <button
                                    onClick={refreshAll}
                                    disabled={activeAction === 'refresh-all'}
                                    className="flex h-full min-h-[88px] items-center justify-center gap-2 rounded-[1.5rem] border border-primary/20 bg-primary px-4 py-4 text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <RefreshCcw size={16} className={activeAction === 'refresh-all' ? 'animate-spin' : ''} />
                                    Refresh board
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6 px-5 py-6 md:px-8 md:py-8">
                        <StatusBanner tone="error" message={error} />
                        <StatusBanner tone="success" message={success} />

                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                            {overviewCards.map((card) => (
                                <div key={card.label} className="h-full">
                                    <StatCard {...card} />
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {tabs.map((tab) => (
                                <a
                                    key={tab}
                                    href={`#${tab}`}
                                    onClick={() => setActiveTab(tab)}
                                    className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${
                                        activeTab === tab
                                            ? 'bg-primary text-background'
                                            : 'border border-border bg-background text-text-secondary hover:border-primary hover:text-primary'
                                    }`}
                                >
                                    {tab}
                                </a>
                            ))}
                        </div>

                        <div className="grid gap-6">
                            <SectionCard
                                id="overview"
                                eyebrow="Overview"
                                title="Operations snapshot"
                                description="A quick pulse on stock pressure, response backlog, and where the team should focus next."
                            >
                                <div className="grid items-start gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                                    <div className="rounded-[1.6rem] border border-border bg-soft-surface/70 p-5">
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <p className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Restock watchlist</p>
                                                <h3 className="mt-2 text-xl font-semibold text-text">Items needing attention</h3>
                                            </div>
                                            <span className="rounded-full border border-amber-300 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-800">
                                                {summary.lowStockItems} low stock
                                            </span>
                                        </div>

                                        <div className="mt-5 space-y-3">
                                            {lowStockItems.length === 0 ? (
                                                <EmptyState
                                                    title="No low-stock items"
                                                    description="Everything currently loaded for this department is stocked above the alert threshold."
                                                />
                                            ) : (
                                                lowStockItems.map((item) => (
                                                    <div key={item._id} className="flex flex-col gap-3 rounded-2xl border border-border bg-background/80 p-4 md:flex-row md:items-center md:justify-between">
                                                        <div>
                                                            <p className="font-semibold text-text">{item.name}</p>
                                                            <p className="mt-1 text-sm text-text-secondary">{formatPrice(item.price)} per item</p>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <span className={`text-sm font-semibold ${getStockTone(item.stock ?? 0)}`}>
                                                                {item.stock ?? 0} left
                                                            </span>
                                                            <button
                                                                onClick={() => setActiveTab('inventory')}
                                                                className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-text-secondary transition hover:border-primary hover:text-primary"
                                                            >
                                                                Jump to stock board
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid gap-4">
                                        <div className="rounded-[1.6rem] border border-border bg-soft-surface/70 p-5">
                                            <p className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Support queue</p>
                                            <div className="mt-4 space-y-4">
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="text-sm text-text-secondary">Complaints without reply</span>
                                                    <span className="text-2xl font-bold text-text">{unresolvedComplaintReplies}</span>
                                                </div>
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="text-sm text-text-secondary">Reviews awaiting reply</span>
                                                    <span className="text-2xl font-bold text-text">{pendingReviewReplies}</span>
                                                </div>
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="text-sm text-text-secondary">Open complaints</span>
                                                    <span className="text-2xl font-bold text-text">{openComplaintsCount}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="rounded-[1.6rem] border border-border bg-soft-surface/70 p-5">
                                            <p className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Customer sentiment</p>
                                            <h3 className="mt-2 text-xl font-semibold text-text">Review health</h3>
                                            <div className="mt-4 flex items-end gap-3">
                                                <span className="text-4xl font-bold text-text">{averageReviewRating}</span>
                                                <span className="pb-1 text-sm text-text-secondary">average stars across loaded reviews</span>
                                            </div>
                                            <div className="mt-4">
                                                <RatingStars rating={Math.round(Number(averageReviewRating) || 0)} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SectionCard>

                            <SectionCard
                                id="inventory"
                                eyebrow="Inventory"
                                title={`${dashboardMeta.sectionLabel} stock board`}
                                description="Add new items, keep counts accurate, and pause listings when stock should not be visible to students."
                                action={
                                    <button
                                        onClick={loadInventory}
                                        disabled={loadingInventory}
                                        className="rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-text-secondary transition hover:border-primary hover:text-primary disabled:opacity-60"
                                    >
                                        Refresh inventory
                                    </button>
                                }
                            >
                                <div className="grid items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
                                    <form onSubmit={handleAddItem} className="rounded-[1.6rem] border border-border bg-soft-surface/70 p-5 space-y-4 xl:sticky xl:top-6">
                                        <div className="flex items-center gap-3">
                                            <div className="rounded-2xl border border-border bg-background p-3 text-primary">
                                                <PackagePlus size={18} />
                                            </div>
                                            <div>
                                                <p className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Quick add</p>
                                                <h3 className="text-xl font-semibold text-text">Create new item</h3>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <input
                                                value={itemForm.name}
                                                onChange={(e) => setItemForm((prev) => ({ ...prev, name: e.target.value }))}
                                                placeholder="Item name"
                                                className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                            />
                                            <textarea
                                                rows="4"
                                                value={itemForm.description}
                                                onChange={(e) => setItemForm((prev) => ({ ...prev, description: e.target.value }))}
                                                placeholder="Short description for students"
                                                className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                            />
                                            <div className="grid grid-cols-2 gap-3">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={itemForm.price}
                                                    onChange={(e) => setItemForm((prev) => ({ ...prev, price: e.target.value }))}
                                                    placeholder="Price"
                                                    className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                                />
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="1"
                                                    value={itemForm.stock}
                                                    onChange={(e) => setItemForm((prev) => ({ ...prev, stock: e.target.value }))}
                                                    placeholder="Stock"
                                                    className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                                />
                                            </div>
                                            <input
                                                value={itemForm.image}
                                                onChange={(e) => setItemForm((prev) => ({ ...prev, image: e.target.value }))}
                                                placeholder="Image URL"
                                                className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                            />
                                            <label className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text">
                                                <input
                                                    type="checkbox"
                                                    checked={itemForm.isAvailable}
                                                    onChange={(e) => setItemForm((prev) => ({ ...prev, isAvailable: e.target.checked }))}
                                                />
                                                Visible to students immediately
                                            </label>
                                            <div className="rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 text-sm text-text-secondary">
                                                Category is locked to <span className="font-semibold text-text">{dashboardMeta.sectionLabel}</span> for this dashboard.
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={activeAction === 'add-item'}
                                                className="w-full rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {activeAction === 'add-item' ? 'Adding item...' : 'Add inventory item'}
                                            </button>
                                        </div>
                                    </form>

                                    <div className="space-y-5">
                                        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_180px_180px]">
                                            <SearchField
                                                value={inventorySearch}
                                                onChange={(e) => setInventorySearch(e.target.value)}
                                                placeholder="Search inventory by item name or description"
                                            />
                                            <FilterSelect
                                                value={inventoryFilters.availability}
                                                onChange={(e) => setInventoryFilters((prev) => ({ ...prev, availability: e.target.value }))}
                                                options={[
                                                    { value: 'all', label: 'All availability' },
                                                    { value: 'available', label: 'Available only' },
                                                    { value: 'unavailable', label: 'Unavailable only' }
                                                ]}
                                            />
                                            <FilterSelect
                                                value={inventorySort}
                                                onChange={(e) => setInventorySort(e.target.value)}
                                                options={[
                                                    { value: 'low-stock', label: 'Sort: Low stock' },
                                                    { value: 'recent', label: 'Sort: Newest' },
                                                    { value: 'price-high', label: 'Sort: Highest price' },
                                                    { value: 'price-low', label: 'Sort: Lowest price' },
                                                    { value: 'name', label: 'Sort: Name' }
                                                ]}
                                            />
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                            {loadingInventory ? (
                                                <div className="xl:col-span-3">
                                                    <EmptyState
                                                        title="Loading inventory"
                                                        description="Pulling the latest stock levels for this department."
                                                    />
                                                </div>
                                            ) : filteredInventory.length === 0 ? (
                                                <div className="xl:col-span-3">
                                                    <EmptyState
                                                        title="No inventory matches"
                                                        description="Try a different search or filter, or add a new item from the panel on the left."
                                                    />
                                                </div>
                                            ) : (
                                                filteredInventory.map((item) => {
                                                    const isEditing = editingItemId === item._id;
                                                    const stockActionId = `stock-${item._id}`;
                                                    const availabilityActionId = `availability-${item._id}`;
                                                    const deleteActionId = `delete-${item._id}`;
                                                    const editActionId = `edit-${item._id}`;

                                                    return (
                                                        <div key={item._id} className="rounded-[1.6rem] border border-border bg-soft-surface/70 p-5 shadow-sm">
                                                            <div className="flex items-start justify-between gap-4">
                                                                <div className="min-w-0">
                                                                    <p className="truncate text-lg font-semibold text-text">{item.name}</p>
                                                                    <p className="mt-1 text-sm text-text-secondary">{item.description || 'No description provided.'}</p>
                                                                </div>
                                                                <button
                                                                    onClick={() => (isEditing ? setEditingItemId(null) : handleStartEdit(item))}
                                                                    className="rounded-full border border-border bg-background p-2 text-text-secondary transition hover:border-primary hover:text-primary"
                                                                    title={isEditing ? 'Close editor' : 'Edit item'}
                                                                >
                                                                    {isEditing ? <Eye size={16} /> : <Pencil size={16} />}
                                                                </button>
                                                            </div>

                                                            <div className="mt-4 flex flex-wrap gap-2">
                                                                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getAvailabilityTone(item.isAvailable !== false)}`}>
                                                                    {item.isAvailable !== false ? 'Visible' : 'Hidden'}
                                                                </span>
                                                                <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-text-secondary">
                                                                    {toTitleCase(item.category)}
                                                                </span>
                                                                <span className={`rounded-full border border-transparent bg-background px-3 py-1 text-xs font-semibold ${getStockTone(item.stock ?? 0)}`}>
                                                                    {item.stock ?? 0} in stock
                                                                </span>
                                                            </div>

                                                            <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-border bg-background/80 p-4">
                                                                <div>
                                                                    <p className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">Unit price</p>
                                                                    <p className="mt-2 text-sm font-semibold text-text">{formatPrice(item.price)}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">Created</p>
                                                                    <p className="mt-2 text-sm font-medium text-text">{formatDate(item.createdAt)}</p>
                                                                </div>
                                                            </div>

                                                            <div className="mt-4 flex gap-2">
                                                                <input
                                                                    type="number"
                                                                    min="0"
                                                                    step="1"
                                                                    value={stockDrafts[item._id] ?? ''}
                                                                    onChange={(e) => setStockDrafts((prev) => ({ ...prev, [item._id]: e.target.value }))}
                                                                    className="w-full rounded-2xl border border-border bg-background px-4 py-2.5 text-sm text-text outline-none transition focus:border-primary"
                                                                />
                                                                <button
                                                                    onClick={() => handleStockUpdate(item._id)}
                                                                    disabled={activeAction === stockActionId}
                                                                    className="rounded-2xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-text transition hover:border-primary hover:text-primary disabled:opacity-60"
                                                                >
                                                                    {activeAction === stockActionId ? 'Saving...' : 'Save'}
                                                                </button>
                                                            </div>

                                                            <div className="mt-4 grid gap-2 sm:grid-cols-2">
                                                                <button
                                                                    onClick={() => handleAvailabilityToggle(item)}
                                                                    disabled={activeAction === availabilityActionId}
                                                                    className="rounded-2xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-text transition hover:border-primary hover:text-primary disabled:opacity-60"
                                                                >
                                                                    {activeAction === availabilityActionId
                                                                        ? 'Updating...'
                                                                        : item.isAvailable !== false ? 'Hide item' : 'Show item'}
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeleteItem(item)}
                                                                    disabled={activeAction === deleteActionId}
                                                                    className="flex items-center justify-center gap-2 rounded-2xl border border-red-300 bg-red-500/5 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-500/10 disabled:opacity-60"
                                                                >
                                                                    <Trash2 size={15} />
                                                                    {activeAction === deleteActionId ? 'Deleting...' : 'Delete'}
                                                                </button>
                                                            </div>

                                                            {isEditing ? (
                                                                <form onSubmit={handleSaveEdit} className="mt-5 space-y-3 rounded-[1.5rem] border border-primary/15 bg-background p-4">
                                                                    <div className="flex items-center justify-between gap-3">
                                                                        <div>
                                                                            <p className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Edit item</p>
                                                                            <p className="text-sm text-text-secondary">Update presentation details without leaving the board.</p>
                                                                        </div>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setEditingItemId(null)}
                                                                            className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-text-secondary transition hover:border-primary hover:text-primary"
                                                                        >
                                                                            Close
                                                                        </button>
                                                                    </div>

                                                                    <input
                                                                        value={editForm.name}
                                                                        onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                                                                        placeholder="Item name"
                                                                        className="w-full rounded-2xl border border-border bg-soft-surface px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                                                    />
                                                                    <textarea
                                                                        rows="3"
                                                                        value={editForm.description}
                                                                        onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                                                                        placeholder="Description"
                                                                        className="w-full rounded-2xl border border-border bg-soft-surface px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                                                    />
                                                                    <div className="grid grid-cols-2 gap-3">
                                                                        <input
                                                                            type="number"
                                                                            min="0"
                                                                            step="0.01"
                                                                            value={editForm.price}
                                                                            onChange={(e) => setEditForm((prev) => ({ ...prev, price: e.target.value }))}
                                                                            placeholder="Price"
                                                                            className="w-full rounded-2xl border border-border bg-soft-surface px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                                                        />
                                                                        <input
                                                                            type="number"
                                                                            min="0"
                                                                            step="1"
                                                                            value={editForm.stock}
                                                                            onChange={(e) => setEditForm((prev) => ({ ...prev, stock: e.target.value }))}
                                                                            placeholder="Stock"
                                                                            className="w-full rounded-2xl border border-border bg-soft-surface px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                                                        />
                                                                    </div>
                                                                    <input
                                                                        value={editForm.image}
                                                                        onChange={(e) => setEditForm((prev) => ({ ...prev, image: e.target.value }))}
                                                                        placeholder="Image URL"
                                                                        className="w-full rounded-2xl border border-border bg-soft-surface px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                                                    />
                                                                    <label className="flex items-center gap-3 rounded-2xl border border-border bg-soft-surface px-4 py-3 text-sm text-text">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={editForm.isAvailable}
                                                                            onChange={(e) => setEditForm((prev) => ({ ...prev, isAvailable: e.target.checked }))}
                                                                        />
                                                                        Visible to students
                                                                    </label>
                                                                    <button
                                                                        type="submit"
                                                                        disabled={activeAction === editActionId}
                                                                        className="w-full rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60"
                                                                    >
                                                                        {activeAction === editActionId ? 'Saving changes...' : 'Save changes'}
                                                                    </button>
                                                                </form>
                                                            ) : null}
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </SectionCard>

                            <SectionCard
                                id="complaints"
                                eyebrow="Complaints"
                                title="Complaint command center"
                                description="Prioritize urgent cases, reply to students, keep internal notes, and resolve issues without losing the thread."
                            >
                                <div className="space-y-5">
                                    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_180px_180px_180px]">
                                        <SearchField
                                            value={complaintSearch}
                                            onChange={(e) => setComplaintSearch(e.target.value)}
                                            placeholder="Search by student, item, title, SLIIT ID, or status"
                                        />
                                        <FilterSelect
                                            value={complaintFilters.status}
                                            onChange={(e) => setComplaintFilters((prev) => ({ ...prev, status: e.target.value }))}
                                            options={[
                                                { value: 'all', label: 'All statuses' },
                                                { value: 'pending', label: 'Pending' },
                                                { value: 'under_investigation', label: 'Under investigation' },
                                                { value: 'resolved', label: 'Resolved' },
                                                { value: 'rejected', label: 'Rejected' }
                                            ]}
                                        />
                                        <FilterSelect
                                            value={complaintFilters.priority}
                                            onChange={(e) => setComplaintFilters((prev) => ({ ...prev, priority: e.target.value }))}
                                            options={[
                                                { value: 'all', label: 'All priorities' },
                                                { value: 'critical', label: 'Critical first' },
                                                { value: 'high', label: 'High' },
                                                { value: 'medium', label: 'Medium' },
                                                { value: 'low', label: 'Low' }
                                            ]}
                                        />
                                        <FilterSelect
                                            value={complaintSort}
                                            onChange={(e) => setComplaintSort(e.target.value)}
                                            options={[
                                                { value: 'priority', label: 'Sort: Priority' },
                                                { value: 'recent', label: 'Sort: Newest' },
                                                { value: 'oldest', label: 'Sort: Oldest' }
                                            ]}
                                        />
                                    </div>

                                    <div className="grid gap-4 xl:grid-cols-2">
                                        {loadingComplaints ? (
                                            <div className="xl:col-span-2">
                                                <EmptyState
                                                    title="Loading complaints"
                                                    description="Collecting the latest complaint queue for this department."
                                                />
                                            </div>
                                        ) : filteredComplaints.length === 0 ? (
                                            <div className="xl:col-span-2">
                                                <EmptyState
                                                    title="No complaints found"
                                                    description="The selected complaint filters do not match any records right now."
                                                />
                                            </div>
                                        ) : (
                                            filteredComplaints.map((complaint) => {
                                                const reporterName = complaint.userId?.firstName
                                                    ? `${complaint.userId.firstName} ${complaint.userId?.lastName || ''}`.trim()
                                                    : complaint.userId?.username || 'Student';
                                                const hasReply = Boolean(complaint.staffReply?.message);
                                                const noteDraft = complaintNoteDrafts[complaint._id] ?? '';
                                                const replyDraft = complaintReplyDrafts[complaint._id] ?? '';
                                                const resolutionDraft = complaintResolutionDrafts[complaint._id] ?? '';

                                                return (
                                                    <div key={complaint._id} className="rounded-[1.6rem] border border-border bg-soft-surface/70 p-5 shadow-sm">
                                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                                            <div className="min-w-0">
                                                                <p className="text-lg font-semibold text-text">{complaint.title}</p>
                                                                <p className="mt-1 text-sm text-text-secondary">
                                                                    {toTitleCase(complaint.complaintType)}{complaint.itemId?.name ? ` • ${complaint.itemId.name}` : ''}
                                                                </p>
                                                            </div>
                                                            <div className="flex flex-wrap gap-2">
                                                                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getReplyTone(hasReply)}`}>
                                                                    {hasReply ? 'Replied' : 'Needs reply'}
                                                                </span>
                                                                <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                                                                    {toTitleCase(complaint.status)}
                                                                </span>
                                                                <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase ${getComplaintTone(complaint.priority)}`}>
                                                                    {complaint.priority}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="mt-4 rounded-2xl border border-border bg-background/80 p-4">
                                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                                <div>
                                                                    <p className="font-medium text-text">{reporterName}</p>
                                                                    <p className="mt-1 text-sm text-text-secondary">{complaint.userId?.sliitId || 'SLIIT ID unavailable'}</p>
                                                                </div>
                                                                <p className="text-sm text-text-secondary">{formatDate(complaint.createdAt)}</p>
                                                            </div>
                                                            <p className="mt-3 text-sm leading-6 text-text">{complaint.description}</p>
                                                        </div>

                                                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                                            <FilterSelect
                                                                value={complaint.status}
                                                                onChange={(e) => handleComplaintStatus(complaint._id, e.target.value, null)}
                                                                options={[
                                                                    { value: 'pending', label: 'Pending' },
                                                                    { value: 'under_investigation', label: 'Under investigation' },
                                                                    { value: 'resolved', label: 'Resolved' },
                                                                    { value: 'rejected', label: 'Rejected' }
                                                                ]}
                                                            />
                                                            <FilterSelect
                                                                value={complaint.priority}
                                                                onChange={(e) => handleComplaintStatus(complaint._id, null, e.target.value)}
                                                                options={[
                                                                    { value: 'low', label: 'Low priority' },
                                                                    { value: 'medium', label: 'Medium priority' },
                                                                    { value: 'high', label: 'High priority' },
                                                                    { value: 'critical', label: 'Critical priority' }
                                                                ]}
                                                            />
                                                        </div>

                                                        {hasReply ? (
                                                            <div className="mt-4 rounded-2xl border border-border bg-background p-4">
                                                                <p className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Latest public reply</p>
                                                                <p className="mt-2 text-sm leading-6 text-text">{complaint.staffReply.message}</p>
                                                                <p className="mt-2 text-xs text-text-muted">
                                                                    By {complaint.staffReply.repliedByName || 'Staff'} • {formatDate(complaint.staffReply.updatedAt || complaint.staffReply.repliedAt)}
                                                                </p>
                                                            </div>
                                                        ) : null}

                                                        <div className="mt-4 space-y-2">
                                                            <label className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Reply to student</label>
                                                            <textarea
                                                                rows="3"
                                                                maxLength="500"
                                                                value={replyDraft}
                                                                onChange={(e) => setComplaintReplyDrafts((prev) => ({ ...prev, [complaint._id]: e.target.value }))}
                                                                placeholder="Write a clear public update for the student"
                                                                className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                                            />
                                                            <button
                                                                onClick={() => handleComplaintReply(complaint._id)}
                                                                disabled={activeAction === `complaint-reply-${complaint._id}` || !replyDraft.trim()}
                                                                className="rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60"
                                                            >
                                                                {activeAction === `complaint-reply-${complaint._id}`
                                                                    ? 'Saving reply...'
                                                                    : hasReply ? 'Update reply' : 'Send reply'}
                                                            </button>
                                                        </div>

                                                        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
                                                            <div className="space-y-2">
                                                                <label className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Internal notes</label>
                                                                <div className="max-h-40 space-y-2 overflow-y-auto rounded-2xl border border-border bg-background p-3">
                                                                    {(complaint.internalNotes || []).length === 0 ? (
                                                                        <p className="text-sm text-text-secondary">No notes yet.</p>
                                                                    ) : (
                                                                        (complaint.internalNotes || []).map((note, index) => (
                                                                            <div key={note._id || index} className="rounded-xl border border-border bg-soft-surface/70 p-3">
                                                                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-secondary">
                                                                                    {note.staffId?.firstName || 'Staff'} {note.staffId?.lastName || ''}
                                                                                </p>
                                                                                <p className="mt-2 text-sm text-text">{note.note}</p>
                                                                            </div>
                                                                        ))
                                                                    )}
                                                                </div>
                                                                <div className="flex gap-2">
                                                                    <input
                                                                        value={noteDraft}
                                                                        onChange={(e) => setComplaintNoteDrafts((prev) => ({ ...prev, [complaint._id]: e.target.value }))}
                                                                        placeholder="Add internal note"
                                                                        className="w-full rounded-2xl border border-border bg-background px-4 py-2.5 text-sm text-text outline-none transition focus:border-primary"
                                                                    />
                                                                    <button
                                                                        onClick={() => handleAddNote(complaint._id)}
                                                                        disabled={activeAction === `complaint-note-${complaint._id}` || !noteDraft.trim()}
                                                                        className="rounded-2xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-text transition hover:border-primary hover:text-primary disabled:opacity-60"
                                                                    >
                                                                        Add
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            <div className="space-y-2">
                                                                <label className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Resolution</label>
                                                                {complaint.status === 'resolved' && complaint.resolution ? (
                                                                    <div className="rounded-2xl border border-emerald-300 bg-emerald-500/10 p-4">
                                                                        <p className="text-sm text-text">{complaint.resolution}</p>
                                                                        <p className="mt-2 text-xs text-text-muted">
                                                                            Resolved by {complaint.resolvedBy?.firstName || 'Staff'} • {formatDate(complaint.resolvedAt)}
                                                                        </p>
                                                                    </div>
                                                                ) : (
                                                                    <>
                                                                        <textarea
                                                                            rows="5"
                                                                            maxLength="500"
                                                                            value={resolutionDraft}
                                                                            onChange={(e) => setComplaintResolutionDrafts((prev) => ({ ...prev, [complaint._id]: e.target.value }))}
                                                                            placeholder="Write the final resolution before marking this complaint resolved"
                                                                            className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                                                        />
                                                                        <button
                                                                            onClick={() => handleResolve(complaint._id)}
                                                                            disabled={activeAction === `complaint-resolve-${complaint._id}` || !resolutionDraft.trim()}
                                                                            className="w-full rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                                                                        >
                                                                            {activeAction === `complaint-resolve-${complaint._id}` ? 'Resolving...' : 'Mark resolved'}
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                            </SectionCard>

                            {showPrintQueue && (
                                <SectionCard
                                    id="prints"
                                    eyebrow="Prints"
                                    title="Print request queue"
                                    description="Review stationery print jobs, accept requests that are ready to process, or cancel ones you cannot handle."
                                    action={
                                        <button
                                            onClick={loadPrintRequests}
                                            disabled={loadingPrintRequests}
                                            className="rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-text-secondary transition hover:border-primary hover:text-primary disabled:opacity-60"
                                        >
                                            Refresh print queue
                                        </button>
                                    }
                                >
                                    <div className="space-y-4">
                                        {loadingPrintRequests ? (
                                            <EmptyState
                                                title="Loading print requests"
                                                description="Fetching the latest stationery print queue."
                                            />
                                        ) : printRequests.length === 0 ? (
                                            <EmptyState
                                                title="No print requests"
                                                description="There are no print requests in the queue right now."
                                            />
                                        ) : (
                                            printRequests.map((request) => {
                                                const requesterName = request.userId?.firstName
                                                    ? `${request.userId.firstName} ${request.userId?.lastName || ''}`.trim()
                                                    : request.userId?.username || 'Student';
                                                const requestActionId = `print-${request.printId}`;

                                                return (
                                                    <div key={request._id} className="rounded-[1.6rem] border border-border bg-soft-surface/70 p-5 shadow-sm">
                                                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                                            <div className="min-w-0">
                                                                <div className="flex flex-wrap items-center gap-3">
                                                                    <p className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Print ID: {request.printId}</p>
                                                                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getPrintStatusTone(request.status)}`}>
                                                                        {getPrintStatusLabel(request.status)}
                                                                    </span>
                                                                </div>

                                                                <h3 className="mt-3 text-xl font-semibold text-text">{request.fileName}</h3>
                                                                <p className="mt-2 text-sm text-text-secondary">Requested by {requesterName}</p>

                                                                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                                                                    <div className="rounded-2xl border border-border bg-background/80 p-4">
                                                                        <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">Copies</p>
                                                                        <p className="mt-2 text-lg font-semibold text-text">{request.copies}</p>
                                                                    </div>
                                                                    <div className="rounded-2xl border border-border bg-background/80 p-4">
                                                                        <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">Pages</p>
                                                                        <p className="mt-2 text-lg font-semibold text-text">{request.pages}</p>
                                                                    </div>
                                                                    <div className="rounded-2xl border border-border bg-background/80 p-4">
                                                                        <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">Type</p>
                                                                        <p className="mt-2 text-lg font-semibold text-text">{request.printType === 'bw' ? 'Black & White' : 'Color'}</p>
                                                                    </div>
                                                                    <div className="rounded-2xl border border-border bg-background/80 p-4">
                                                                        <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">Total</p>
                                                                        <p className="mt-2 text-lg font-semibold text-text">Rs. {request.total}</p>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="flex shrink-0 flex-col gap-2 lg:w-44">
                                                                {request.status === 'pending' ? (
                                                                    <>
                                                                        <button
                                                                            onClick={() => handlePrintRequestStatus(request.printId, 'ready')}
                                                                            disabled={activeAction === requestActionId}
                                                                            className="rounded-full border border-emerald-500/30 bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                                                        >
                                                                            Accept
                                                                        </button>
                                                                        <button
                                                                            onClick={() => {
                                                                                const confirmed = window.confirm(`Cancel print request ${request.printId}?`);
                                                                                if (confirmed) {
                                                                                    handlePrintRequestStatus(request.printId, 'cancelled');
                                                                                }
                                                                            }}
                                                                            disabled={activeAction === requestActionId}
                                                                            className="rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                                                                        >
                                                                            Cancel
                                                                        </button>
                                                                    </>
                                                                ) : (
                                                                    <div className="rounded-2xl border border-border bg-background/80 px-4 py-3 text-sm text-text-secondary">
                                                                        Finalized requests cannot be changed.
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </SectionCard>
                            )}

                            <SectionCard
                                id="reviews"
                                eyebrow="Reviews"
                                title="Review response queue"
                                description="Keep feedback loops healthy by replying to reviews quickly and consistently."
                            >
                                <div className="space-y-5">
                                    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_180px_180px_180px]">
                                        <SearchField
                                            value={reviewSearch}
                                            onChange={(e) => setReviewSearch(e.target.value)}
                                            placeholder="Search by item, reviewer, comment, or reply"
                                        />
                                        <FilterSelect
                                            value={reviewFilters.rating}
                                            onChange={(e) => setReviewFilters((prev) => ({ ...prev, rating: e.target.value }))}
                                            options={[
                                                { value: 'all', label: 'All ratings' },
                                                { value: '5', label: '5 stars' },
                                                { value: '4', label: '4 stars' },
                                                { value: '3', label: '3 stars' },
                                                { value: '2', label: '2 stars' },
                                                { value: '1', label: '1 star' }
                                            ]}
                                        />
                                        <FilterSelect
                                            value={reviewFilters.reply}
                                            onChange={(e) => setReviewFilters((prev) => ({ ...prev, reply: e.target.value }))}
                                            options={[
                                                { value: 'all', label: 'All replies' },
                                                { value: 'replied', label: 'Replied' },
                                                { value: 'not_replied', label: 'Not replied' }
                                            ]}
                                        />
                                        <FilterSelect
                                            value={reviewSort}
                                            onChange={(e) => setReviewSort(e.target.value)}
                                            options={[
                                                { value: 'recent', label: 'Sort: Newest' },
                                                { value: 'rating-high', label: 'Sort: Highest rated' },
                                                { value: 'rating-low', label: 'Sort: Lowest rated' }
                                            ]}
                                        />
                                    </div>

                                    <div className="grid gap-4 xl:grid-cols-2">
                                        {loadingReviews ? (
                                            <div className="xl:col-span-2">
                                                <EmptyState
                                                    title="Loading reviews"
                                                    description="Pulling the latest item feedback from students."
                                                />
                                            </div>
                                        ) : filteredReviews.length === 0 ? (
                                            <div className="xl:col-span-2">
                                                <EmptyState
                                                    title="No reviews found"
                                                    description="There are no reviews matching the current filter combination."
                                                />
                                            </div>
                                        ) : (
                                            filteredReviews.map((review) => {
                                                const reviewerName = review.userId?.firstName
                                                    ? `${review.userId.firstName} ${review.userId?.lastName || ''}`.trim()
                                                    : review.userId?.username || 'Student';
                                                const hasReply = Boolean(review.staffReply?.message);

                                                return (
                                                    <div key={review._id} className="rounded-[1.6rem] border border-border bg-soft-surface/70 p-5 shadow-sm">
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div>
                                                                <p className="text-lg font-semibold text-text">{review.itemId?.name || 'Item'}</p>
                                                                <p className="mt-1 text-sm text-text-secondary">{reviewerName}</p>
                                                            </div>
                                                            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getReplyTone(hasReply)}`}>
                                                                {hasReply ? 'Replied' : 'Awaiting reply'}
                                                            </span>
                                                        </div>

                                                        <div className="mt-4 rounded-2xl border border-border bg-background/80 p-4">
                                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                                <RatingStars rating={review.rating || 0} />
                                                                <span className="text-sm text-text-secondary">{formatDate(review.createdAt)}</span>
                                                            </div>
                                                            <p className="mt-3 text-sm leading-6 text-text">
                                                                {review.reviewText || 'No written comment provided.'}
                                                            </p>
                                                        </div>

                                                        {hasReply ? (
                                                            <div className="mt-4 rounded-2xl border border-border bg-background p-4">
                                                                <p className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Latest staff reply</p>
                                                                <p className="mt-2 text-sm leading-6 text-text">{review.staffReply.message}</p>
                                                                <p className="mt-2 text-xs text-text-muted">
                                                                    By {review.staffReply.repliedByName || 'Staff'} • {formatDate(review.staffReply.updatedAt || review.staffReply.repliedAt)}
                                                                </p>
                                                            </div>
                                                        ) : null}

                                                        <div className="mt-4 space-y-2">
                                                            <label className="text-[11px] uppercase tracking-[0.24em] text-text-secondary">Reply to review</label>
                                                            <textarea
                                                                rows="4"
                                                                maxLength="500"
                                                                value={reviewReplyDrafts[review._id] ?? ''}
                                                                onChange={(e) => setReviewReplyDrafts((prev) => ({ ...prev, [review._id]: e.target.value }))}
                                                                placeholder="Write a helpful, student-facing response"
                                                                className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text outline-none transition focus:border-primary"
                                                            />
                                                            <button
                                                                onClick={() => handleReviewReply(review._id)}
                                                                disabled={activeAction === `review-reply-${review._id}` || !(reviewReplyDrafts[review._id] || '').trim()}
                                                                className="rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60"
                                                            >
                                                                {activeAction === `review-reply-${review._id}`
                                                                    ? 'Saving reply...'
                                                                    : hasReply ? 'Update reply' : 'Send reply'}
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                            </SectionCard>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UniMartStaffDashboard;
