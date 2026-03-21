import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const Dashboard = () => {
    const { user } = useSelector((state) => state.auth);

    const modules = [
        { title: 'Uni-Mart', path: '/unimart', description: 'Campus inventory & urgent print lock', icon: '🛒' },
        { title: 'Campus Marketplace', path: '/marketplace', description: 'Buy & sell with trust scores', icon: '🏷️' },
        { title: 'Project Synergy', path: '/synergy', description: 'Skill matching & coding bounties', icon: '💻' },
        { title: 'Soul-Sync', path: '/soulsync', description: 'Interest-based networking & incognito chat', icon: '🤝' },
    ];

    return (
        <div className="animate-fade-in">
            <header className="mb-10 text-center">
                <h1 className="text-4xl font-black text-primary mb-2">Welcome, {user?.firstName}!</h1>
                <p className="text-lg opacity-80">Explore the SLIITNEX Ecosystem</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {modules.map((mod, idx) => (
                    <Link
                        key={idx}
                        to={mod.path}
                        className="group block p-6 bg-surface border border-border rounded-xl hover:border-primary hover:shadow-lg transition-all transform hover:-translate-y-1"
                    >
                        <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{mod.icon}</div>
                        <h2 className="text-xl font-bold mb-2 text-primary">{mod.title}</h2>
                        <p className="text-sm opacity-70">{mod.description}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
