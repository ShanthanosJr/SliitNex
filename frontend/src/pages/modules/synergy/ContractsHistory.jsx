import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const API_BASE_URL = 'http://localhost:5001/api/synergy';

const ContractsHistory = () => {
    const { user } = useSelector((state) => state.auth);
    const [filterStatus, setFilterStatus] = useState('');
    const [filterType, setFilterType] = useState('');
    const [selectedContract, setSelectedContract] = useState(null);
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchContracts();
    }, [user]);

    const fetchContracts = async () => {
        try {
            setLoading(true);
            setError(null);

            const headers = {
                'Content-Type': 'application/json',
                'x-test-user-id': user?._id || '',
                'x-test-user-name': user?.name || user?.firstName || '',
                'x-test-user-email': user?.email || ''
            };

            // Fetch bounties where user is assigned and joined projects
            const [bountiesRes, projectsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/bounties?status=all`, { headers }),
                fetch(`${API_BASE_URL}/projects/joined`, { headers })
            ]);

            const [bountiesData, projectsData] = await Promise.all([
                bountiesRes.json(),
                projectsRes.json()
            ]);

            const contractsList = [];

            // Add bounties as contracts (only those assigned to current user or created by current user)
            if (bountiesData.success) {
                (bountiesData.data || []).forEach(bounty => {
                    const isAssignedToUser = bounty.assignedTo === user?._id;
                    const isOwnBounty = bounty.poster === user?._id;

                    if ((isAssignedToUser || isOwnBounty) && (bounty.status === 'completed' || bounty.status === 'in-progress')) {
                        contractsList.push({
                            _id: bounty._id,
                            projectTitle: bounty.title,
                            type: 'Bounty',
                            client: bounty.posterName || 'Anonymous',
                            role: 'Developer',
                            status: bounty.status === 'completed' ? 'Completed' : bounty.status === 'in-progress' ? 'In Progress' : 'Open',
                            startDate: bounty.createdAt,
                            endDate: bounty.deadline || bounty.updatedAt,
                            payment: bounty.budget || `${bounty.rewardPoints || 0} Points`,
                            rating: null,
                            review: null,
                            description: bounty.description
                        });
                    }
                });
            }

            // Add projects as contracts
            if (projectsData.success) {
                (projectsData.data || []).forEach(project => {
                    contractsList.push({
                        _id: project._id,
                        projectTitle: project.title,
                        type: 'Contract',
                        client: project.creatorName || 'Project Owner',
                        role: 'Team Member',
                        status: project.status === 'completed' ? 'Completed' : 'In Progress',
                        startDate: project.createdAt,
                        endDate: project.deadline || null,
                        payment: 'Collaboration',
                        rating: null,
                        review: null,
                        description: project.description
                    });
                });
            }

            // Sort by date (newest first)
            contractsList.sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
            setContracts(contractsList);
        } catch (err) {
            setError('Failed to connect to server');
            console.error('Error fetching contracts:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredContracts = contracts.filter(contract => {
        const matchesStatus = !filterStatus || contract.status === filterStatus;
        const matchesType = !filterType || contract.type === filterType;
        return matchesStatus && matchesType;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': return 'bg-green-500/10 text-green-500 border-green-500/30';
            case 'In Progress': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30';
            case 'Cancelled': return 'bg-red-500/10 text-red-500 border-red-500/30';
            default: return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
        }
    };

    const getTypeColor = (type) => {
        return type === 'Contract'
            ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
            : 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    };

    // Calculate stats
    const stats = {
        total: contracts.length,
        completed: contracts.filter(c => c.status === 'Completed').length,
        inProgress: contracts.filter(c => c.status === 'In Progress').length,
        bounties: contracts.filter(c => c.type === 'Bounty').length
    };

    const renderStars = (rating) => {
        return (
            <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map(star => (
                    <span key={star} className={star <= rating ? 'text-yellow-500' : 'text-gray-500'}>
                        ★
                    </span>
                ))}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="animate-fade-in p-6 bg-surface border border-border rounded-xl">
                <Link to="/synergy" className="text-primary hover:underline font-bold mb-6 inline-block">
                    &larr; Back to Synergy Hub
                </Link>
                <div className="text-center py-12">
                    <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="opacity-60">Loading your contracts...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in p-6 bg-surface border border-border rounded-xl">
            <Link to="/synergy" className="text-primary hover:underline font-bold mb-6 inline-block">
                &larr; Back to Synergy Hub
            </Link>

            {/* Header */}
            <div className="mb-8 border-b border-border pb-6">
                <h1 className="text-3xl font-black text-accent mb-2">Contracts & History</h1>
                <p className="opacity-80">View your completed work, contracts, and earnings</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-background border border-border rounded-lg p-4 text-center">
                    <div className="text-2xl font-black text-primary">{stats.total}</div>
                    <div className="text-sm opacity-60">Total Contracts</div>
                </div>
                <div className="bg-background border border-border rounded-lg p-4 text-center">
                    <div className="text-2xl font-black text-green-500">{stats.completed}</div>
                    <div className="text-sm opacity-60">Completed</div>
                </div>
                <div className="bg-background border border-border rounded-lg p-4 text-center">
                    <div className="text-2xl font-black text-yellow-500">{stats.inProgress}</div>
                    <div className="text-sm opacity-60">In Progress</div>
                </div>
                <div className="bg-background border border-border rounded-lg p-4 text-center">
                    <div className="text-2xl font-black text-purple-500">{stats.bounties}</div>
                    <div className="text-sm opacity-60">Bounties</div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-background border border-border rounded-xl p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold opacity-60 mb-2 uppercase tracking-wider">
                            Status
                        </label>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="w-full bg-surface border border-border rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all"
                        >
                            <option value="">All Status</option>
                            <option value="Completed">Completed</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold opacity-60 mb-2 uppercase tracking-wider">
                            Type
                        </label>
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="w-full bg-surface border border-border rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all"
                        >
                            <option value="">All Types</option>
                            <option value="Contract">Contract</option>
                            <option value="Bounty">Bounty</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Contracts List */}
            {error ? (
                <div className="bg-red-500/10 border border-red-500/30 p-8 text-center rounded-xl">
                    <p className="text-red-500 mb-2">{error}</p>
                    <button onClick={fetchContracts} className="text-primary hover:underline">Try again</button>
                </div>
            ) : filteredContracts.length === 0 ? (
                <div className="bg-background border border-border p-8 text-center rounded-xl">
                    <span className="text-4xl block mb-3">📜</span>
                    <p className="opacity-60 font-bold text-lg">No contracts found</p>
                    <p className="opacity-50 text-sm">Your completed work and contracts will appear here</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredContracts.map(contract => (
                        <div
                            key={contract._id}
                            className="bg-background border border-border rounded-xl p-5 hover:border-primary/50 transition-all cursor-pointer"
                            onClick={() => setSelectedContract(contract)}
                        >
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div className="flex-grow">
                                    <div className="flex flex-wrap items-center gap-3 mb-2">
                                        <h3 className="text-xl font-bold">{contract.projectTitle}</h3>
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getTypeColor(contract.type)}`}>
                                            {contract.type}
                                        </span>
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getStatusColor(contract.status)}`}>
                                            {contract.status}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-4 text-sm opacity-60 mb-3">
                                        <span>👤 Client: {contract.client}</span>
                                        <span>🎭 Role: {contract.role}</span>
                                        <span>📅 {new Date(contract.startDate).toLocaleDateString()} {contract.endDate ? `- ${new Date(contract.endDate).toLocaleDateString()}` : ''}</span>
                                    </div>

                                    {contract.status === 'Completed' && contract.rating && (
                                        <div className="flex items-center gap-2">
                                            {renderStars(contract.rating)}
                                            <span className="text-sm opacity-60">({contract.rating}/5)</span>
                                        </div>
                                    )}
                                </div>

                                <div className="text-right">
                                    <div className={`text-xl font-bold ${contract.status === 'Cancelled' ? 'text-gray-500' : 'text-green-500'}`}>
                                        {contract.payment}
                                    </div>
                                    <span className="text-xs opacity-50">Payment</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Contract Detail Modal */}
            {selectedContract && (
                <div
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4"
                    onClick={(e) => e.target === e.currentTarget && setSelectedContract(null)}
                >
                    <div className="bg-surface border border-border rounded-xl p-6 max-w-lg w-full shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-start mb-4">
                            <h2 className="text-xl font-bold">{selectedContract.projectTitle}</h2>
                            <button
                                onClick={() => setSelectedContract(null)}
                                className="text-2xl opacity-60 hover:opacity-100"
                            >
                                ×
                            </button>
                        </div>

                        <div className="flex gap-2 mb-4">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getTypeColor(selectedContract.type)}`}>
                                {selectedContract.type}
                            </span>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getStatusColor(selectedContract.status)}`}>
                                {selectedContract.status}
                            </span>
                        </div>

                        <div className="space-y-4 mb-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-xs opacity-50 uppercase">Client</span>
                                    <p className="font-bold">{selectedContract.client}</p>
                                </div>
                                <div>
                                    <span className="text-xs opacity-50 uppercase">Role</span>
                                    <p className="font-bold">{selectedContract.role}</p>
                                </div>
                                <div>
                                    <span className="text-xs opacity-50 uppercase">Start Date</span>
                                    <p className="font-bold">{new Date(selectedContract.startDate).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <span className="text-xs opacity-50 uppercase">End Date</span>
                                    <p className="font-bold">{new Date(selectedContract.endDate).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-border">
                                <span className="text-xs opacity-50 uppercase">Payment</span>
                                <p className={`text-2xl font-bold ${selectedContract.status === 'Cancelled' ? 'text-gray-500' : 'text-green-500'}`}>
                                    {selectedContract.payment}
                                </p>
                            </div>

                            {selectedContract.rating && (
                                <div className="pt-4 border-t border-border">
                                    <span className="text-xs opacity-50 uppercase block mb-1">Rating</span>
                                    <div className="flex items-center gap-2 mb-2">
                                        {renderStars(selectedContract.rating)}
                                        <span className="font-bold">{selectedContract.rating}/5</span>
                                    </div>
                                </div>
                            )}

                            {selectedContract.review && (
                                <div className="pt-4 border-t border-border">
                                    <span className="text-xs opacity-50 uppercase block mb-1">Review</span>
                                    <p className="opacity-80 italic">"{selectedContract.review}"</p>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => setSelectedContract(null)}
                            className="w-full bg-primary hover:opacity-90 text-white py-3 rounded-lg font-bold transition-all"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Info Footer */}
            <div className="mt-8 pt-6 border-t border-border text-center">
                <p className="text-sm opacity-50">
                    Showing your project collaborations and bounty participations.
                </p>
            </div>
        </div>
    );
};

export default ContractsHistory;
