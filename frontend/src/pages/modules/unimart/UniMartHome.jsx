import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { getStaffDashboardPath, isPrivilegedUser } from '../../../utils/staffDashboard';

const UniMartHome = () => {
    const { user } = useSelector((state) => state.auth);
    const canAccessStaffDashboard = isPrivilegedUser(user);
    const staffDashboardPath = getStaffDashboardPath(user);

    const cards = [
        {
            icon: '🍔',
            title: 'Canteen & Food',
            description: 'Fresh food & beverages',
            path: '/unimart/food',
            color: 'from-orange-400/20 to-orange-600/20'
        },
        {
            icon: '📝',
            title: 'Stationery & Essentials',
            description: 'Books, pens, supplies',
            path: '/unimart/stationery',
            color: 'from-blue-400/20 to-blue-600/20'
        },
        {
            icon: '🖨️',
            title: 'Urgent Print Request',
            description: 'Quick printing service',
            path: '/unimart/print',
            color: 'from-purple-400/20 to-purple-600/20'
        },
        ...(canAccessStaffDashboard
            ? [{
                icon: '🧭',
                title: 'Staff Dashboard',
                description: 'Manage inventory and complaints',
                path: staffDashboardPath,
                color: 'from-emerald-400/20 to-emerald-600/20'
            }]
            : [])
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.2, delayChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.6 } }
    };

    return (
        <div className="min-h-screen bg-background text-text">
            {/* Header */}
            <div className="p-6 md:p-12 lg:p-24">
                <Link 
                    to="/" 
                    className="inline-flex items-center gap-2 text-primary hover:underline mb-8 font-bold"
                >
                    ← Back to Dashboard
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="mb-16"
                >
                    <h1 className="font-serif text-5xl md:text-6xl font-bold text-primary mb-4">
                        🛒 Uni-Mart
                    </h1>
                    <p className="text-text-secondary text-lg max-w-2xl">
                        All your campus essentials in one place. From quick snacks to last-minute prints, we've got you covered.
                    </p>
                </motion.div>

                {/* Cards Grid */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className={`grid grid-cols-1 md:grid-cols-2 ${cards.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-8`}
                >
                    {cards.map((card, idx) => (
                        <motion.div key={idx} variants={itemVariants}>
                            <Link to={card.path} className="block h-full">
                                <motion.div
                                    whileHover={{ y: -8 }}
                                    className={`bg-gradient-to-br ${card.color} border border-border rounded-xl p-8 text-center h-full cursor-pointer hover:shadow-strong transition-all`}
                                >
                                    <div className="text-6xl mb-4">{card.icon}</div>
                                    <h2 className="text-xl font-bold text-text mb-2">{card.title}</h2>
                                    <p className="text-text-secondary mb-4">{card.description}</p>
                                    <div className="flex items-center justify-center gap-2 text-primary font-bold">
                                        Explore <span>→</span>
                                    </div>
                                </motion.div>
                            </Link>
                        </motion.div>
                    ))}
                </motion.div>
            </div>

            {/* Info Section */}
            <motion.section
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="bg-soft-surface border-t border-border py-16 px-6 md:px-12 lg:px-24"
            >
                <div className="max-w-4xl">
                    <h2 className="text-3xl font-serif font-bold text-primary mb-8">How It Works</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div>
                            <div className="bg-primary text-background w-12 h-12 rounded-full flex items-center justify-center font-bold mb-4 text-lg">1</div>
                            <h3 className="font-bold text-text mb-2">Browse & Select</h3>
                            <p className="text-text-secondary">Explore our selection of food, stationery, or print services.</p>
                        </div>
                        <div>
                            <div className="bg-primary text-background w-12 h-12 rounded-full flex items-center justify-center font-bold mb-4 text-lg">2</div>
                            <h3 className="font-bold text-text mb-2">10-Minute Booking</h3>
                            <p className="text-text-secondary">Reserve your items for 10 minutes with instant confirmation.</p>
                        </div>
                        <div>
                            <div className="bg-primary text-background w-12 h-12 rounded-full flex items-center justify-center font-bold mb-4 text-lg">3</div>
                            <h3 className="font-bold text-text mb-2">Pick Up & Pay</h3>
                            <p className="text-text-secondary">Collect at pickup point and make payment on arrival.</p>
                        </div>
                    </div>
                </div>
            </motion.section>
        </div>
    );
};

export default UniMartHome;
