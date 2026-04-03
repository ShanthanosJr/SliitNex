import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import { switchUser, logout } from '../redux/slices/authSlice';
import NotificationHub from './NotificationHub';
import Badge from './Badge';
import { useNotifications } from '../hooks/useNotifications';

const Navbar = () => {
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    const dropdownTimeoutRef = useRef(null);
    const mobileMenuRef = useRef(null);

    const { user, isAuthenticated, users } = useSelector((state) => state.auth);
    const { unreadCount } = useSelector((state) => state.notifications);
    const { score } = useSelector((state) => state.reputation);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    
    const handleTestUserChange = (e) => {
        dispatch(switchUser(e.target.value));
        setShowProfileMenu(false);
        setShowMobileMenu(false);
    };


    // Module definitions with their dropdown content
    const modules = [
        {
            name: 'Uni-Mart',
            path: '/unimart',
            dropdown: [
                { label: 'Overview', path: '/unimart', description: 'Browse all services' },
                { label: 'Canteen & Food', path: '/unimart/food', description: 'Order meals & snacks' },
                { label: 'Stationery & Essentials', path: '/unimart/stationery', description: 'Study materials & supplies' },
                { label: 'Urgent Print Requests', path: '/unimart/print', description: 'Quick printing services' }
            ]
        },
        {
            name: 'Campus Marketplace',
            path: '/marketplace',
            dropdown: [
                { label: 'Browse Listings', path: '/marketplace', description: 'Find items for sale' },
                { label: 'Sell an Item', path: '/marketplace', description: 'List your items' },
                { label: 'My Listings', path: '/marketplace', description: 'Manage your sales' },
                { label: 'Trust & Reviews', path: '/marketplace', description: 'View seller ratings' }
            ]
        },
        {
            name: 'Project Synergy',
            path: '/synergy',
            dropdown: [
                // { label: 'Find Collaborators', path: '/synergy/collaborators', description: 'Connect with project partners' },
                { label: 'Post a Bounty', path: '/synergy/bounties', description: 'Offer project opportunities' },
                { label: 'My Projects', path: '/synergy/my-projects', description: 'Track your collaborations' },
                { label: 'Contracts & History', path: '/synergy/history', description: 'View completed work' }
            ]
        },
        {
            name: 'Soul-Sync',
            path: '/soulsync',
            dropdown: [
                { label: 'Find Matches', path: '/soulsync/discover', description: 'Discover new connections' },
                { label: 'Connections', path: '/soulsync/connections', description: 'Manage your network' },
                { label: 'Chat Feed', path: '/soulsync/chat', description: 'View your chats' },
                { label: 'Nexia', path: '/soulsync/nexia', description: 'Your AI campus companion ✦' },
                { label: 'Profile', path: '/soulsync/profile', description: 'Edit your profile' },
            ]
        }
    ];

    const handleMouseEnter = (moduleName) => {
        if (dropdownTimeoutRef.current) {
            clearTimeout(dropdownTimeoutRef.current);
        }
        setActiveDropdown(moduleName);
    };

    const handleMouseLeave = () => {
        dropdownTimeoutRef.current = setTimeout(() => {
            setActiveDropdown(null);
        }, 150);
    };

    const handleDropdownMouseEnter = () => {
        if (dropdownTimeoutRef.current) {
            clearTimeout(dropdownTimeoutRef.current);
        }
    };

    const handleDropdownMouseLeave = () => {
        dropdownTimeoutRef.current = setTimeout(() => {
            setActiveDropdown(null);
        }, 150);
    };

    // Close mobile menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
                setShowMobileMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Close dropdowns when route changes
    useEffect(() => {
        setActiveDropdown(null);
        setShowNotifications(false);
        setShowProfileMenu(false);
        setShowMobileMenu(false);
    }, [location]);

    return (
        <>
            <nav className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-xl border-b border-divider/30 shadow-lg transition-all duration-300">
                <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
                    <div className="flex justify-between items-center h-20">

                        {/* Logo */}
                        <div className="flex-shrink-0">
                            <Link to="/" className="flex items-center space-x-3 group">
                                <div className="font-serif text-3xl font-light text-primary tracking-tight group-hover:text-primary/80 transition-colors duration-300">
                                    SLIITNEX
                                </div>
                            </Link>
                        </div>

                        {/* Desktop Navigation - Modules */}
                        <div className="hidden md:flex items-center space-x-10">
                            {modules.map((module) => (
                                <div
                                    key={module.name}
                                    className="relative"
                                    onMouseEnter={() => handleMouseEnter(module.name)}
                                    onMouseLeave={handleMouseLeave}
                                >
                                    <Link
                                        to={module.path}
                                        className={`font-serif text-base font-medium tracking-wide uppercase transition-all duration-300 ${location.pathname.startsWith(module.path)
                                            ? 'text-primary'
                                            : 'text-text-secondary hover:text-text'
                                            }`}
                                    >
                                        {module.name}
                                    </Link>

                                    {/* Dropdown */}
                                    {activeDropdown === module.name && (
                                        <div
                                            className="absolute top-full left-1/2 transform -translate-x-1/2 mt-3 w-72 bg-surface/95 backdrop-blur-xl border border-divider/30 rounded-3xl shadow-2xl py-6 px-8 z-50"
                                            onMouseEnter={handleDropdownMouseEnter}
                                            onMouseLeave={handleDropdownMouseLeave}
                                        >
                                            <h3 className="font-serif text-xl text-primary mb-4 font-light">{module.name}</h3>
                                            <div className="space-y-3">
                                                {module.dropdown.map((item, index) => (
                                                    <Link
                                                        key={index}
                                                        to={item.path}
                                                        className="block group"
                                                    >
                                                        <div className="text-base font-medium text-text group-hover:text-primary transition-colors duration-300">
                                                            {item.label}
                                                        </div>
                                                        <div className="text-sm text-text-muted group-hover:text-text-secondary transition-colors duration-300 mt-1">
                                                            {item.description}
                                                        </div>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Right Side - Notifications & Profile/Auth */}
                        <div className="flex items-center space-x-6">

                            {/* Notifications */}
                            {isAuthenticated && (
                                <div className="relative">
                                    <button
                                        onClick={() => setShowNotifications(!showNotifications)}
                                        className="p-2 rounded-full hover:bg-soft-surface transition-colors relative text-text-secondary hover:text-text"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                        </svg>
                                        {unreadCount > 0 && (
                                            <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-background transform translate-x-1/2 -translate-y-1/2 bg-primary rounded-full min-w-[18px] h-[18px]">
                                                {unreadCount > 99 ? '99+' : unreadCount}
                                            </span>
                                        )}
                                    </button>

                                    {showNotifications && (
                                        <div className="absolute right-0 top-full mt-2 w-80 z-50">
                                            <NotificationHub />
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Trust Score & Badge */}
                            {isAuthenticated && (
                                <div className="hidden sm:flex items-center gap-3 px-4 py-2 border border-divider/40 rounded-full text-sm font-medium hover:border-primary/50 transition-all duration-300 cursor-help bg-surface/40 backdrop-blur-md shadow-sm"
                                    title="Your trust score is calculated based on your activity and community feedback">
                                    <div className="flex items-center">
                                        <span className="font-serif text-primary mr-2 text-lg">T</span>
                                        <span className="font-semibold text-text-secondary">{score || 100}</span>
                                    </div>
                                    <Badge score={score} size="sm" />
                                </div>
                            )}

                            {/* Profile/Auth */}
                            {isAuthenticated ? (
                                <div className="relative">
                                    <button
                                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                                        className="flex items-center space-x-2 p-1 rounded-full hover:bg-soft-surface transition-colors"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-soft-surface flex items-center justify-center overflow-hidden">
                                            {user?.profilePicture ? (
                                                <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="font-serif text-sm text-primary">
                                                    {user?.firstName?.[0] || 'U'}
                                                </span>
                                            )}
                                        </div>
                                    </button>

                                    {showProfileMenu && (
                                        <div className="absolute right-0 top-full mt-3 w-56 bg-surface/95 backdrop-blur-xl border border-divider/30 rounded-3xl shadow-2xl py-4 z-50">
                                            <div className="px-6 py-3 border-b border-divider/30 mb-3">
                                                <div className="font-serif text-lg text-primary font-light">{user?.firstName} {user?.lastName}</div>
                                                <div className="flex items-center justify-between mt-2">
                                                    <div className="text-sm text-text-muted">Trust: <span className="text-primary font-semibold">{score || 100}</span></div>
                                                    <Badge score={score} size="sm" />
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="px-6 py-3 border-b border-divider/30 mb-2">
                                                    <label htmlFor="test-user-switcher" className="block text-[11px] uppercase tracking-widest text-text-muted mb-2 font-bold">
                                                        Test User
                                                    </label>
                                                    <select
                                                        id="test-user-switcher"
                                                        value={user?._id || ''}
                                                        onChange={handleTestUserChange}
                                                        className="w-full bg-transparent border border-divider/50 rounded-xl px-3 py-2 text-sm text-text-secondary focus:outline-none focus:border-primary"
                                                    >
                                                        {users.map((testUser) => (
                                                            <option key={testUser._id} value={testUser._id} className="bg-surface text-text">
                                                                {testUser.firstName} {testUser.lastName}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <Link
                                                    to="/soulsync/profile"
                                                    className="block px-6 py-3 text-base text-text-secondary hover:text-text hover:bg-soft-surface/80 transition-all duration-300"
                                                >
                                                    View Profile
                                                </Link>
                                                <Link
                                                    to="/soulsync/connections"
                                                    className="block px-6 py-3 text-base text-text-secondary hover:text-text hover:bg-soft-surface/80 transition-all duration-300"
                                                >
                                                    Connections
                                                </Link>
                                                <Link
                                                    to="/"
                                                    className="block px-6 py-3 text-base text-text-secondary hover:text-text hover:bg-soft-surface/80 transition-all duration-300"
                                                >
                                                    Settings
                                                </Link>
                                                <button
                                                    onClick={handleLogout}
                                                    className="block w-full text-left px-6 py-3 text-base text-text-secondary hover:text-text hover:bg-soft-surface/80 transition-all duration-300"
                                                >
                                                    Logout
                                                </button>
                                            </div>
                                            <div className="space-y-1">
                                                <Link
                                                    to="/soulsync/profile"
                                                    className="block px-6 py-3 text-base text-text-secondary hover:text-text hover:bg-soft-surface/80 transition-all duration-300"
                                                >
                                                    View Profile
                                                </Link>
                                                <Link
                                                    to="/soulsync/connections"
                                                    className="block px-6 py-3 text-base text-text-secondary hover:text-text hover:bg-soft-surface/80 transition-all duration-300"
                                                >
                                                    Connections
                                                </Link>
                                                <Link
                                                    to="/"
                                                    className="block px-6 py-3 text-base text-text-secondary hover:text-text hover:bg-soft-surface/80 transition-all duration-300"
                                                >
                                                    Settings
                                                </Link>
                                                <button
                                                    onClick={handleLogout}
                                                    className="block w-full text-left px-6 py-3 text-base text-text-secondary hover:text-text hover:bg-soft-surface/80 transition-all duration-300"
                                                >
                                                    Logout
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="flex items-center space-x-3">
                                    <Link
                                        to="/login"
                                        className="px-4 py-2 border border-divider text-text-secondary rounded-xl hover:border-text hover:text-text transition-colors text-sm font-medium"
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        to="/login"
                                        className="px-4 py-2 bg-primary text-background rounded-xl hover:bg-primary/90 transition-colors text-sm font-medium"
                                    >
                                        Register
                                    </Link>
                                </div>
                            )}

                            {/* Mobile Menu Button */}
                            <button
                                onClick={() => setShowMobileMenu(!showMobileMenu)}
                                className="md:hidden p-2 rounded-lg hover:bg-soft-surface transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {showMobileMenu && (
                    <div ref={mobileMenuRef} className="md:hidden bg-surface/95 backdrop-blur-xl border-t border-divider/30 shadow-lg">
                        <div className="px-6 py-6 space-y-6">
                            {/* Mobile Modules */}
                            <div className="space-y-4">
                                <h3 className="font-serif text-lg text-primary uppercase tracking-wide font-light">Modules</h3>
                                {modules.map((module) => (
                                    <div key={module.name} className="space-y-3">
                                        <Link
                                            to={module.path}
                                            className="block font-serif text-xl text-text hover:text-primary transition-colors duration-300"
                                            onClick={() => setShowMobileMenu(false)}
                                        >
                                            {module.name}
                                        </Link>
                                        <div className="pl-6 space-y-2">
                                            {module.dropdown.map((item, index) => (
                                                <Link
                                                    key={index}
                                                    to={item.path}
                                                    className="block text-base text-text-secondary hover:text-text transition-colors py-2"
                                                    onClick={() => setShowMobileMenu(false)}
                                                >
                                                    {item.label}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Mobile Test User Switcher */}
                            {isAuthenticated && (
                                <div className="pt-6 border-t border-divider/30">
                                    <label htmlFor="mobile-test-user-switcher" className="block text-xs uppercase tracking-widest text-text-muted mb-3 font-bold">
                                        Test User
                                    </label>
                                    <select
                                        id="mobile-test-user-switcher"
                                        value={user?._id || ''}
                                        onChange={handleTestUserChange}
                                        className="w-full bg-transparent border border-divider/50 rounded-2xl px-4 py-3 text-base text-text-secondary focus:outline-none focus:border-primary"
                                    >
                                        {users.map((testUser) => (
                                            <option key={testUser._id} value={testUser._id} className="bg-surface text-text">
                                                {testUser.firstName} {testUser.lastName}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </nav>

            {/* Spacer for fixed navbar */}
            <div className="h-20"></div>
        </>
    );
};

export default Navbar;
