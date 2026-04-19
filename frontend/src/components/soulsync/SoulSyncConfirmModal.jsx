import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * SoulSyncConfirmModal — A premium, professional confirmation dialog.
 * 
 * Props:
 *   isOpen       - Boolean (show/hide)
 *   title        - Modal heading
 *   message      - Secondary descriptive text
 *   confirmLabel - Text for the primary action button
 *   cancelLabel  - Text for the secondary dismissal button
 *   onConfirm    - Function called on primary action
 *   onCancel     - Function called on dismissal
 *   isDanger     - If true, applies high-contrast "destructive" styling
 */

const SoulSyncConfirmModal = ({
    isOpen,
    title = 'Are you sure?',
    message = 'This action cannot be undone.',
    confirmLabel = 'Confirm Action',
    cancelLabel = 'Go Back',
    onConfirm,
    onCancel,
    isDanger = false
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[999] flex items-center justify-center p-6">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onCancel}
                        className="absolute inset-0 bg-background/60 backdrop-blur-md"
                    />

                    {/* Modal Container */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 32 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 24 }}
                        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                        className="relative w-full max-w-sm bg-surface border border-divider rounded-[2.5rem] shadow-strong 
                                   overflow-hidden flex flex-col items-center text-center p-10 pt-12"
                    >
                        {/* Status Icon Indicator */}
                        <div className={`mb-8 w-16 h-16 rounded-full flex items-center justify-center text-3xl 
                            ${isDanger ? 'bg-red-50 text-red-500' : 'bg-primary/10 text-primary'}`}>
                            {isDanger ? '⚠️' : '✨'}
                        </div>

                        {/* Title */}
                        <h2 className="font-serif text-3xl text-primary mb-4 leading-tight">
                            {title}
                        </h2>

                        {/* Message */}
                        <p className="text-sm text-text-muted font-light leading-relaxed mb-10 max-w-[240px]">
                            {message}
                        </p>

                        {/* Actions */}
                        <div className="w-full space-y-3">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={onConfirm}
                                className={`w-full py-4 text-[10px] font-bold uppercase tracking-[0.2em] rounded-2xl
                                           transition-all shadow-md hover:shadow-strong cursor-pointer
                                           ${isDanger 
                                              ? 'bg-red-500 text-white hover:bg-red-600' 
                                              : 'bg-primary text-background hover:bg-text'}`}
                            >
                                {confirmLabel}
                            </motion.button>
                            
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={onCancel}
                                className="w-full py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-text-muted 
                                           hover:text-text hover:bg-soft-surface transition-all rounded-2xl cursor-pointer"
                            >
                                {cancelLabel}
                            </motion.button>
                        </div>

                        {/* Decorative Background Accent */}
                        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default SoulSyncConfirmModal;
