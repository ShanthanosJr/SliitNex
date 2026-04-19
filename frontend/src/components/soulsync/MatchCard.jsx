import React from 'react';
import { motion } from 'framer-motion';

const MatchCard = ({ profile, score, commonInterests, commonGenres, commonArtists, onOpenChat, index = 0 }) => {
    const hasMusicOverlap = (commonGenres?.length > 0) || (commonArtists?.length > 0);

    return (
        <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: index * 0.1 }}
            whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0,0,0,0.12)' }}
            className="bg-surface rounded-[24px] p-8 border border-divider flex flex-col transition-shadow duration-[400ms]"
        >
            <div className="w-full aspect-[4/5] bg-soft-surface rounded-[16px] mb-6 overflow-hidden flex items-center justify-center">
                {(() => {
                    // Resolve photo: prefer the profilePictures array, fall back to the legacy singular field
                    const photos = Array.isArray(profile.profilePictures) ? profile.profilePictures.filter(Boolean) : [];
                    const photoSrc = photos.length > 0 ? photos[0] : (profile.profilePicture || null);
                    return photoSrc ? (
                        <motion.img
                            src={photoSrc}
                            alt="Avatar"
                            className="w-full h-full object-cover"
                            initial={{ scale: 1.06, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.5, ease: 'easeOut' }}
                            onError={(e) => { e.target.style.display = 'none'; }}
                        />
                    ) : (
                        <span className="font-serif text-6xl text-primary opacity-50">{profile.firstName[0]}</span>
                    );
                })()}
            </div>

            <div className="flex justify-between items-start mb-2">
                <div>
                    <h3 className="font-serif text-2xl text-text leading-tight mb-1">
                        {profile.firstName} {profile.lastName}{' '}
                        <span className="font-sans text-sm tracking-normal text-text-muted">({profile.age})</span>
                    </h3>
                    <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">
                        {profile.gender} • Yr {profile.year} S{profile.semester}
                    </p>
                    {hasMusicOverlap && (
                        <p className="text-[10px] font-medium text-primary mt-1 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
                            </svg>
                            Music vibe: {[
                                commonGenres?.length > 0 ? `${commonGenres.length} genre${commonGenres.length > 1 ? 's' : ''}` : null,
                                commonArtists?.length > 0 ? `${commonArtists.length} artist${commonArtists.length > 1 ? 's' : ''}` : null
                            ].filter(Boolean).join(' · ')}
                        </p>
                    )}
                </div>
                <motion.div
                    className="bg-soft-surface px-3 py-1 rounded border border-divider"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3 + index * 0.06, type: 'spring', stiffness: 220 }}
                >
                    <span className="text-[10px] font-bold tracking-widest block text-center">SCORE</span>
                    <span className="text-sm font-serif text-primary block text-center">{score}</span>
                </motion.div>
            </div>

            <p className="text-sm my-6 font-light leading-relaxed text-text italic flex-1">
                "{profile.bio || 'No bio provided.'}"
            </p>

            <div className="mb-8 flex flex-wrap gap-2">
                {commonInterests && commonInterests.map((int, i) => (
                    <motion.span
                        key={i}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.25 + i * 0.05 }}
                        className="text-[10px] uppercase tracking-widest bg-transparent border border-divider text-text-secondary px-3 py-1 rounded-full"
                    >
                        {int}
                    </motion.span>
                ))}
            </div>

            <motion.button
                onClick={() => onOpenChat(profile._realId || profile._id)}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                className="w-full group pb-2 border-b border-divider hover:border-text transition-colors text-left flex justify-between items-center cursor-pointer"
            >
                <span className="text-sm tracking-widest uppercase font-bold text-text-secondary group-hover:text-text transition-colors">
                    Open Chat
                </span>
                <span className="text-text-secondary group-hover:text-text transition-colors">&rarr;</span>
            </motion.button>
        </motion.div>
    );
};

export default MatchCard;
