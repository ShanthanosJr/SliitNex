import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Send, MoreHorizontal, Trash2, ChevronLeft, ChevronRight, Bookmark } from 'lucide-react';
import MediaLightbox from './MediaLightbox';

const PostCard = ({ post, currentUser, onLike, onComment, onDelete }) => {
    const [commentText, setCommentText] = useState('');
    const [showComments, setShowComments] = useState(false);
    const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
    const [showLightbox, setShowLightbox] = useState(false);

    const isLiked = post.likes.includes(currentUser._id);
    const isAuthor = post.author._id === currentUser._id;

    const handleCommentSubmit = (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;
        onComment(post._id, commentText);
        setCommentText('');
    };

    const [isExpanded, setIsExpanded] = useState(false);
    const MAX_CHAR_COUNT = 150;
    const isLongText = post.text && post.text.length > MAX_CHAR_COUNT;
    const displayText = isExpanded ? post.text : (post.text ? post.text.slice(0, MAX_CHAR_COUNT) : '');

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="group mb-12 last:mb-0"
        >
            {/* Entry Container - Paper Aesthetic */}
            <div className="bg-surface/40 backdrop-blur-sm border border-divider/10 rounded-[2rem] p-6 md:p-8 hover:bg-surface/60 transition-all duration-700 shadow-sm hover:shadow-md">
                
                {/* Header Row */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full border border-divider/20 overflow-hidden bg-background p-0.5">
                            {post.author.profilePicture ? (
                                <img src={post.author.profilePicture} alt="" className="w-full h-full object-cover rounded-full" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-primary font-serif text-sm bg-soft-surface">
                                    {post.author.firstName[0]}
                                </div>
                            )}
                        </div>
                        <div>
                            <h4 className="font-serif text-base text-primary leading-tight">
                                {post.author.firstName} {post.author.lastName}
                            </h4>
                            <p className="text-[10px] text-text-muted mt-1 italic tracking-wide">
                                Shared a moment · {new Date(post.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })} · {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {isAuthor && (
                            <button 
                                onClick={() => onDelete(post._id)}
                                className="p-2 text-text-muted hover:text-red-400 hover:bg-red-50/50 rounded-full transition-all"
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                        <button className="p-2 text-text-muted hover:text-primary hover:bg-primary/5 rounded-full transition-all">
                            <MoreHorizontal size={18} />
                        </button>
                    </div>
                </div>

                {/* Entry Content Body */}
                <div className={`grid grid-cols-1 ${post.media && post.media.length > 0 ? 'lg:grid-cols-5 gap-10' : 'max-w-2xl'}`}>
                    
                    {/* Media Frame (if exists) */}
                    {post.media && post.media.length > 0 && (
                        <div className="lg:col-span-3 flex justify-center items-center">
                            <div className="relative w-[90%] md:w-[85%] aspect-[4/5] md:aspect-square bg-white p-2 md:p-3 rounded-lg border border-divider/10 shadow-sm transform hover:rotate-1 transition-transform duration-500">
                                <div className="w-full h-full overflow-hidden rounded-md bg-soft-surface cursor-pointer group/media relative">
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={currentMediaIndex}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            whileHover={{ scale: 1.05 }}
                                            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                                            className="w-full h-full"
                                            onClick={() => setShowLightbox(true)}
                                        >
                                            {post.media[currentMediaIndex].type === 'video' ? (
                                                <video 
                                                    src={post.media[currentMediaIndex].url} 
                                                    autoPlay 
                                                    muted 
                                                    loop 
                                                    playsInline 
                                                    className="w-full h-full object-cover" 
                                                />
                                            ) : (
                                                <img src={post.media[currentMediaIndex].url} alt="" className="w-full h-full object-cover" />
                                            )}
                                        </motion.div>
                                    </AnimatePresence>
                                    
                                    {/* Hover Overlay Badge */}
                                    <div className="absolute inset-x-0 bottom-4 flex justify-center opacity-0 group-hover/media:opacity-100 transition-all duration-500 translate-y-2 group-hover/media:translate-y-0 pointer-events-none">
                                        <div className="px-5 py-2 bg-white/90 backdrop-blur-md rounded-full shadow-soft border border-divider/10">
                                            <p className="text-[9px] uppercase tracking-[0.25em] font-bold text-primary/60">View Moment</p>
                                        </div>
                                    </div>
                                </div>

                                {post.media.length > 1 && (
                                    <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => setCurrentMediaIndex(prev => Math.max(0, prev - 1))}
                                            className={`p-2 bg-white/90 backdrop-blur shadow-sm rounded-full text-primary pointer-events-auto hover:bg-white transition-all ${currentMediaIndex === 0 ? 'hidden' : 'block'}`}
                                        >
                                            <ChevronLeft size={16} />
                                        </button>
                                        <button
                                            onClick={() => setCurrentMediaIndex(prev => Math.min(post.media.length - 1, prev + 1))}
                                            className={`p-2 bg-white/90 backdrop-blur shadow-sm rounded-full text-primary pointer-events-auto hover:bg-white transition-all ${currentMediaIndex === post.media.length - 1 ? 'hidden' : 'block'}`}
                                        >
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Content Section (Caption + Meta) */}
                    <div className={`${post.media && post.media.length > 0 ? 'lg:col-span-2' : ''} flex flex-col justify-center`}>
                        {post.text && (
                            <div className={`relative ${!post.media || post.media.length === 0 ? 'bg-soft-surface/20 p-8 rounded-2xl border border-divider/5' : ''}`}>
                                <p className="font-sans text-[15px] leading-relaxed text-text italic">
                                    "{displayText}"
                                    {isLongText && !isExpanded && (
                                        <button 
                                            onClick={() => setIsExpanded(true)}
                                            className="text-primary/60 font-serif text-sm ml-2 hover:text-primary transition-colors not-italic"
                                        >
                                            — read more
                                        </button>
                                    )}
                                </p>
                            </div>
                        )}

                        {/* Minimalist Footer Strip */}
                        <div className="mt-8 pt-6 border-t border-divider/10 flex items-center justify-between">
                            <div className="flex items-center gap-4 text-[11px] text-text-muted font-medium">
                                <button 
                                    onClick={() => onLike(post._id)}
                                    className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-red-400' : 'hover:text-primary'}`}
                                >
                                    <span>{isLiked ? '♥' : '♡'}</span>
                                    <span>{post.likes.length} connections</span>
                                </button>
                                <div className="w-1 h-1 rounded-full bg-divider/40" />
                                <button 
                                    onClick={() => setShowComments(!showComments)}
                                    className="hover:text-primary transition-colors"
                                >
                                    💬 {post.comments.length} reflections
                                </button>
                            </div>
                            <button 
                                onClick={() => setShowComments(!showComments)}
                                className="text-[11px] font-serif text-primary hover:underline"
                            >
                                Reply
                            </button>
                        </div>
                    </div>
                </div>

                {/* Reflections Section (Comments) */}
                <AnimatePresence>
                    {showComments && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="mt-8 pt-8 border-t border-divider/10">
                                <div className="space-y-6 mb-8 max-w-xl">
                                    {post.comments.map((comment, idx) => (
                                        <div key={idx} className="flex gap-4 items-start">
                                            <div className="w-6 h-6 rounded-full overflow-hidden bg-soft-surface flex-shrink-0">
                                                <img src={comment.userId.profilePicture} alt="" className="w-full h-full object-cover" />
                                            </div>
                                            <div>
                                                <p className="text-[11px] font-serif text-primary">
                                                    {comment.userId.firstName} {comment.userId.lastName}
                                                </p>
                                                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                                                    {comment.text}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <form onSubmit={handleCommentSubmit} className="flex gap-4 max-w-xl bg-soft-surface/30 p-2 rounded-full border border-divider/5">
                                    <input
                                        type="text"
                                        placeholder="Add a reflection..."
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        className="flex-1 bg-transparent border-none text-xs focus:ring-0 focus:outline-none placeholder:text-text-muted px-4"
                                    />
                                    <button 
                                        type="submit"
                                        className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${commentText.trim() ? 'bg-primary text-background' : 'text-text-muted'}`}
                                    >
                                        Share
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            <AnimatePresence>
                {showLightbox && (
                    <MediaLightbox 
                        media={post.media} 
                        initialIndex={currentMediaIndex} 
                        onClose={() => setShowLightbox(false)} 
                    />
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default PostCard;
