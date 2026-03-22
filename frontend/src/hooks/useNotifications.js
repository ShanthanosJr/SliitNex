import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setNotifications, addNotification, markAsRead } from '../redux/slices/notificationSlice';

export const useNotifications = () => {
    const notifications = useSelector((state) => state.notifications);
    const token = useSelector((state) => state.auth.token);
    const dispatch = useDispatch();

    const handleAdd = useCallback((notification) => dispatch(addNotification(notification)), [dispatch]);
    const handleMarkRead = useCallback((id) => dispatch(markAsRead(id)), [dispatch]);
    const handleSetAll = useCallback((items) => dispatch(setNotifications(items)), [dispatch]);

    const fetchNotifications = useCallback(async () => {
        if (!token) return;
        try {
            const res = await fetch('/api/notifications', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            const data = await res.json();
            if (res.ok && data.success) {
                dispatch(setNotifications(data.notifications || []));
            } else {
                console.warn('Failed to fetch notifications', data.message);
            }
        } catch (err) {
            console.error('Fetch notifications error', err);
        }
    }, [token, dispatch]);

    const markAsReadRemote = useCallback(async (id) => {
        if (!token) return;
        try {
            const res = await fetch(`/api/notifications/${id}/read`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            const data = await res.json();
            if (res.ok && data.success) {
                dispatch(markAsRead(id));
            } else {
                console.warn('Failed to mark notification read', data.message);
            }
        } catch (err) {
            console.error('Mark read error', err);
        }
    }, [token, dispatch]);

    return {
        ...notifications,
        handleAdd,
        handleMarkRead,
        handleSetAll,
        fetchNotifications,
        markAsReadRemote
    };
};
