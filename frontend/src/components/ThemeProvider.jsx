import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { applyThemeToDom } from '../utils/themeGenerator';

const ThemeProvider = ({ children }) => {
    const theme = useSelector((state) => state.theme);

    useEffect(() => {
        applyThemeToDom(theme);
    }, [theme]);

    // The wrapper sets fundamental transitions and background/text colors
    return (
        <div className="min-h-screen transition-colors duration-500 bg-background text-text">
            {children}
        </div>
    );
};

export default ThemeProvider;
