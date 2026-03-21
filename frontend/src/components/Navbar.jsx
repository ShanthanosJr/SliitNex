import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import NotificationHub from './NotificationHub';

const Navbar = () => {
    const [showNotifications, setShowNotifications] = useState(false);
    const { user, isAuthenticated } = useSelector((state) => state.auth);
    const { unreadCount } = useSelector((state) => state.notifications);
    const { score } = useSelector((state) => state.reputation);
    const dispatch = useDispatch();

    const handleLogout = () => {
        dispatch(logout());
    };

    if (!isAuthenticated) return null;

    return (
        <nav className="theme-soulsync font-sans text-text bg-surface shadow-soft border-b border-divider flex items-center justify-between px-6 py-4 sticky top-0 z-40 transition-colors duration-500">
            <div className="flex items-center space-x-2">
                <div className="font-serif text-3xl font-normal text-primary tracking-tight transition-all duration-500">
                    SLIITNEX
                </div>
            </div>

            <div className="flex items-center space-x-6">
                <div className="flex flex-col text-right">
                    <span className="font-sans font-bold tracking-widest uppercase text-xs text-text">{user?.firstName} {user?.lastName}</span>
                    <span className="text-[10px] tracking-widest uppercase text-text-muted mt-1">Trust Score: <span className="text-primary font-bold">{score}</span></span>
                </div>

                <div className="relative">
                    <button
                        className="p-2 rounded-full hover:bg-soft-surface transition-colors relative text-text-secondary hover:text-text"
                        onClick={() => setShowNotifications(!showNotifications)}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-2 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-background transform translate-x-1/2 -translate-y-1/2 bg-primary rounded-full">{unreadCount}</span>
                        )}
                    </button>

                    {showNotifications && <NotificationHub />}
                </div>

                <button
                    onClick={handleLogout}
                    className="px-6 py-2 border border-divider text-text-secondary rounded-[16px] hover:border-text hover:text-text transition-all font-bold tracking-widest uppercase text-xs"
                >
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
