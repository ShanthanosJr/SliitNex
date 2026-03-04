import { useSelector, useDispatch } from 'react-redux';
import { setNotifications, addNotification, markAsRead } from '../redux/slices/notificationSlice';

export const useNotifications = () => {
    const notifications = useSelector((state) => state.notifications);
    const dispatch = useDispatch();

    const handleAdd = (notification) => dispatch(addNotification(notification));
    const handleMarkRead = (id) => dispatch(markAsRead(id));
    const handleSetAll = (items) => dispatch(setNotifications(items));

    return { ...notifications, handleAdd, handleMarkRead, handleSetAll };
};
