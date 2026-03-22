import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const EmojiPicker = ({ onSelectEmoji, isOpen, onClose }) => {
    const emojis = [
        '❤️', '👍', '👎', '😂', '😢', '😮', '🙄', '😴',
        '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😊',
        '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘',
        '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪',
        '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒',
        '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖',
        '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡',
        '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰',
        '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶'
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-40"
                        onClick={onClose}
                    />

                    {/* Emoji Panel */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 10 }}
                        className="absolute bottom-full right-0 mb-2 p-3 bg-surface border border-divider rounded-2xl shadow-strong z-50 w-64"
                    >
                        <div className="grid grid-cols-8 gap-2">
                            {emojis.map((emoji, index) => (
                                <button
                                    key={index}
                                    onClick={() => {
                                        onSelectEmoji(emoji);
                                        onClose();
                                    }}
                                    className="w-8 h-8 flex items-center justify-center text-lg hover:bg-soft-surface rounded-lg transition-colors"
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default EmojiPicker;