import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

const StoryStrip = ({ stories, currentUser, onAddStory, onViewStory }) => {
    // Check if current user has an active story
    const currentUserGroup = stories.find(s => s.author._id === currentUser._id);
    const connectionStories = stories.filter(s => s.author._id !== currentUser._id);

    return (
        <div className="space-y-6">
            <h3 className="font-serif text-lg text-primary italic pl-2 opacity-80">Glimpses from your people</h3>
            <div className="flex items-center gap-4 overflow-x-auto pb-6 scrollbar-hide px-2">
                {/* Current User Story Item */}
                <div 
                    className="group flex flex-col items-start gap-4 p-4 rounded-3xl bg-soft-surface shadow-sm border border-divider/10 min-w-[140px] flex-shrink-0 cursor-pointer hover:bg-white/40 transition-all" 
                    onClick={() => currentUserGroup ? onViewStory(currentUser._id) : onAddStory()}
                >
                    <div className="relative">
                        <div className={`p-0.5 rounded-full ${currentUserGroup ? 'border border-primary/40 p-1' : ''}`}>
                            <div className="w-10 h-10 rounded-full border border-divider/20 overflow-hidden bg-background flex items-center justify-center">
                                {currentUser.profilePicture ? (
                                    <img src={currentUser.profilePicture} alt="Your Story" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-sm font-serif text-primary">{currentUser.firstName[0]}</span>
                                )}
                            </div>
                        </div>
                        {!currentUserGroup && (
                            <div className="absolute -bottom-1 -right-1 bg-primary text-background rounded-full p-0.5 border border-background shadow-sm">
                                <Plus size={10} strokeWidth={4} />
                            </div>
                        )}
                    </div>
                    <div>
                        <p className="font-serif text-sm text-text leading-tight">Your glimpse</p>
                        <p className="text-[10px] text-text-muted mt-1 uppercase tracking-tight">
                            {currentUserGroup ? 'Active' : 'Add yours'}
                        </p>
                    </div>
                </div>

                {/* Connection Stories */}
                {connectionStories.map((group) => (
                    <motion.div
                        key={group.author._id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="group flex flex-col items-start gap-4 p-4 rounded-3xl bg-soft-surface shadow-sm border border-divider/10 min-w-[140px] flex-shrink-0 cursor-pointer hover:bg-white/40 transition-all"
                        onClick={() => onViewStory(group.author._id)}
                    >
                        <div className="p-0.5 rounded-full border border-primary/40 p-1">
                            <div className="w-10 h-10 rounded-full border border-divider/20 overflow-hidden bg-background flex items-center justify-center">
                                {group.author.profilePicture ? (
                                    <img src={group.author.profilePicture} alt={group.author.firstName} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-sm font-serif text-primary">{group.author.firstName[0]}</span>
                                )}
                            </div>
                        </div>
                        <div>
                            <p className="font-serif text-sm text-text leading-tight truncate w-24">
                                {group.author.firstName}'s
                            </p>
                            <p className="text-[10px] text-text-muted mt-1 uppercase tracking-tight">
                                {group.stories.length} {group.stories.length === 1 ? 'moment' : 'moments'}
                            </p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default StoryStrip;
