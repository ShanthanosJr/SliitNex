import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const API_BASE_URL = 'http://localhost:5001/api/synergy';

const MyProjects = () => {
    const { user } = useSelector((state) => state.auth);
    const [filterStatus, setFilterStatus] = useState('');
    const [filterRole, setFilterRole] = useState('');
    const [myProjects, setMyProjects] = useState([]);
    const [joinedProjects, setJoinedProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [applications, setApplications] = useState([]);
    const navigate = useNavigate();

    // Fetch all project data
    useEffect(() => {
        if (user) {
            fetchProjectData();
        }
    }, [user]);

    const fetchProjectData = async () => {
        if (!user) return;

        try {
            setLoading(true);
            setError(null);

            // Fetch my created projects, joined projects, and applications in parallel
            const [myRes, joinedRes, appsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/projects/my`),
                fetch(`${API_BASE_URL}/projects/joined`),
                fetch(`${API_BASE_URL}/applications/my`)
            ]);

            const [myData, joinedData, appsData] = await Promise.all([
                myRes.json(),
                joinedRes.json(),
                appsRes.json()
            ]);

            console.log('My Projects:', myData);
            console.log('Joined Projects:', joinedData);
            console.log('Applications:', appsData);

            if (myData.success) {
                setMyProjects(myData.data || []);
            }
            if (joinedData.success) {
                setJoinedProjects(joinedData.data || []);
            }
            if (appsData.success) {
                setApplications(appsData.data || []);
            }
        } catch (err) {
            setError('Failed to connect to server');
            console.error('Error fetching project data:', err);
        } finally {
            setLoading(false);
        }
    };

    // Combine projects with role info
    const allProjects = [
        ...myProjects.map(p => ({ ...p, role: 'Owner' })),
        ...joinedProjects.map(p => ({ ...p, role: 'Member' }))
    ];

    const filteredProjects = allProjects.filter(project => {
        const status = project.status || 'open';
        const displayStatus = status === 'open' ? 'In Progress' : status === 'completed' ? 'Completed' : status;
        const matchesStatus = !filterStatus || displayStatus === filterStatus;
        const matchesRole = !filterRole || project.role === filterRole;
        return matchesStatus && matchesRole;
    });

    const getStatusColor = (status) => {
        const normalizedStatus = status === 'open' ? 'In Progress' : status === 'completed' ? 'Completed' : status;
        switch (normalizedStatus) {
            case 'In Progress': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30';
            case 'Completed': return 'bg-green-500/10 text-green-500 border-green-500/30';
            case 'On Hold': return 'bg-red-500/10 text-red-500 border-red-500/30';
            default: return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
        }
    };

    const getRoleColor = (role) => {
        return role === 'Owner'
            ? 'bg-primary/10 text-primary border-primary/30'
            : 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    };

    // Calculate stats
    const stats = {
        total: allProjects.length,
        inProgress: allProjects.filter(p => (p.status || 'open') === 'open' || p.status === 'in-progress').length,
        completed: allProjects.filter(p => p.status === 'completed').length,
        asOwner: myProjects.length,
        pendingApplications: applications.filter(a => a.status === 'pending').length
    };

    const getDisplayStatus = (status) => {
        if (status === 'open') return 'In Progress';
        if (status === 'completed') return 'Completed';
        if (status === 'in-progress') return 'In Progress';
        return status || 'In Progress';
    };

    if (loading) {
        return (
            <div className="animate-fade-in p-6 bg-surface border border-border rounded-xl">
                <Link to="/synergy" className="text-primary hover:underline font-bold mb-6 inline-block">
                    &larr; Back to Synergy Hub
                </Link>
                <div className="text-center py-12">
                    <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="opacity-60">Loading your projects...</p>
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
                <h1 className="text-3xl font-black text-accent mb-2">My Projects</h1>
                <p className="opacity-80">Track and manage your project collaborations</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                <div className="bg-background border border-border rounded-lg p-4 text-center">
                    <div className="text-2xl font-black text-primary">{stats.total}</div>
                    <div className="text-sm opacity-60">Total Projects</div>
                </div>
                <div className="bg-background border border-border rounded-lg p-4 text-center">
                    <div className="text-2xl font-black text-yellow-500">{stats.inProgress}</div>
                    <div className="text-sm opacity-60">In Progress</div>
                </div>
                <div className="bg-background border border-border rounded-lg p-4 text-center">
                    <div className="text-2xl font-black text-green-500">{stats.completed}</div>
                    <div className="text-sm opacity-60">Completed</div>
                </div>
                <div className="bg-background border border-border rounded-lg p-4 text-center">
                    <div className="text-2xl font-black text-purple-500">{stats.asOwner}</div>
                    <div className="text-sm opacity-60">As Owner</div>
                </div>
                <div className="bg-background border border-border rounded-lg p-4 text-center">
                    <div className="text-2xl font-black text-blue-500">{stats.pendingApplications}</div>
                    <div className="text-sm opacity-60">Pending Apps</div>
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
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                            <option value="On Hold">On Hold</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold opacity-60 mb-2 uppercase tracking-wider">
                            Role
                        </label>
                        <select
                            value={filterRole}
                            onChange={(e) => setFilterRole(e.target.value)}
                            className="w-full bg-surface border border-border rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all"
                        >
                            <option value="">All Roles</option>
                            <option value="Owner">Owner</option>
                            <option value="Member">Member</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Projects List */}
            {error ? (
                <div className="bg-red-500/10 border border-red-500/30 p-8 text-center rounded-xl">
                    <p className="text-red-500 mb-2">{error}</p>
                    <button onClick={fetchProjectData} className="text-primary hover:underline">Try again</button>
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="bg-background border border-border p-8 text-center rounded-xl">
                    <span className="text-4xl block mb-3">📁</span>
                    <p className="opacity-60 font-bold text-lg">No projects found</p>
                    <p className="opacity-50 text-sm">Try adjusting your filters or create a new project</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredProjects.map(project => {
                        const members = project.members || [];
                        const teamSize = project.teamSize || 1;
                        const progress = project.status === 'completed' ? 100 : Math.round((members.length / teamSize) * 50);
                        const displayStatus = getDisplayStatus(project.status);

                        return (
                            <div
                                key={project._id || project.id}
                                className="bg-background border border-border rounded-xl p-5 hover:border-primary/50 transition-all cursor-pointer"
                                onClick={() => navigate(`/synergy/project/${project._id || project.id}`)}
                            >
                                {/* Header */}
                                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-xl font-bold">{project.title}</h3>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getRoleColor(project.role)}`}>
                                                {project.role}
                                            </span>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getStatusColor(displayStatus)}`}>
                                                {displayStatus}
                                            </span>
                                        </div>
                                        <p className="opacity-70 text-sm">{project.description}</p>
                                    </div>
                                </div>

                                {/* Progress Bar */}
                                <div className="mb-4">
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="opacity-60">Team Progress</span>
                                        <span className="font-bold">{members.length}/{teamSize} members</span>
                                    </div>
                                    <div className="bg-border h-2 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full transition-all ${progress === 100 ? 'bg-green-500' : 'bg-primary'}`}
                                            style={{ width: `${Math.min(100, (members.length / teamSize) * 100)}%` }}
                                        />
                                    </div>
                                </div>

                                {/* Info Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                    <div>
                                        <span className="opacity-50 block">Team</span>
                                        <div className="flex -space-x-2 mt-1">
                                            {members.slice(0, 3).map((member, idx) => (
                                                <div
                                                    key={idx}
                                                    className="w-8 h-8 rounded-full bg-primary/20 border-2 border-background flex items-center justify-center text-xs font-bold"
                                                    title={member.name || `Member ${idx + 1}`}
                                                >
                                                    {(member.name || 'M').charAt(0)}
                                                </div>
                                            ))}
                                            {members.length > 3 && (
                                                <div className="w-8 h-8 rounded-full bg-border border-2 border-background flex items-center justify-center text-xs">
                                                    +{members.length - 3}
                                                </div>
                                            )}
                                            {members.length === 0 && (
                                                <div className="text-xs opacity-50">No members yet</div>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="opacity-50 block">Skills</span>
                                        <span className="font-bold">{(project.requiredSkills || []).length} required</span>
                                    </div>
                                    {project.deadline && (
                                        <div>
                                            <span className="opacity-50 block">Deadline</span>
                                            <span className="font-bold">{new Date(project.deadline).toLocaleDateString()}</span>
                                        </div>
                                    )}
                                    <div>
                                        <span className="opacity-50 block">Created</span>
                                        <span className="font-bold">{new Date(project.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Quick Actions */}
            <div className="mt-8 pt-6 border-t border-border flex flex-wrap gap-4">
                
                
            </div>
        </div>
    );
};

export default MyProjects;
