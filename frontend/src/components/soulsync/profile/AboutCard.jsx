import React from 'react';
import { motion } from 'framer-motion';

const AboutCard = ({ user }) => {
    if (!user) return null;
    
    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-surface border border-divider p-10 md:p-12 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] h-full flex flex-col"
        >
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-6 block">The Narrative</span>
            <h2 className="font-serif text-4xl text-primary mb-8">About Me</h2>
            <p className="text-text-secondary font-light leading-[1.8] mb-10 text-base md:text-lg flex-1">
                {user.bio || 'This user has not authored their story yet. Connect to discover more about their personality and aspirations.'}
            </p>

            {/* Music Section */}
            {((user.favoriteGenres && user.favoriteGenres.length > 0) || 
              (user.favoriteArtists && user.favoriteArtists.length > 0) || 
              (user.favoriteTracks && user.favoriteTracks.length > 0)) && (
                <div className="py-8 border-t border-divider/50">
                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-6 block">Pulse & Rhythm</span>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Genres & Artists */}
                        <div className="space-y-6">
                            {user.favoriteGenres && user.favoriteGenres.length > 0 && (
                                <div>
                                    <span className="text-[10px] font-bold uppercase text-text-muted mb-3 block opacity-70 tracking-wider">Favorite Genres</span>
                                    <div className="flex flex-wrap gap-2">
                                        {user.favoriteGenres.map((genre, idx) => (
                                            <span key={idx} className="text-[10px] bg-primary/5 text-primary border border-primary/20 px-2.5 py-1 rounded-md font-medium">
                                                {genre}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {(user.favoriteArtists && user.favoriteArtists.length > 0) ? (
                                <div>
                                    <span className="text-[10px] font-bold uppercase text-text-muted mb-3 block opacity-70 tracking-wider">Top Artists</span>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                                        {user.favoriteArtists.filter(Boolean).map((artist, idx) => (
                                            <span key={idx} className="text-sm text-text-secondary font-serif italic">
                                                {typeof artist === 'string' ? artist : (artist.name || artist.title || 'Unknown Artist')}
                                                {idx < user.favoriteArtists.length - 1 ? ',' : ''}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                user.favoriteArtists && console.log('[AboutCard Debug] favoriteArtists existed but length was 0:', user.favoriteArtists)
                            )}
                        </div>

                        {/* Tracks */}
                        {user.favoriteTracks && user.favoriteTracks.length > 0 && (
                            <div>
                                <span className="text-[10px] font-bold uppercase text-text-muted mb-3 block opacity-70 tracking-wider">Favorite Tracks</span>
                                <div className="space-y-2">
                                    {user.favoriteTracks.slice(0, 3).map((track, idx) => (
                                        <div key={idx} className="flex items-center justify-between gap-4 p-3 bg-soft-surface/50 border border-divider/50 rounded-xl hover:border-primary/30 transition-all group">
                                            <div className="overflow-hidden">
                                                <p className="text-xs font-bold text-text truncate">{track.title}</p>
                                                <p className="text-[10px] text-text-muted truncate">{track.artist}</p>
                                            </div>
                                            {track.url && (
                                                <a
                                                    href={track.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="px-3 py-1 bg-surface border border-divider rounded-lg text-[9px] font-bold uppercase tracking-widest hover:bg-primary hover:text-background transition-all whitespace-nowrap opacity-0 group-hover:opacity-100"
                                                >
                                                    Open
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {Array.isArray(user.funActivities) && user.funActivities.length > 0 && (
                <div className="pt-8 border-t border-divider/50">
                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-4 block">Ideal Hangout Spots</span>
                    <div className="flex flex-wrap gap-2">
                        {user.funActivities.map((activity, idx) => (
                            <span 
                                key={idx} 
                                className="px-3 py-1.5 bg-primary/5 border border-primary/20 text-primary text-[10px] uppercase tracking-widest rounded-full font-medium"
                            >
                                {activity}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default AboutCard;
