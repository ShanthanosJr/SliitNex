import React, { useState, useEffect } from 'react';

const TaskManagement = ({ projectId, isMember }) => {
    const [tasks, setTasks] = useState([]);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchTasks();
    }, [projectId]);

    const fetchTasks = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/synergy/projects/${projectId}/tasks`);
            const data = await res.json();
            if (data.success) {
                setTasks(data.data || []);
            } else {
                console.error('Failed to fetch tasks:', data.message);
            }
        } catch (error) {
            console.error('Error fetching tasks:', error);
        }
    };

    const handleAddTask = async (e) => {
        e.preventDefault();

        if (!newTaskTitle.trim()) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const res = await fetch('http://localhost:5000/api/synergy/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: newTaskTitle, projectId })
            });
            const data = await res.json();

            if (data.success) {
                setTasks([data.data, ...tasks]);
                setNewTaskTitle('');
                setError(null);
            } else {
                setError(data.message || 'Failed to create task');
                console.error('Task creation failed:', data);
            }
        } catch (error) {
            setError('Failed to connect to server. Please check if the backend is running.');
            console.error('Error adding task:', error);
        } finally {
            setLoading(false);
        }
    };

    const completeTask = async (taskId) => {
        if (!isMember) {
            setError('Only project members can complete tasks');
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/api/synergy/tasks/${taskId}/complete`, {
                method: 'PATCH'
            });
            const data = await res.json();
            if (data.success) {
                setTasks(tasks.map(t => t._id === taskId ? data.data : t));
                setError(null);
            } else {
                setError(data.message || 'Failed to complete task');
            }
        } catch (error) {
            setError('Failed to connect to server. Please check if the backend is running.');
            console.error('Error completing task:', error);
        }
    };

    return (
        <div className="bg-surface border border-border rounded-xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-accent mb-6 flex items-center gap-2">
                📌 Task / Bounty Board
            </h2>

            {isMember && (
                <form onSubmit={handleAddTask} className="flex flex-col md:flex-row gap-3 mb-8 bg-background p-4 rounded-lg border border-border border-dashed">
                    <input
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="e.g. Design the database schema..."
                        className="flex-grow bg-surface border border-border p-3 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                    />
                    <button
                        type="submit"
                        disabled={loading || !newTaskTitle.trim()}
                        className="bg-primary hover:opacity-90 text-white px-8 py-3 rounded-lg font-bold transition-all whitespace-nowrap shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Adding...' : 'Add Task +'}
                    </button>
                </form>
            )}

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
                    <div className="flex items-start gap-2">
                        <span className="text-red-500 text-xl">⚠️</span>
                        <div>
                            <p className="text-red-500 font-bold">Error</p>
                            <p className="text-red-500 text-sm">{error}</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="space-y-4">
                {tasks.length === 0 ? (
                    <div className="text-center p-8 opacity-50 bg-background rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center">
                        <span className="text-4xl mb-3">📭</span>
                        <p className="font-bold">No tasks active right now.</p>
                        {isMember && <p className="text-sm mt-1">Start by adding a new task!</p>}
                    </div>
                ) : (
                    tasks.map(task => (
                        <div key={task._id} className={`flex flex-col sm:flex-row justify-between sm:items-center p-5 rounded-lg border ${task.status === 'completed' ? 'bg-background border-border/40 opacity-70' : 'bg-surface border-border hover:border-primary/50 shadow-sm'} transition-all gap-4`}>
                            <div className="flex items-center gap-3">
                                {task.status === 'completed' ? (
                                    <div className="min-w-6 h-6 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center text-xs">✓</div>
                                ) : (
                                    <div className="min-w-6 h-6 rounded-full border-2 border-border" />
                                )}
                                <span className={`font-bold text-lg ${task.status === 'completed' ? 'line-through opacity-80' : ''}`}>
                                    {task.title}
                                </span>
                            </div>
                            
                            {task.status === 'completed' ? (
                                <span className="text-green-500 font-bold text-sm bg-green-500/10 px-3 py-1 rounded-full uppercase tracking-wider w-max ml-9 sm:ml-0">
                                    Done
                                </span>
                            ) : !isMember ? (
                                <span className="text-xs px-3 py-1 border border-border text-text-muted rounded-md w-max ml-9 sm:ml-0 uppercase tracking-wider">
                                    Members only
                                </span>
                            ) : (
                                <button 
                                    onClick={() => completeTask(task._id)}
                                    className="text-sm px-4 py-2 bg-background border border-border hover:bg-green-500/10 hover:border-green-500 hover:text-green-500 rounded-md font-bold transition-colors w-max ml-9 sm:ml-0"
                                >
                                    Mark Complete
                                </button>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default TaskManagement;
