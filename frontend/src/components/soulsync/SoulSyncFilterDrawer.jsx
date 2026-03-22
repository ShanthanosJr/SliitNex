import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SoulSyncFilterDrawer = ({ isOpen, onClose, filters, onFiltersChange, onApplyFilters, onClearFilters }) => {
    const [localFilters, setLocalFilters] = useState(filters);

    useEffect(() => {
        setLocalFilters(filters);
    }, [filters]);

    const handleFilterChange = (key, value) => {
        setLocalFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleApply = () => {
        onFiltersChange(localFilters);
        onApplyFilters();
        onClose();
    };

    const handleClear = () => {
        const clearedFilters = {
            year: [],
            semester: '',
            relationshipGoals: 'any',
            minTrustScore: 0,
            verifiedOnly: false,
            interests: [],
            vibeTags: [],
            onlineRecently: false
        };
        setLocalFilters(clearedFilters);
        onClearFilters();
        onClose();
    };

    const yearOptions = [1, 2, 3, 4];
    const semesterOptions = [1, 2];
    const relationshipOptions = ['any', 'friends', 'study partner', 'networking', 'relationship'];
    const commonInterests = ['Technology', 'Design', 'Business', 'Science', 'Arts', 'Sports', 'Music', 'Travel'];
    const commonVibeTags = ['Introverted', 'Extroverted', 'Academic', 'Creative', 'Ambitious', 'Calm', 'Energetic', 'Reserved'];

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />

                    {/* Drawer */}
                    <motion.div
                        className="fixed right-0 top-0 h-full w-full max-w-md bg-background border-l border-divider z-50 shadow-strong"
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'tween', duration: 0.3 }}
                    >
                        <div className="flex flex-col h-full">
                            {/* Header */}
                            <div className="p-8 border-b border-divider">
                                <div className="flex justify-between items-center">
                                    <h2 className="font-serif text-2xl text-primary">Refine Connections</h2>
                                    <button
                                        onClick={onClose}
                                        className="text-text-muted hover:text-text transition-colors"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 overflow-y-auto p-8 space-y-8">
                                {/* Year Filter */}
                                <div>
                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-4">
                                        Year
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {yearOptions.map(year => (
                                            <button
                                                key={year}
                                                onClick={() => {
                                                    const newYears = localFilters.year.includes(year)
                                                        ? localFilters.year.filter(y => y !== year)
                                                        : [...localFilters.year, year];
                                                    handleFilterChange('year', newYears);
                                                }}
                                                className={`px-4 py-2 text-sm border rounded-full transition-colors ${
                                                    localFilters.year.includes(year)
                                                        ? 'bg-primary text-background border-primary'
                                                        : 'border-divider text-text-secondary hover:border-text'
                                                }`}
                                            >
                                                Year {year}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Semester Filter */}
                                <div>
                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-4">
                                        Semester
                                    </label>
                                    <div className="flex gap-2">
                                        {semesterOptions.map(sem => (
                                            <button
                                                key={sem}
                                                onClick={() => handleFilterChange('semester', localFilters.semester === sem ? '' : sem)}
                                                className={`px-4 py-2 text-sm border rounded-full transition-colors ${
                                                    localFilters.semester === sem
                                                        ? 'bg-primary text-background border-primary'
                                                        : 'border-divider text-text-secondary hover:border-text'
                                                }`}
                                            >
                                                Sem {sem}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Relationship Goals */}
                                <div>
                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-4">
                                        Relationship Goal
                                    </label>
                                    <select
                                        value={localFilters.relationshipGoals}
                                        onChange={(e) => handleFilterChange('relationshipGoals', e.target.value)}
                                        className="w-full bg-transparent border-b border-divider text-text-secondary focus:border-primary focus:outline-none py-2 transition-colors"
                                    >
                                        {relationshipOptions.map(option => (
                                            <option key={option} value={option}>
                                                {option === 'any' ? 'Any Connection' :
                                                 option.charAt(0).toUpperCase() + option.slice(1).replace(' ', ' ')}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Trust Score */}
                                <div>
                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-4">
                                        Minimum Trust Score: {localFilters.minTrustScore}
                                    </label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={localFilters.minTrustScore}
                                        onChange={(e) => handleFilterChange('minTrustScore', parseInt(e.target.value))}
                                        className="w-full h-2 bg-divider rounded-lg appearance-none cursor-pointer slider"
                                    />
                                    <div className="flex justify-between text-xs text-text-muted mt-2">
                                        <span>0</span>
                                        <span>50</span>
                                        <span>100</span>
                                    </div>
                                </div>

                                {/* Verified Only */}
                                <div>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={localFilters.verifiedOnly}
                                            onChange={(e) => handleFilterChange('verifiedOnly', e.target.checked)}
                                            className="w-4 h-4 text-primary bg-transparent border-divider rounded focus:ring-primary focus:ring-2"
                                        />
                                        <span className="text-sm text-text-secondary">Verified profiles only</span>
                                    </label>
                                </div>

                                {/* Interests */}
                                <div>
                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-4">
                                        Interests
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {commonInterests.map(interest => (
                                            <button
                                                key={interest}
                                                onClick={() => {
                                                    const newInterests = localFilters.interests.includes(interest)
                                                        ? localFilters.interests.filter(i => i !== interest)
                                                        : [...localFilters.interests, interest];
                                                    handleFilterChange('interests', newInterests);
                                                }}
                                                className={`px-3 py-1 text-xs border rounded-full transition-colors ${
                                                    localFilters.interests.includes(interest)
                                                        ? 'bg-primary text-background border-primary'
                                                        : 'border-divider text-text-secondary hover:border-text'
                                                }`}
                                            >
                                                {interest}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Vibe Tags */}
                                <div>
                                    <label className="block text-[10px] font-bold tracking-[0.15em] uppercase text-text-muted mb-4">
                                        Vibe Tags
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {commonVibeTags.map(tag => (
                                            <button
                                                key={tag}
                                                onClick={() => {
                                                    const newTags = localFilters.vibeTags.includes(tag)
                                                        ? localFilters.vibeTags.filter(t => t !== tag)
                                                        : [...localFilters.vibeTags, tag];
                                                    handleFilterChange('vibeTags', newTags);
                                                }}
                                                className={`px-3 py-1 text-xs border rounded-full transition-colors ${
                                                    localFilters.vibeTags.includes(tag)
                                                        ? 'bg-primary text-background border-primary'
                                                        : 'border-divider text-text-secondary hover:border-text'
                                                }`}
                                            >
                                                {tag}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Online Recently */}
                                <div>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={localFilters.onlineRecently}
                                            onChange={(e) => handleFilterChange('onlineRecently', e.target.checked)}
                                            className="w-4 h-4 text-primary bg-transparent border-divider rounded focus:ring-primary focus:ring-2"
                                        />
                                        <span className="text-sm text-text-secondary">Online recently</span>
                                    </label>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="p-8 border-t border-divider flex gap-4">
                                <button
                                    onClick={handleClear}
                                    className="flex-1 py-3 border border-divider text-text-secondary text-sm font-bold tracking-widest uppercase hover:border-text transition-colors"
                                >
                                    Clear Filters
                                </button>
                                <button
                                    onClick={handleApply}
                                    className="flex-1 py-3 bg-primary text-background text-sm font-bold tracking-widest uppercase hover:scale-105 transition-transform shadow-soft"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default SoulSyncFilterDrawer;