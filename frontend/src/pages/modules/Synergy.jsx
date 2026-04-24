import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProjectList from '../../components/synergy/ProjectList';
import ProjectForm from '../../components/synergy/ProjectForm';
import synergyLogo from '../../assets/synergy.jpeg';

const API_BASE_URL = 'http://localhost:5000/api/synergy';

const Synergy = () => {
    const [showForm, setShowForm] = useState(false);
    const [newProject, setNewProject] = useState(null);
    const [stats, setStats] = useState({
        projects: 0,
        bounties: 0,
        collaborators: 0,
        skills: 0
    });
    const [loadingStats, setLoadingStats] = useState(true);
    const [openBounties, setOpenBounties] = useState([]);
    const [loadingBounties, setLoadingBounties] = useState(true);

    useEffect(() => {
        fetchStats();
        fetchOpenBounties();
    }, []);

    const fetchOpenBounties = async () => {
        try {
            setLoadingBounties(true);
            const res = await fetch(`${API_BASE_URL}/bounties?status=open`);
            const data = await res.json();
            if (data.success) {
                setOpenBounties(data.data?.slice(0, 4) || []); // Show only first 4
            }
        } catch (err) {
            console.error('Error fetching bounties:', err);
        } finally {
            setLoadingBounties(false);
        }
    };

    const fetchStats = async () => {
        try {
            setLoadingStats(true);
            const [projectsRes, bountiesRes, collaboratorsRes, skillsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/projects`),
                fetch(`${API_BASE_URL}/bounties`),
                fetch(`${API_BASE_URL}/collaborators`),
                fetch(`${API_BASE_URL}/collaborators/skills`)
            ]);

            const [projectsData, bountiesData, collaboratorsData, skillsData] = await Promise.all([
                projectsRes.json(),
                bountiesRes.json(),
                collaboratorsRes.json(),
                skillsRes.json()
            ]);

            setStats({
                projects: projectsData.success ? (projectsData.data?.length || 0) : 0,
                bounties: bountiesData.success ? (bountiesData.data?.filter(b => b.status === 'open')?.length || 0) : 0,
                collaborators: collaboratorsData.success ? (collaboratorsData.data?.length || 0) : 0,
                skills: skillsData.success ? (skillsData.data?.length || 0) : 0
            });
        } catch (err) {
            console.error('Error fetching stats:', err);
        } finally {
            setLoadingStats(false);
        }
    };

    const handleProjectCreated = (project) => {
        setNewProject(project);
        fetchStats(); // Refresh stats after creating a project
    };

    return (
        <div className="animate-fade-in p-6 bg-surface border border-border rounded-xl">
            <Link to="/" className="text-primary hover:underline font-bold mb-6 inline-block">
                &larr; Back to Dashboard
            </Link>

            {/* Header Section with Logo */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-border pb-6 gap-4">
                <div className="flex items-center gap-4">
                    <img
                        src={synergyLogo}
                        alt="Project Synergy"
                        className="w-16 h-16 rounded-xl object-cover border border-border shadow-md"
                    />
                    <div>
                        <h1 className="text-3xl font-black text-accent mb-2">
                            Project Synergy & Dev-Finder
                        </h1>
                        <p className="opacity-80">
                            Discover projects, join teams, contribute to bounties, and collaborate with fellow SLIIT students.
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className={`px-6 py-2.5 rounded-lg font-bold transition-all shadow-lg min-w-[160px] ${
                        showForm
                            ? 'bg-red-500/10 border border-red-500 text-red-500 hover:bg-red-500/20'
                            : 'bg-primary hover:opacity-90 text-white'
                    }`}
                >
                    {showForm ? 'Cancel' : '+ Create Project'}
                </button>
            </div>

            {/* Stats Section */}
            {!showForm && (
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-background border border-border rounded-lg p-4 text-center">
                        <div className="text-2xl font-black text-primary">
                            {loadingStats ? '...' : stats.projects}
                        </div>
                        <div className="text-sm opacity-60">Active Projects</div>
                    </div>
                    {/* <div className="bg-background border border-border rounded-lg p-4 text-center">
                        <div className="text-2xl font-black text-green-500">
                            {loadingStats ? '...' : stats.skills}
                        </div>
                        <div className="text-sm opacity-60">Skills Listed</div>
                    </div> */}
                    <div className="bg-background border border-border rounded-lg p-4 text-center">
                        <div className="text-2xl font-black text-yellow-500">
                            {loadingStats ? '...' : stats.bounties}
                        </div>
                        <div className="text-sm opacity-60">Open Bounties</div>
                    </div>
                    {/* <div className="bg-background border border-border rounded-lg p-4 text-center">
                        <div className="text-2xl font-black text-purple-500">
                            {loadingStats ? '...' : stats.collaborators}
                        </div>
                        <div className="text-sm opacity-60">Collaborators</div>
                    </div> */}
                </div>
            )}

            {/* Quick Links */}
            {!showForm && (
                <div className="flex flex-wrap gap-3 mb-6">
                    <Link
                        to="/synergy/my-projects"
                        className="px-4 py-2 bg-background border border-border rounded-lg hover:border-primary transition-all text-sm font-bold"
                    >
                        My Projects
                    </Link>
                    <Link
                        to="/synergy/bounties"
                        className="px-4 py-2 bg-background border border-border rounded-lg hover:border-primary transition-all text-sm font-bold"
                    >
                        Bounty Board
                    </Link>
                    {/* <Link
                        to="/synergy/collaborators"
                        className="px-4 py-2 bg-background border border-border rounded-lg hover:border-primary transition-all text-sm font-bold"
                    >
                        Find Collaborators
                    </Link>
                    <Link
                        to="/synergy/history"
                        className="px-4 py-2 bg-background border border-border rounded-lg hover:border-primary transition-all text-sm font-bold"
                    >
                        History
                    </Link> */}
                </div>
            )}

            {/* Main Content */}
            {showForm ? (
                <ProjectForm
                    onSuccess={() => setShowForm(false)}
                    onProjectCreated={handleProjectCreated}
                />
            ) : (
                <div className="space-y-8">
                   

                    {/* Active Projects Section */}
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-accent">Active Projects</h2>
                            <Link
                                to="/synergy/my-projects"
                                className="text-primary text-sm font-bold hover:underline"
                            >
                                View All &rarr;
                            </Link>
                        </div>
                        <ProjectList newProject={newProject} limit={4} />
                    </div>
                </div>
            )}

            {/* Footer Info */}
            {!showForm && (
                <div className="mt-8 pt-6 border-t border-border text-center">
                    <p className="text-sm opacity-50">
                        Connect with fellow SLIIT students and build amazing projects together.
                    </p>
                </div>
            )}
        </div>
    );
};

export default Synergy;
