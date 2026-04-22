export const applyThemeToDom = (themeConfig) => {
    const root = document.documentElement;

    // Set the primary color variable
    root.style.setProperty('--color-primary', themeConfig.primaryColor);

    // Set the mode class
    root.classList.remove('theme-soulsync', 'theme-light', 'theme-dark', 'theme-cyberpunk', 'theme-nature', 'theme-minimalist');
    root.classList.add(`theme-${themeConfig.mode}`);
};
