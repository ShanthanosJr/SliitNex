import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Send, MoreHorizontal, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';

const PostCard = ({ post, currentUser, onLike, onComment, onDelete }) => {
    const [commentText, setCommentText] = useState('');
    const [showComments, setShowComments] = useState(false);
    const [currentMediaIndex, setCurrentMediaIndex] = useState(0);

    const isLiked = post.likes.includes(currentUser._id);
    const isAuthor = post.author._id === currentUser._id;

    const handleCommentSubmit = (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;
        onComment(post._id, commentText);
        setCommentText('');
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface border border-divider rounded-3xl overflow-hidden shadow-sm hover:shadow-strong transition-all duration-500 mb-8"
        >
            {/* Header */}
            <div className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-soft-surface border border-divider overflow-hidden flex-shrink-0">
                        {post.author.profilePicture ? (
                            <img src={post.author.profilePicture} alt="" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-primary font-serif">{post.author.firstName[0]}</div>
                        )}
                    </div>
                    <div>
                        <h4 className="font-serif text-lg text-primary">{post.author.firstName} {post.author.lastName}</h4>
                        <p className="text-[10px] text-text-muted uppercase tracking-widest">
                            {new Date(post.createdAt).toLocaleDateString()} • {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {isAuthor && (
                        <button 
                            onClick={() => onDelete(post._id)}
                            className="p-2 text-text-muted hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}
                    <button className="p-2 text-text-muted hover:text-primary hover:bg-primary/5 rounded-full transition-all">
                        <MoreHorizontal size={18} />
                    </button>
                </div>
            </div>

            {/* Media Carousel */}
            {post.media && post.media.length > 0 && (
                <div className="relative group aspect-square bg-soft-surface overflow-hidden">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentMediaIndex}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="w-full h-full"
                        >
                            {post.media[currentMediaIndex].type === 'video' ? (
                                <video src={post.media[currentMediaIndex].url} controls className="w-full h-full object-cover" />
                            ) : (
                                <img src={post.media[currentMediaIndex].url} alt="" className="w-full h-full object-cover" />
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {post.media.length > 1 && (
                        <>
                            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
                                <button
                                    onClick={() => setCurrentMediaIndex(prev => Math.max(0, prev - 1))}
                                    className={`p-2 bg-background/80 backdrop-blur-md rounded-full text-primary pointer-events-auto transition-all ${currentMediaIndex === 0 ? 'opacity-0' : 'opacity-100'}`}
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <button
                                    onClick={() => setCurrentMediaIndex(prev => Math.min(post.media.length - 1, prev + 1))}
                                    className={`p-2 bg-background/80 backdrop-blur-md rounded-full text-primary pointer-events-auto transition-all ${currentMediaIndex === post.media.length - 1 ? 'opacity-0' : 'opacity-100'}`}
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                            <div className="absolute bottom-4 inset-x-0 flex justify-center gap-1.5">
                                {post.media.map((_, idx) => (
                                    <div 
                                        key={idx} 
                                        className={`w-1.5 h-1.5 rounded-full transition-all ${idx === currentMediaIndex ? 'bg-primary w-4' : 'bg-background/50'}`} 
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* Content */}
            <div className="p-8">
                {post.text && (
                    <div className="px-8 pb-6">
                        <p className="text-[#333] text-[15px] font-normal leading-[1.7] tracking-dynamic whitespace-pre-wrap">
                            {post.text}
                        </p>
                    </div>
                )}
                {/* Actions */}
                <div className="flex items-center justify-between border-t border-divider pt-6">
                    <div className="flex items-center gap-6">
                        <button 
                            onClick={() => onLike(post._id)}
                            className={`flex items-center gap-2 transition-all ${isLiked ? 'text-red-500 scale-110' : 'text-text-muted hover:text-primary'}`}
                        >
                            <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} />
                            <span className="text-xs font-bold">{post.likes.length}</span>
                        </button>
                        <button 
                            onClick={() => setShowComments(!showComments)}
                            className="flex items-center gap-2 text-text-muted hover:text-primary transition-all"
                        >
                            <MessageCircle size={20} />
                            <span className="text-xs font-bold">{post.comments.length}</span>
                        </button>
                    </div>
                    <button className="text-text-muted hover:text-primary transition-all">
                        <Send size={20} />
                    </button>
                </div>

                {/* Comments Section */}
                <AnimatePresence>
                    {showComments && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="mt-8 pt-8 border-t border-divider/50 space-y-6">
                                {post.comments.map((comment, idx) => (
                                    <div key={idx} className="flex gap-3">
                                        <div className="w-8 h-8 rounded-full bg-soft-surface border border-divider overflow-hidden flex-shrink-0">
                                            {comment.userId.profilePicture ? (
                                                <img src={comment.userId.profilePicture} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-[10px] text-primary font-serif">{comment.userId.firstName[0]}</div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="bg-soft-surface p-3 rounded-2xl rounded-tl-none">
                                                <p className="text-[10px] font-bold text-primary mb-1 uppercase tracking-tight">
                                                    {comment.userId.firstName} {comment.userId.lastName}
                                                </p>
                                                <p className="text-xs text-text-secondary leading-normal">{comment.text}</p>
                                            </div>
                                            <p className="text-[8px] text-text-muted mt-1 px-1 uppercase tracking-tighter">
                                                {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                ))}

                                <form onSubmit={handleCommentSubmit} className="flex gap-3 pt-4">
                                    <input
                                        type="text"
                                        placeholder="Add a thoughtful comment..."
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        className="flex-1 bg-soft-surface border border-divider rounded-full px-4 py-2 text-xs focus:outline-none focus:border-primary transition-colors"
                                    />
                                    <button 
                                        type="submit"
                                        disabled={!commentText.trim()}
                                        className="bg-primary text-background p-2 rounded-full disabled:opacity-50 transition-all hover:shadow-md"
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default PostCard;
