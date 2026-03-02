import { useSelector } from 'react-redux';

const NotificationHub = () => {
    const { items, unreadCount } = useSelector((state) => state.notifications);

    // In a real app, clicking the bell opens this hub panel.
    // For the stub, we just display the unread count as a tiny badge component.
    if (items.length === 0) return null;

    return (
        <div className="absolute right-0 mt-2 w-80 bg-surface rounded-md shadow-lg py-2 z-50 animate-fade-in border border-border">
            <div className="px-4 py-2 border-b border-border font-bold text-primary">
                Notifications ({unreadCount})
            </div>
            <div className="max-h-64 overflow-y-auto">
                {items.map((notif, index) => (
                    <div key={index} className="px-4 py-3 hover:bg-hover cursor-pointer border-b border-border last:border-0 transition-colors">
                        <h4 className="text-sm font-semibold">{notif.title} <span className="text-xs text-opacity-70 ml-2">[{notif.module}]</span></h4>
                        <p className="text-sm opacity-80 mt-1">{notif.message}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NotificationHub;
