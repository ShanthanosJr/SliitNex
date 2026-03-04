import { useSelector, useDispatch } from 'react-redux';
import { setTheme } from '../redux/slices/themeSlice';

export const useTheme = () => {
    const theme = useSelector((state) => state.theme);
    const dispatch = useDispatch();

    const handleSetTheme = (themeConfig) => {
        dispatch(setTheme(themeConfig));
    };

    return { ...theme, handleSetTheme };
};
