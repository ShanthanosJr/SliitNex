import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSoulSync } from '../../hooks/useSoulSync';

const MessageReactions = ({ messageId, reactions = [], onReactionUpdate, isMe = false }) => {
    const { apiCall } = useSoulSync();
    const [showPicker, setShowPicker] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const quickEmojis = ['❤️', '👍', '👎', '😂', '😢', '😮'];

    const handleReaction = async (emoji) => {
        if (isLoading) return;

        setIsLoading(true);
        try {
            const existingReaction = reactions.find(r => r.emoji === emoji);

            if (existingReaction) {
                // Remove reaction
                await apiCall(`/messages/${messageId}/reactions/${encodeURIComponent(emoji)}`, 'DELETE');
            } else {
                // Add reaction
                await apiCall(`/messages/${messageId}/reactions`, 'POST', { emoji });
            }

            if (onReactionUpdate) {
                onReactionUpdate();
            }
        } catch (error) {
            console.error('Reaction error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Group reactions by emoji
    const groupedReactions = reactions.reduce((acc, reaction) => {
        if (!acc[reaction.emoji]) {
            acc[reaction.emoji] = [];
        }
        acc[reaction.emoji].push(reaction);
        return acc;
    }, {});

    return (
        <div className="relative overflow-visible">
            {/* Reaction Display */}
            {Object.keys(groupedReactions).length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                    {Object.entries(groupedReactions).map(([emoji, reactionList]) => (
                        <motion.button
                            key={emoji}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleReaction(emoji)}
                            className="flex items-center gap-1 px-2 py-1 bg-soft-surface border border-divider rounded-full text-xs hover:bg-surface transition-colors"
                            disabled={isLoading}
                        >
                            <span>{emoji}</span>
                            <span className="text-text-muted">{reactionList.length}</span>
                        </motion.button>
                    ))}
                </div>
            )}

            {/* Reaction Trigger */}
            <button
                onClick={() => setShowPicker(!showPicker)}
                className="absolute -bottom-2 -right-2 w-6 h-6 bg-surface border border-divider rounded-full flex items-center justify-center text-text-muted hover:text-text transition-colors opacity-0 group-hover:opacity-100 transition-opacity"
                title="Add reaction"
            >
                <span className="text-xs">+</span>
            </button>

            {/* Quick Reaction Picker */}
            <AnimatePresence>
                {showPicker && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 10 }}
                        className={`absolute bottom-full mb-2 p-2 bg-surface border border-divider rounded-xl shadow-strong z-[60] ${isMe ? 'right-0' : 'left-0'}`}
                    >
                        <div className="flex gap-1">
                            {quickEmojis.map((emoji) => (
                                <button
                                    key={emoji}
                                    onClick={() => {
                                        handleReaction(emoji);
                                        setShowPicker(false);
                                    }}
                                    className="w-8 h-8 flex items-center justify-center text-lg hover:bg-soft-surface rounded-lg transition-colors"
                                    disabled={isLoading}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MessageReactions;