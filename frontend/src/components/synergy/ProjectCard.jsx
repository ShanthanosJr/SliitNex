import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { formatDate, getStatusColor } from './mockData';
import ApplicationModal from './ApplicationModal';

const ProjectCard = ({ project, initiallyApplied = false }) => {
    const [showModal, setShowModal] = useState(false);
    const [showTasks, setShowTasks] = useState(false);
    const [hasApplied, setHasApplied] = useState(initiallyApplied);
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);

    // Get current members count from either currentMembers or members array
    const currentMembers = project.currentMembers || (project.members ? project.members.length : 1);
    const projectId = project._id || project.id;
    const isDeadlinePassed = project.deadline
        ? new Date(project.deadline).setHours(23, 59, 59, 999) < Date.now()
        : false;

    const handleApply = () => {
        if (isDeadlinePassed) return;
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
    };

    const handleApplicationSubmitted = () => {
        setHasApplied(true);
    };

    const handleViewDetails = () => {
        navigate(`/synergy/project/${projectId}`);
    };

    // Calculate days until deadline
    const getDaysRemaining = () => {
        if (!project.deadline) return null;
        const deadline = new Date(project.deadline);
        const today = new Date();
        const diffTime = deadline - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const daysRemaining = getDaysRemaining();

    // Check if current user is the owner or member
    // Handle both cases: creator as string ID or creator as populated object
    const creatorId = typeof project.creator === 'string' ? project.creator : project.creator?._id;
    const isOwner = creatorId === user?._id;
    const isMember = project.members?.some(m => {
        const memberId = typeof m === 'string' ? m : m._id;
        return memberId === user?._id;
    });

    return (
        <>
            <div className="bg-background border border-border rounded-xl p-5 hover:border-primary/50 transition-all flex flex-col h-full group shadow-sm hover:shadow-md">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-3">
                    <h3
                        className="text-lg md:text-xl font-bold group-hover:text-primary transition-colors cursor-pointer flex-1"
                        onClick={handleViewDetails}
                    >
                        {project.title}
                    </h3>
                    {daysRemaining !== null && (
                        <span className={`text-xs font-bold px-2 py-1 rounded flex-shrink-0 ${
                            daysRemaining <= 7
                                ? 'bg-red-500/10 text-red-500'
                                : daysRemaining <= 14
                                ? 'bg-yellow-500/10 text-yellow-500'
                                : 'bg-green-500/10 text-green-500'
                        }`}>
                            {daysRemaining > 0 ? `${daysRemaining} days left` : 'Deadline passed'}
                        </span>
                    )}
                </div>

                {/* Description */}
                <p className="opacity-80 text-sm mb-4 line-clamp-3">
                    {project.description}
                </p>

                {/* Skills */}
                <div className="flex flex-wrap gap-2 mb-4">
                    {project.requiredSkills?.map((skill, index) => (
                        <span
                            key={index}
                            className="bg-primary/10 text-primary border border-primary/20 px-2 py-1 rounded text-xs font-medium"
                        >
                            {skill}
                        </span>
                    ))}
                </div>

                {/* Project Info */}
                <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                    {project.deadline && (
                        <div className="flex items-center gap-2 opacity-70">
                            <span>📅</span>
                            <span>Deadline: {formatDate(project.deadline)}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-2 opacity-70">
                        <span>👥</span>
                        <span>Team: {currentMembers}/{project.teamSize}</span>
                    </div>
                </div>

                {/* Team Progress Bar */}
                <div className="mb-4">
                    <div className="flex justify-between text-xs opacity-60 mb-1">
                        <span>Team Progress</span>
                        <span>{Math.round((currentMembers / project.teamSize) * 100)}%</span>
                    </div>
                    <div className="bg-border h-2 rounded-full overflow-hidden">
                        <div
                            className="bg-primary h-full transition-all"
                            style={{ width: `${Math.min(100, (currentMembers / project.teamSize) * 100)}%` }}
                        />
                    </div>
                </div>

                {/* Tasks/Bounty Section */}
                <div className="mb-4">
                    <button
                        onClick={() => setShowTasks(!showTasks)}
                        className="flex items-center justify-between w-full text-sm font-bold opacity-80 hover:opacity-100 transition-opacity py-2"
                    >
                        <span>Tasks/Bounties ({project.tasks?.length || 0})</span>
                        <span className="text-lg">{showTasks ? '−' : '+'}</span>
                    </button>

                    {showTasks && project.tasks && project.tasks.length > 0 && (
                        <div className="mt-2 space-y-2 animate-fade-in">
                            {project.tasks.map((task) => (
                                <div
                                    key={task._id || task.id}
                                    className="bg-surface border border-border rounded-lg p-3 text-sm"
                                >
                                    <div className="flex justify-between items-start gap-2 mb-2">
                                        <span className="font-medium">{task.title}</span>
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getStatusColor(task.status)}`}>
                                            {task.status}
                                        </span>
                                    </div>
                                    <div className="text-xs opacity-60 flex items-center gap-1">
                                        <span>👤</span>
                                        <span>{task.assignedTo || 'Unassigned'}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {showTasks && (!project.tasks || project.tasks.length === 0) && (
                        <div className="mt-2 text-sm opacity-50 text-center py-3 bg-surface rounded-lg border border-dashed border-border">
                            No tasks available yet
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="mt-auto pt-4 border-t border-border border-dashed flex gap-2">
                    <button
                        onClick={handleViewDetails}
                        className="flex-1 py-2.5 rounded-lg font-bold transition-all bg-surface border border-border hover:border-primary"
                    >
                        View Details
                    </button>
                    {!isOwner && !isMember && (
                        <button
                            onClick={handleApply}
                            disabled={currentMembers >= project.teamSize || hasApplied || isDeadlinePassed}
                            className={`flex-1 py-2.5 rounded-lg font-bold transition-all ${
                                (currentMembers >= project.teamSize || hasApplied || isDeadlinePassed)
                                    ? 'bg-gray-500/20 text-gray-400 cursor-not-allowed'
                                    : 'bg-primary hover:opacity-90 text-white shadow-sm hover:shadow-md'
                            }`}
                        >
                            {isDeadlinePassed ? 'Deadline Passed' : currentMembers >= project.teamSize ? 'Team Full' : hasApplied ? 'Applied' : 'Apply'}
                        </button>
                    )}
                    {isOwner && (
                        <button
                            onClick={handleViewDetails}
                            className="flex-1 py-2.5 rounded-lg font-bold transition-all bg-green-500/10 text-green-500 border border-green-500"
                        >
                            Manage
                        </button>
                    )}
                    {isMember && !isOwner && (
                        <button
                            className="flex-1 py-2.5 rounded-lg font-bold bg-blue-500/10 text-blue-500 border border-blue-500 cursor-default"
                        >
                            Member
                        </button>
                    )}
                </div>
            </div>

            {/* Application Modal */}
            {showModal && (
                <ApplicationModal
                    projectId={projectId}
                    projectTitle={project.title}
                    onClose={handleCloseModal}
                    onSubmitted={handleApplicationSubmitted}
                />
            )}
        </>
    );
};

export default ProjectCard;
