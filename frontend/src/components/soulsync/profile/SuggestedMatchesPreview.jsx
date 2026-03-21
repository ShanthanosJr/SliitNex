import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMatches } from '../../../redux/slices/soulSyncSlice';

const SuggestedMatchesPreview = () => {
    const dispatch = useDispatch();
    const { feed, needsRefresh } = useSelector(state => state.soulSync);

    useEffect(() => {
        if (feed.length === 0 || needsRefresh) {
            dispatch(fetchMatches(10));
        }
        // eslint-disable-next-line
    }, [needsRefresh]);

    const matchesPreview = feed.slice(0, 3);

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="w-full bg-surface border border-divider rounded-3xl p-10 md:p-12 shadow-[0_2px_10px_rgba(0,0,0,0.02)] mt-12 mb-12"
        >
            <div className="flex justify-between items-end mb-10">
                <div>
                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-3 block">Discovery Link</span>
                    <h2 className="font-serif text-4xl text-primary">Suggested Synergy</h2>
                </div>
                <Link to="/soulsync/discover" className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D6C4B2] hover:text-text transition-colors border-b border-transparent hover:border-text pb-1 hidden sm:block">
                    Explore Ecosystem &rarr;
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {matchesPreview.length > 0 ? matchesPreview.map((match, idx) => (
                    <Link to="/soulsync/discover" key={idx} className="group bg-soft-surface border border-divider rounded-2xl p-6 hover:-translate-y-2 hover:shadow-strong transition-all duration-500">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-16 h-16 rounded-full overflow-hidden bg-background border border-divider shrink-0">
                                {match.profile.profilePicture ? (
                                    <img src={match.profile.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="w-full h-full flex items-center justify-center text-2xl">{match.profile.incognitoAvatar || match.profile.firstName?.[0] || '✨'}</span>
                                )}
                            </div>
                            <div>
                                <h3 className="font-serif text-xl text-primary leading-tight mb-1 group-hover:text-black transition-colors">
                                    {match.profile.firstName} {match.profile.lastName}
                                </h3>
                                <span className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#8B9271] block">Match: {match.score}%</span>
                            </div>
                        </div>
                        <p className="text-xs text-text-secondary font-light italic line-clamp-2">
                            "{match.profile.bio || 'Silence speaks volumes.'}"
                        </p>
                    </Link>
                )) : (
                    <div className="col-span-3 text-center py-12 border border-dashed border-divider rounded-2xl bg-background/50">
                        <p className="text-text-secondary font-light">The ecosystem is quiet right now. Check back later.</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default SuggestedMatchesPreview;
