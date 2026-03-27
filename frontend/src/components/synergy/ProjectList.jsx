import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import ProjectCard from './ProjectCard';
import { availableSkills } from './mockData';

const API_BASE_URL = 'http://localhost:5000/api/synergy';

const ProjectList = ({ newProject, onRefresh, limit }) => {
    const [projects, setProjects] = useState([]);
    const [appliedProjectIds, setAppliedProjectIds] = useState(new Set());
    const [filterSkill, setFilterSkill] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useSelector((state) => state.auth);

    // Fetch projects from API
    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError(null);
            let url = `${API_BASE_URL}/projects`;
            if (filterSkill) {
                url += `?skills=${encodeURIComponent(filterSkill)}`;
            }
            const response = await fetch(url);
            const data = await response.json();
            if (data.success) {
                setProjects(data.data || []);
            } else {
                setError(data.message || 'Failed to load projects');
            }

            const applicationsRes = await fetch(`${API_BASE_URL}/applications/my`, {
                headers: {
                    'x-test-user-id': user?._id || '',
                    'x-test-user-name': user?.name || user?.firstName || '',
                    'x-test-user-email': user?.email || ''
                }
            });
            const applicationsData = await applicationsRes.json();
            if (applicationsData.success) {
                const ids = new Set(
                    (applicationsData.data || [])
                    .filter((application) => application.status === 'pending')
                    .map((application) => {
                        const projectId = typeof application.project === 'string'
                            ? application.project
                            : application.project?._id;
                        return projectId;
                    }).filter(Boolean)
                );
                setAppliedProjectIds(ids);
            }
        } catch (err) {
            setError('Failed to connect to server');
            console.error('Error fetching projects:', err);
        } finally {
            setLoading(false);
        }
    };

    // Initialize with API data
    useEffect(() => {
        fetchProjects();
    }, [filterSkill]);

    // Refresh when new project is created
    useEffect(() => {
        if (newProject) {
            fetchProjects();
        }
    }, [newProject]);

    // Filter projects based on search query (client-side)
    const filteredProjects = projects.filter(project => {
        const matchesSearch = !searchQuery ||
            project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            project.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
    });

    // Apply limit if provided
    const displayedProjects = limit ? filteredProjects.slice(0, limit) : filteredProjects;

    return (
        <div>
            {/* Filters Section - hide when limit is set (compact mode) */}
            {!limit && (
                <div className="bg-surface border border-border rounded-xl p-4 mb-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search Input */}
                        <div className="flex-grow">
                            <label className="block text-xs font-bold opacity-60 mb-2 uppercase tracking-wider">
                                Search Projects
                            </label>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by title or description..."
                                className="w-full bg-background border border-border rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all"
                            />
                        </div>

                        {/* Skill Filter */}
                        <div className="md:w-48">
                            <label className="block text-xs font-bold opacity-60 mb-2 uppercase tracking-wider">
                                Filter by Skill
                            </label>
                            <select
                                value={filterSkill}
                                onChange={(e) => setFilterSkill(e.target.value)}
                                className="w-full bg-background border border-border rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all"
                            >
                                <option value="">All Skills</option>
                                {availableSkills.map(skill => (
                                    <option key={skill} value={skill}>{skill}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Active Filters Display */}
                    {(filterSkill || searchQuery) && (
                        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
                            <span className="text-xs opacity-60">Active filters:</span>
                            {searchQuery && (
                                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded flex items-center gap-1">
                                    "{searchQuery}"
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="hover:opacity-70"
                                    >
                                        ×
                                    </button>
                                </span>
                            )}
                            {filterSkill && (
                                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded flex items-center gap-1">
                                    {filterSkill}
                                    <button
                                        onClick={() => setFilterSkill('')}
                                        className="hover:opacity-70"
                                    >
                                        ×
                                    </button>
                                </span>
                            )}
                            <button
                                onClick={() => {
                                    setSearchQuery('');
                                    setFilterSkill('');
                                }}
                                className="text-xs text-red-500 hover:text-red-400 ml-2"
                            >
                                Clear all
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Results Header - hide when limit is set */}
            {!limit && (
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">
                        Available Projects
                    </h2>
                    <span className="text-sm opacity-60">
                        {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''} found
                    </span>
                </div>
            )}

            {/* Projects Grid */}
            {loading ? (
                <div className="text-center py-12">
                    <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="opacity-60">Loading projects...</p>
                </div>
            ) : error ? (
                <div className="bg-red-500/10 border border-red-500/30 p-8 text-center rounded-xl">
                    <p className="text-red-500 mb-2">{error}</p>
                    <button onClick={fetchProjects} className="text-primary hover:underline">Try again</button>
                </div>
            ) : displayedProjects.length === 0 ? (
                <div className="bg-background border border-border p-8 text-center rounded-xl">
                    <span className="text-4xl block mb-3">🔍</span>
                    <p className="opacity-60 mb-2 font-bold text-lg">No projects found</p>
                    <p className="opacity-50 text-sm">
                        {filterSkill || searchQuery
                            ? 'Try adjusting your search or filter criteria.'
                            : 'Be the first to create a project!'
                        }
                    </p>
                </div>
            ) : (
                <div className={`grid grid-cols-1 ${limit ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'} gap-6`}>
                    {displayedProjects.map(project => (
                        <ProjectCard
                            key={project._id || project.id}
                            project={project}
                            initiallyApplied={appliedProjectIds.has(project._id || project.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProjectList;
