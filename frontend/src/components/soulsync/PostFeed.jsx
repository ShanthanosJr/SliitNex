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
        <div className="space-y-4">
            <CreatePostCard currentUser={currentUser} onCreatePost={onCreatePost} />

            {posts.length === 0 ? (
                <div className="py-20 text-center border border-dashed border-divider rounded-3xl bg-soft-surface">
                    <p className="font-serif text-2xl text-primary opacity-40">The feed is quiet...</p>
                    <p className="text-sm text-text-muted mt-2">Connect with more students to see their updates here.</p>
                </div>
            ) : (
                posts.map(post => (
                    <PostCard
                        key={post._id}
                        post={post}
                        currentUser={currentUser}
                        onLike={onLike}
                        onComment={onComment}
                        onDelete={onDelete}
                    />
                ))
            )}

            {pagination.page < pagination.pages && (
                <div className="flex justify-center py-8">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onLoadMore}
                        disabled={loading}
                        className="px-8 py-3 bg-soft-surface border border-divider text-primary text-[10px] font-bold uppercase tracking-widest rounded-full hover:bg-surface transition-all disabled:opacity-50"
                    >
                        {loading ? 'Gathering updates...' : 'Load more posts'}
                    </motion.button>
                </div>
            )}
        </div>
    );
};

export default PostFeed;
