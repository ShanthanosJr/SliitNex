import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

const StoryStrip = ({ stories, currentUser, onAddStory, onViewStory }) => {
    // Check if current user has an active story
    const currentUserGroup = stories.find(s => s.author._id === currentUser._id);
    const connectionStories = stories.filter(s => s.author._id !== currentUser._id);

    return (
        <div className="flex items-center gap-6 overflow-x-auto pb-6 scrollbar-hide px-2">
            {/* Current User Story Item */}
            <div className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer" onClick={() => currentUserGroup ? onViewStory(currentUser._id) : onAddStory()}>
                <div className="relative p-[3px] rounded-full">
                    {/* Ring indicator if story exists */}
                    {currentUserGroup && (
                        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] animate-spin-slow" />
                    )}
                    <div className="relative w-16 h-16 rounded-full border-2 border-background overflow-hidden bg-soft-surface flex items-center justify-center">
                        {currentUser.profilePicture ? (
                            <img src={currentUser.profilePicture} alt="Your Story" className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-xl font-serif text-primary">{currentUser.firstName[0]}</span>
                        )}
                        {!currentUserGroup && (
                            <div className="absolute bottom-0 right-0 bg-primary text-background rounded-full p-1 border-2 border-background translate-x-1/4 translate-y-1/4">
                                <Plus size={12} strokeWidth={4} />
                            </div>
                        )}
                    </div>
                </div>
                <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Your Story</span>
            </div>

            {/* Connection Stories */}
            {connectionStories.map((group) => (
                <motion.div
                    key={group.author._id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer"
                    onClick={() => onViewStory(group.author._id)}
                >
                    <div className="relative p-[3px] rounded-full">
                        {/* Ring indicator */}
                        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary/80 via-primary to-primary/40" />
                        <div className="relative w-16 h-16 rounded-full border-2 border-background overflow-hidden bg-soft-surface flex items-center justify-center">
                            {group.author.profilePicture ? (
                                <img src={group.author.profilePicture} alt={group.author.firstName} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-xl font-serif text-primary">{group.author.firstName[0]}</span>
                            )}
                        </div>
                    </div>
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider truncate w-16 text-center">
                        {group.author.firstName}
                    </span>
                </motion.div>
            ))}
        </div>
    );
};

export default StoryStrip;
