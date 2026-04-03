import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:5001/api/synergy';

const FindCollaborators = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSkill, setSelectedSkill] = useState('');
    const [availabilityFilter, setAvailabilityFilter] = useState('');
    const [showConnectModal, setShowConnectModal] = useState(false);
    const [selectedCollaborator, setSelectedCollaborator] = useState(null);
    const [collaborators, setCollaborators] = useState([]);
    const [allSkills, setAllSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [connectMessage, setConnectMessage] = useState('');
    const [connecting, setConnecting] = useState(false);
    const [connectionSent, setConnectionSent] = useState(false);

    useEffect(() => {
        fetchCollaborators();
        fetchSkills();
    }, []);

    useEffect(() => {
        fetchCollaborators();
    }, [selectedSkill, availabilityFilter]);

    const fetchCollaborators = async () => {
        try {
            setLoading(true);
            setError(null);

            let url = `${API_BASE_URL}/collaborators?`;
            if (selectedSkill) url += `skill=${encodeURIComponent(selectedSkill)}&`;
            if (availabilityFilter) url += `availability=${encodeURIComponent(availabilityFilter)}&`;
            if (searchQuery) url += `search=${encodeURIComponent(searchQuery)}`;

            const response = await fetch(url);
            const data = await response.json();

            if (data.success) {
                setCollaborators(data.data || []);
            } else {
                setError(data.message || 'Failed to load collaborators');
            }
        } catch (err) {
            setError('Failed to connect to server');
            console.error('Error fetching collaborators:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchSkills = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/collaborators/skills`);
            const data = await response.json();
            if (data.success) {
                setAllSkills(data.data || []);
            }
        } catch (err) {
            console.error('Error fetching skills:', err);
            // Use default skills
            setAllSkills([
                'React', 'Node.js', 'Python', 'Java', 'Flutter',
                'UI/UX', 'MongoDB', 'AWS', 'Machine Learning',
                'Docker', 'Firebase', 'PostgreSQL'
            ]);
        }
    };

    const seedCollaborators = async () => {
        try {
            await fetch(`${API_BASE_URL}/collaborators/seed`, { method: 'POST' });
            fetchCollaborators();
        } catch (err) {
            console.error('Error seeding collaborators:', err);
        }
    };

    // Filter by search query (client-side for immediate feedback)
    const filteredCollaborators = collaborators.filter(collab => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            collab.name.toLowerCase().includes(query) ||
            collab.title.toLowerCase().includes(query) ||
            (collab.bio && collab.bio.toLowerCase().includes(query))
        );
    });

    const handleConnect = (collaborator) => {
        setSelectedCollaborator(collaborator);
        setConnectMessage('');
        setConnectionSent(false);
        setShowConnectModal(true);
    };

    const submitConnection = async () => {
        if (!selectedCollaborator) return;

        setConnecting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/collaborators/${selectedCollaborator._id}/connect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: connectMessage })
            });

            const data = await response.json();
            if (data.success) {
                setConnectionSent(true);
            } else {
                setError(data.message || 'Failed to send connection request');
            }
        } catch (err) {
            console.error('Error sending connection:', err);
        } finally {
            setConnecting(false);
        }
    };

    const getAvailabilityColor = (availability) => {
        switch (availability) {
            case 'Available': return 'bg-green-500/10 text-green-500 border-green-500/30';
            case 'Busy': return 'bg-red-500/10 text-red-500 border-red-500/30';
            case 'Limited': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30';
            default: return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
        }
    };

    if (loading && collaborators.length === 0) {
        return (
            <div className="animate-fade-in p-6 bg-surface border border-border rounded-xl">
                <Link to="/synergy" className="text-primary hover:underline font-bold mb-6 inline-block">
                    &larr; Back to Synergy Hub
                </Link>
                <div className="text-center py-12">
                    <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="opacity-60">Loading collaborators...</p>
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
                <h1 className="text-3xl font-black text-accent mb-2">Find Collaborators</h1>
                <p className="opacity-80">Connect with skilled SLIIT students for your projects</p>
            </div>

            {/* Search & Filters */}
            <div className="bg-background border border-border rounded-xl p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-bold opacity-60 mb-2 uppercase tracking-wider">
                            Search
                        </label>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by name, title, or bio..."
                            className="w-full bg-surface border border-border rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold opacity-60 mb-2 uppercase tracking-wider">
                            Skill
                        </label>
                        <select
                            value={selectedSkill}
                            onChange={(e) => setSelectedSkill(e.target.value)}
                            className="w-full bg-surface border border-border rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all"
                        >
                            <option value="">All Skills</option>
                            {allSkills.map(skill => (
                                <option key={skill} value={skill}>{skill}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold opacity-60 mb-2 uppercase tracking-wider">
                            Availability
                        </label>
                        <select
                            value={availabilityFilter}
                            onChange={(e) => setAvailabilityFilter(e.target.value)}
                            className="w-full bg-surface border border-border rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all"
                        >
                            <option value="">All</option>
                            <option value="Available">Available</option>
                            <option value="Limited">Limited</option>
                            <option value="Busy">Busy</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Results Count */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Collaborators</h2>
                <span className="text-sm opacity-60">{filteredCollaborators.length} found</span>
            </div>

            {/* Collaborators Grid */}
            {error ? (
                <div className="bg-red-500/10 border border-red-500/30 p-8 text-center rounded-xl">
                    <p className="text-red-500 mb-2">{error}</p>
                    <button onClick={fetchCollaborators} className="text-primary hover:underline">Try again</button>
                </div>
            ) : filteredCollaborators.length === 0 ? (
                <div className="bg-background border border-border p-8 text-center rounded-xl">
                    <span className="text-4xl block mb-3">🔍</span>
                    <p className="opacity-60 font-bold text-lg">No collaborators found</p>
                    <p className="opacity-50 text-sm mb-4">Try adjusting your search criteria</p>
                    {collaborators.length === 0 && (
                        <button
                            onClick={seedCollaborators}
                            className="text-primary hover:underline text-sm"
                        >
                            Load sample collaborators
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCollaborators.map(collab => (
                        <div key={collab._id} className="bg-background border border-border rounded-xl p-5 hover:border-primary/50 transition-all">
                            {/* Header */}
                            <div className="flex items-start gap-4 mb-4">
                                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                                    {collab.name.charAt(0)}
                                </div>
                                <div className="flex-grow">
                                    <h3 className="font-bold text-lg">{collab.name}</h3>
                                    <p className="text-sm opacity-70">{collab.title}</p>
                                    <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded border mt-1 ${getAvailabilityColor(collab.availability)}`}>
                                        {collab.availability}
                                    </span>
                                </div>
                            </div>

                            {/* Bio */}
                            <p className="text-sm opacity-70 mb-4 line-clamp-2">{collab.bio || 'No bio available'}</p>

                            {/* Skills */}
                            <div className="flex flex-wrap gap-2 mb-4">
                                {(collab.skills || []).slice(0, 4).map((skill, idx) => (
                                    <span key={idx} className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-medium">
                                        {skill}
                                    </span>
                                ))}
                            </div>

                            {/* Stats */}
                            <div className="flex justify-between text-sm opacity-60 mb-4 pb-4 border-b border-border border-dashed">
                                <span>Rating: {collab.rating || 0}/5</span>
                                <span>{collab.projectsCompleted || 0} projects</span>
                            </div>

                            {/* Connect Button */}
                            <button
                                onClick={() => handleConnect(collab)}
                                className="w-full bg-primary hover:opacity-90 text-white py-2 rounded-lg font-bold transition-all"
                            >
                                Connect
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Connect Modal */}
            {showConnectModal && selectedCollaborator && (
                <div
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4"
                    onClick={(e) => e.target === e.currentTarget && setShowConnectModal(false)}
                >
                    <div className="bg-surface border border-border rounded-xl p-6 max-w-md w-full shadow-2xl animate-scale-in">
                        {connectionSent ? (
                            <>
                                <div className="flex justify-center mb-4">
                                    <div className="w-16 h-16 bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center">
                                        <span className="text-3xl">✓</span>
                                    </div>
                                </div>
                                <h2 className="text-xl font-bold text-center mb-2">Connection Request Sent!</h2>
                                <p className="text-center opacity-80 mb-6">
                                    Your connection request has been sent to <span className="font-semibold text-primary">{selectedCollaborator.name}</span>. They will be notified and can accept your request.
                                </p>
                                <button
                                    onClick={() => setShowConnectModal(false)}
                                    className="w-full bg-primary hover:opacity-90 text-white py-3 rounded-lg font-bold transition-all"
                                >
                                    Got it!
                                </button>
                            </>
                        ) : (
                            <>
                                <h2 className="text-xl font-bold mb-2">Connect with {selectedCollaborator.name}</h2>
                                <p className="opacity-70 text-sm mb-4">{selectedCollaborator.title}</p>

                                <div className="mb-4">
                                    <label className="block text-sm font-bold opacity-80 mb-2">
                                        Message (Optional)
                                    </label>
                                    <textarea
                                        value={connectMessage}
                                        onChange={(e) => setConnectMessage(e.target.value)}
                                        placeholder="Introduce yourself or describe why you'd like to connect..."
                                        rows={3}
                                        className="w-full bg-background border border-border rounded-lg p-3 focus:outline-none focus:border-primary transition-all"
                                    />
                                </div>

                                {selectedCollaborator.contactEmail && (
                                    <div className="mb-4 p-3 bg-background rounded-lg border border-border">
                                        <p className="text-xs font-bold opacity-60 mb-1">Contact Info</p>
                                        <a href={`mailto:${selectedCollaborator.contactEmail}`} className="text-primary hover:underline text-sm">
                                            {selectedCollaborator.contactEmail}
                                        </a>
                                    </div>
                                )}

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowConnectModal(false)}
                                        disabled={connecting}
                                        className="flex-1 py-2.5 border border-border rounded-lg font-bold hover:bg-background transition-all disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={submitConnection}
                                        disabled={connecting}
                                        className="flex-1 bg-primary hover:opacity-90 text-white py-2.5 rounded-lg font-bold transition-all disabled:opacity-50"
                                    >
                                        {connecting ? 'Sending...' : 'Send Request'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default FindCollaborators;
