import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

const SoulSyncSearchBar = ({ onSearch, placeholder = "Search the Soul-Sync network...", className = "" }) => {
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    const prevQueryRef = React.useRef('');
    
    // Debounced search
    const debouncedSearch = useCallback(
        debounce((searchQuery) => {
            if (searchQuery === prevQueryRef.current) return;
            prevQueryRef.current = searchQuery;
            onSearch(searchQuery);
        }, 300),
        [onSearch]
    );

    useEffect(() => {
        debouncedSearch(query);
    }, [query, debouncedSearch]);

    return (
        <motion.div
            className={`relative w-full max-w-md ${className}`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className={`relative flex items-center transition-all duration-300 ${
                isFocused ? 'border-primary' : 'border-divider'
            }`}>
                <div className="absolute left-4 text-text-muted">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={placeholder}
                    className="w-full pl-12 pr-4 py-3 bg-transparent border-b-2 border-current text-lg font-light focus:outline-none focus:border-primary transition-colors placeholder-text-muted"
                />
                {query && (
                    <button
                        onClick={() => setQuery('')}
                        className="absolute right-4 text-text-muted hover:text-text transition-colors cursor-pointer"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>
        </motion.div>
    );
};

// Debounce utility function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

export default SoulSyncSearchBar;