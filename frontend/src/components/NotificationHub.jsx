import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications } from '../hooks/useNotifications';

const NotificationHub = ({ onItemSelect }) => {
    const { items, unreadCount, markAsReadRemote, markAllReadRemote, clearAllRemote, handleMarkRead } = useNotifications();
    const navigate = useNavigate();

    const formatTime = (date) => {
        const now = new Date();
        const past = new Date(date);
        const diffInSeconds = Math.floor((now - past) / 1000);
        
        if (diffInSeconds < 60) return 'Just now';
        
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours}h ago`;
        
        const diffInDays = Math.floor(diffInHours / 24);
        return `${diffInDays}d ago`;
    };

    const getModuleIcon = (module) => {
        switch (module) {
            case 'Soul-Sync':
                return (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                    </div>
                );
            case 'Uni-Mart':
                return (
                    <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                    </div>
                );
            case 'Marketplace':
                return (
                    <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                );
            default:
                return (
                    <div className="w-8 h-8 rounded-full bg-text-muted/10 flex items-center justify-center text-text-muted">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                );
        }
    };

    const handleClick = (notif) => {
        if (!notif.read) {
            markAsReadRemote(notif._id);
            handleMarkRead(notif._id);
        }
        
        if (notif.targetUrl) {
            navigate(notif.targetUrl);
        } else if (onItemSelect) {
            onItemSelect(notif);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-4 w-[380px] bg-surface/90 backdrop-blur-xl border border-divider/30 rounded-3xl shadow-2xl overflow-hidden z-50 origin-top-right ring-1 ring-black/5"
        >
            {/* Header */}
            <div className="px-6 py-5 border-b border-divider/20 bg-surface/50 backdrop-blur-md sticky top-0 z-10 flex justify-between items-center">
                <div>
                    <h3 className="font-serif text-xl text-primary font-medium tracking-tight">Notifications</h3>
                    <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold mt-1">
                        {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
                    </p>
                </div>
                <div className="flex gap-2">
                    {unreadCount > 0 && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); markAllReadRemote(); }}
                            className="p-2 rounded-xl hover:bg-soft-surface text-primary transition-all duration-300 group"
                            title="Mark all as read"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </button>
                    )}
                    <button 
                        onClick={(e) => { e.stopPropagation(); clearAllRemote(); }}
                        className="p-2 rounded-xl hover:bg-soft-surface text-text-muted hover:text-primary transition-all duration-300"
                        title="Clear all"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Notification List */}
            <div className="max-h-[450px] overflow-y-auto overflow-x-hidden custom-scrollbar py-2">
                <AnimatePresence mode="popLayout">
                    {items.length > 0 ? (
                        items.map((notif, index) => (
                            <motion.div
                                key={notif._id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ delay: index * 0.05 }}
                                onClick={() => handleClick(notif)}
                                className={`group px-6 py-4 cursor-pointer transition-all duration-300 relative hover:bg-soft-surface/50 ${!notif.read ? 'bg-primary/[0.02]' : ''}`}
                            >
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0 mt-1">
                                        {getModuleIcon(notif.module)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start gap-2 mb-1">
                                            <h4 className={`text-sm tracking-tight truncate leading-snug ${!notif.read ? 'text-primary font-semibold' : 'text-text font-medium'}`}>
                                                {notif.title}
                                            </h4>
                                            <span className="text-[10px] text-text-muted whitespace-nowrap mt-0.5 font-medium uppercase tracking-tighter">
                                                {formatTime(notif.createdAt)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-text-secondary leading-relaxed line-clamp-2">
                                            {notif.message}
                                        </p>
                                    </div>
                                    {!notif.read && (
                                        <div className="absolute left-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
                                    )}
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="px-6 py-16 text-center"
                        >
                            <div className="w-16 h-16 rounded-3xl bg-soft-surface flex items-center justify-center mx-auto mb-4 text-text-muted/30">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                </svg>
                            </div>
                            <h4 className="font-serif text-lg text-text-muted font-light">Your pulse is quiet</h4>
                            <p className="text-sm text-text-muted/60 mt-1">New notifications will appear here</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-soft-surface/30 border-t border-divider/10 text-center">
                <button 
                    onClick={() => navigate('/soulsync/profile')}
                    className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-muted hover:text-primary transition-colors"
                >
                    Notification Settings
                </button>
            </div>
        </motion.div>
    );
};

export default NotificationHub;
