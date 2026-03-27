import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * SoulSyncToast — an in-theme, self-dismissing notification strip.
 *
 * Props:
 *   toasts  – array of { id, message, type: 'bookmark' | 'unbookmark' | 'match' | 'info' }
 *   onDismiss(id) – called when timer expires or user taps ✕
 */

const ICONS = {
    bookmark:   { emoji: '🔖', label: 'Bookmarked'  },
    unbookmark: { emoji: '📂', label: 'Removed'     },
    match:      { emoji: '✨', label: 'Connection'  },
    info:       { emoji: '💬', label: 'Info'         },
};

const DURATION = 3200; // ms before auto-dismiss

const Toast = ({ toast, onDismiss }) => {
    const { id, message, type = 'info' } = toast;
    const icon = ICONS[type] || ICONS.info;
    const timerRef = useRef(null);

    useEffect(() => {
        timerRef.current = setTimeout(() => onDismiss(id), DURATION);
        return () => clearTimeout(timerRef.current);
    }, [id, onDismiss]);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: -24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0,   scale: 1    }}
            exit={{    opacity: 0, y: -16,  scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="relative flex items-center gap-4 pl-5 pr-4 py-4 rounded-2xl overflow-hidden
                       bg-surface/90 backdrop-blur-xl border border-divider shadow-[0_8px_32px_rgba(0,0,0,0.14)]
                       min-w-[280px] max-w-[340px]"
        >
            {/* Left accent stripe */}
            <span
                className={`absolute left-0 inset-y-0 w-[3px] rounded-l-2xl ${
                    type === 'match'      ? 'bg-gradient-to-b from-primary to-primary/50' :
                    type === 'bookmark'   ? 'bg-gradient-to-b from-[#D6C4B2] to-[#B89F8B]' :
                    type === 'unbookmark' ? 'bg-soft-surface'
                                         : 'bg-divider'
                }`}
            />

            {/* Icon */}
            <span className="text-2xl shrink-0 select-none">{icon.emoji}</span>

            {/* Text */}
            <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted mb-0.5">
                    {icon.label}
                </p>
                <p className="text-sm font-light text-text leading-snug truncate">
                    {message}
                </p>
            </div>

            {/* Dismiss */}
            <button
                onClick={() => { clearTimeout(timerRef.current); onDismiss(id); }}
                className="shrink-0 w-6 h-6 flex items-center justify-center rounded-full
                           text-text-muted hover:text-text hover:bg-soft-surface transition-colors text-xs"
                aria-label="Dismiss"
            >
                ✕
            </button>

            {/* Auto-dismiss progress bar */}
            <motion.div
                className="absolute bottom-0 left-0 h-[2px] bg-primary/30 origin-left"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: DURATION / 1000, ease: 'linear' }}
            />
        </motion.div>
    );
};

const SoulSyncToast = ({ toasts, onDismiss }) => (
    <div
        className="fixed top-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none"
        style={{ zIndex: 9999 }}
    >
        <AnimatePresence mode="popLayout">
            {toasts.map(t => (
                <div key={t.id} className="pointer-events-auto">
                    <Toast toast={t} onDismiss={onDismiss} />
                </div>
            ))}
        </AnimatePresence>
    </div>
);

export default SoulSyncToast;
