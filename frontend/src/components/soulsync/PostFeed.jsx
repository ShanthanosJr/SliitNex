import React from 'react';
import PostCard from './PostCard';
import CreatePostCard from './CreatePostCard';
import { motion } from 'framer-motion';

const PostFeed = ({ posts, currentUser, onLike, onComment, onDelete, onCreatePost, loading, pagination, onLoadMore }) => {
    if (loading && posts.length === 0) {
        return (
            <div className="space-y-8 animate-pulse">
                <div className="bg-surface border border-divider rounded-3xl h-48" />
                {[1, 2].map(n => (
                    <div key={n} className="bg-surface border border-divider rounded-3xl h-96" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-16 mt-8">
            <CreatePostCard currentUser={currentUser} onCreatePost={onCreatePost} />

            {posts.length === 0 ? (
                <div className="py-32 text-center border-y border-divider/10 bg-soft-surface/20 rounded-[3rem]">
                    <p className="font-serif text-3xl text-primary opacity-30 italic">Silence of the Journal...</p>
                    <p className="text-sm font-serif italic text-text-muted mt-4">Connect with others to fill these pages with moments.</p>
                </div>
            ) : (
                <div className="space-y-24">
                    {posts.map(post => (
                        <PostCard
                            key={post._id}
                            post={post}
                            currentUser={currentUser}
                            onLike={onLike}
                            onComment={onComment}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            )}

            {pagination.page < pagination.pages && (
                <div className="flex justify-center py-16">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onLoadMore}
                        disabled={loading}
                        className="px-12 py-4 bg-soft-surface/50 border border-divider/10 text-primary font-serif italic text-sm rounded-full hover:bg-surface transition-all disabled:opacity-50"
                    >
                        {loading ? 'gathering moments...' : 'read more entries'}
                    </motion.button>
                </div>
            )}
        </div>
    );
};

export default PostFeed;
