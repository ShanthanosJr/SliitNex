import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, MoreHorizontal, Trash2 } from 'lucide-react';

const StoryViewer = ({ groups, initialAuthorId, currentUser, onDelete, onClose }) => {
    const [groupIndex, setGroupIndex] = useState(
        groups.findIndex(g => g.author._id === initialAuthorId) || 0
    );
    const [storyIndex, setStoryIndex] = useState(0);
    const [progress, setProgress] = useState(0);

    const currentGroup = groups[groupIndex];
    const currentStory = currentGroup?.stories[storyIndex];

    const nextStory = useCallback(() => {
        if (storyIndex < currentGroup.stories.length - 1) {
            setStoryIndex(prev => prev + 1);
            setProgress(0);
        } else if (groupIndex < groups.length - 1) {
            setGroupIndex(prev => prev + 1);
            setStoryIndex(0);
            setProgress(0);
        } else {
            onClose();
        }
    }, [storyIndex, groupIndex, currentGroup, groups, onClose]);

    const prevStory = useCallback(() => {
        if (storyIndex > 0) {
            setStoryIndex(prev => prev - 1);
            setProgress(0);
        } else if (groupIndex > 0) {
            setGroupIndex(prev => prev - 1);
            const prevGroup = groups[groupIndex - 1];
            setStoryIndex(prevGroup.stories.length - 1);
            setProgress(0);
        }
    }, [storyIndex, groupIndex, groups]);

    useEffect(() => {
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    nextStory();
                    return 0;
                }
                return prev + 1;
            });
        }, 50); // 5 seconds per story (100 * 50ms)

        return () => clearInterval(interval);
    }, [nextStory, storyIndex, groupIndex]);

    if (!currentGroup || !currentStory) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[200] bg-black flex items-center justify-center p-0 md:p-6"
            >
                {/* Backdrop / Close area */}
                <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

                {/* Main Content */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="relative w-full max-w-lg aspect-[9/16] bg-soft-surface rounded-none md:rounded-3xl overflow-hidden shadow-2xl flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Progress Bars */}
                    <div className="absolute top-4 left-4 right-4 z-20 flex gap-1">
                        {currentGroup.stories.map((_, idx) => (
                            <div key={idx} className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ 
                                        width: idx < storyIndex ? '100%' : (idx === storyIndex ? `${progress}%` : '0%') 
                                    }}
                                    className="h-full bg-white"
                                />
                            </div>
                        ))}
                    </div>

                    {/* Header */}
                    <div className="absolute top-8 left-4 right-4 z-20 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full border-2 border-white overflow-hidden bg-surface">
                                <img src={currentGroup.author.profilePicture} alt="" className="w-full h-full object-cover" />
                            </div>
                            <div className="text-white drop-shadow-md">
                                <p className="text-sm font-bold">{currentGroup.author.firstName} {currentGroup.author.lastName}</p>
                                <p className="text-[10px] opacity-80">{new Date(currentStory.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 text-white">
                            {currentGroup.author._id === currentUser._id && (
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(currentStory._id);
                                        // The slice will update the groups prop, 
                                        // but we should probably trigger a transition or close here
                                        if (currentGroup.stories.length === 1) {
                                            onClose();
                                        } else {
                                            nextStory();
                                        }
                                    }}
                                    className="p-2 hover:bg-red-500/20 text-red-400 rounded-full transition-colors"
                                    title="Delete Story"
                                >
                                    <Trash2 size={20} />
                                </button>
                            )}
                            <button className="p-2 hover:bg-white/10 rounded-full transition-colors"><MoreHorizontal size={20} /></button>
                            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} /></button>
                        </div>
                    </div>

                    {/* Media Body */}
                    <div className="flex-1 bg-background flex items-center justify-center overflow-hidden">
                        {currentStory.media.type === 'video' ? (
                            <video 
                                src={currentStory.media.url} 
                                autoPlay 
                                playsInline 
                                className="w-full h-full object-cover"
                                onEnded={nextStory}
                            />
                        ) : (
                            <img src={currentStory.media.url} alt="" className="w-full h-full object-cover" />
                        )}
                    </div>

                    {/* Navigation Overlays (Invisible TAP zones) */}
                    <div className="absolute inset-0 z-10 flex">
                        <div className="flex-1 h-full cursor-pointer" onClick={prevStory} />
                        <div className="flex-1 h-full cursor-pointer" onClick={nextStory} />
                    </div>

                    {/* Caption Overlay */}
                    {currentStory.caption && (
                        <div className="absolute bottom-10 inset-x-0 z-20 px-6 py-8 bg-gradient-to-t from-black/80 to-transparent">
                            <p className="text-white text-sm text-center font-serif leading-relaxed italic">
                                "{currentStory.caption}"
                            </p>
                        </div>
                    )}
                </motion.div>

                {/* Desktop Nav Controls */}
                <div className="hidden md:flex absolute inset-x-12 top-1/2 -translate-y-1/2 justify-between items-center pointer-events-none">
                    <button 
                        onClick={prevStory}
                        className={`p-4 bg-white/10 hover:bg-white/20 rounded-full text-white pointer-events-auto transition-all ${groupIndex === 0 && storyIndex === 0 ? 'opacity-0' : 'opacity-100'}`}
                    >
                        <ChevronLeft size={32} />
                    </button>
                    <button 
                        onClick={nextStory}
                        className="p-4 bg-white/10 hover:bg-white/20 rounded-full text-white pointer-events-auto transition-all"
                    >
                        <ChevronRight size={32} />
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default StoryViewer;
