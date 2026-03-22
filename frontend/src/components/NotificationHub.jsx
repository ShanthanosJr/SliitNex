import { useMemo } from 'react';
import { useNotifications } from '../hooks/useNotifications';

const NotificationHub = ({ onItemSelect }) => {
    const { items, unreadCount, markAsReadRemote, handleMarkRead } = useNotifications();

    const grouped = useMemo(() => {
        return {
            messages: items.filter((n) => n.module === 'Soul-Sync' && /message/i.test(n.title)),
            connections: items.filter((n) => /connection/i.test(n.title)),
            others: items.filter((n) => n.module !== 'Soul-Sync' || !/message|connection/i.test(n.title))
        };
    }, [items]);

    const handleClick = (notif) => {
        if (!notif.read) {
            markAsReadRemote(notif._id);
            handleMarkRead(notif._id);
        }
        if (onItemSelect) onItemSelect(notif);
    };

    if (items.length === 0) {
        return (
            <div className="absolute right-0 mt-2 w-80 bg-surface rounded-md shadow-lg py-4 z-50 animate-fade-in border border-border">
                <div className="px-4 py-2 border-b border-border font-bold text-primary">Notifications</div>
                <div className="px-4 py-6 text-center text-sm text-text-muted">No notifications yet</div>
            </div>
        );
    }

    return (
        <div className="absolute right-0 mt-2 w-80 bg-surface rounded-md shadow-lg py-2 z-50 animate-fade-in border border-border">
            <div className="px-4 py-2 border-b border-border font-bold text-primary flex justify-between items-center">
                <span>Notifications</span>
                <span className="text-xs text-text-secondary">{unreadCount} unread</span>
            </div>

            <div className="px-4 py-2 border-b border-border text-xs font-semibold text-text-muted uppercase mb-1">Messages</div>
            {grouped.messages.length === 0 ? (
                <div className="px-4 py-2 text-xs text-text-muted">No message alerts</div>
            ) : grouped.messages.map((notif) => (
                <div key={notif._id} onClick={() => handleClick(notif)} className={`px-4 py-3 cursor-pointer border-b border-border ${notif.read ? 'bg-white' : 'bg-primary/5'}`}>
                    <div className="flex justify-between items-center gap-3">
                        <h4 className="text-sm font-semibold text-text">{notif.title}</h4>
                        {!notif.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                    </div>
                    <p className="text-xs text-text-secondary mt-1 truncate">{notif.message}</p>
                </div>
            ))}

            <div className="px-4 py-2 border-b border-border text-xs font-semibold text-text-muted uppercase mb-1">Connections</div>
            {grouped.connections.length === 0 ? (
                <div className="px-4 py-2 text-xs text-text-muted">No connection updates</div>
            ) : grouped.connections.map((notif) => (
                <div key={notif._id} onClick={() => handleClick(notif)} className={`px-4 py-3 cursor-pointer border-b border-border ${notif.read ? 'bg-white' : 'bg-primary/5'}`}>
                    <div className="flex justify-between items-center gap-3">
                        <h4 className="text-sm font-semibold text-text">{notif.title}</h4>
                        {!notif.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                    </div>
                    <p className="text-xs text-text-secondary mt-1 truncate">{notif.message}</p>
                </div>
            ))}

            <div className="px-4 py-2 border-b border-border text-xs font-semibold text-text-muted uppercase mb-1">Other</div>
            {grouped.others.length === 0 ? (
                <div className="px-4 py-2 text-xs text-text-muted">No other alerts</div>
            ) : grouped.others.map((notif) => (
                <div key={notif._id} onClick={() => handleClick(notif)} className={`px-4 py-3 cursor-pointer border-b border-border ${notif.read ? 'bg-white' : 'bg-primary/5'}`}>
                    <div className="flex justify-between items-center gap-3">
                        <h4 className="text-sm font-semibold text-text">{notif.title}</h4>
                        {!notif.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                    </div>
                    <p className="text-xs text-text-secondary mt-1 truncate">{notif.message}</p>
                </div>
            ))}
        </div>
    );
};

export default NotificationHub;
