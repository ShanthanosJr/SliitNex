import { useSelector, useDispatch } from 'react-redux';
import { setCredentials, logout } from '../redux/slices/authSlice';

export const useAuth = () => {
    const auth = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    const handleLogin = (userData, token) => {
        dispatch(setCredentials({ user: userData, token }));
    };

    const handleLogout = () => {
        dispatch(logout());
    };

    return { ...auth, handleLogin, handleLogout };
};
