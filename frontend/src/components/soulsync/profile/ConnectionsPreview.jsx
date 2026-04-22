import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchConnections } from '../../../redux/slices/soulSyncSlice';

const ConnectionsPreview = () => {
    const dispatch = useDispatch();
    const { connections, needsRefresh } = useSelector(state => state.soulSync);

    useEffect(() => {
        if (connections.accepted.length === 0 && connections.pending.length === 0 && connections.saved.length === 0 || needsRefresh) {
            dispatch(fetchConnections());
        }
        // eslint-disable-next-line
    }, [needsRefresh]);

    const acceptedConns = connections.accepted.slice(0, 5);

    return (
        <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-surface border border-divider p-10 md:p-12 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] h-full flex flex-col justify-between"
        >
            <div>
                <div className="flex justify-between items-end mb-10">
                    <div>
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-3 block">Network</span>
                        <h2 className="font-serif text-4xl text-primary">Connections</h2>
                    </div>
                    <Link to="/soulsync/connections" className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D6C4B2] hover:text-text transition-colors border-b border-transparent hover:border-text pb-1">
                        View Network &rarr;
                    </Link>
                </div>

                {acceptedConns.length > 0 ? (
                    <div className="flex -space-x-6">
                        {acceptedConns.map((c, i) => (
                            <div key={i} className="w-20 h-20 rounded-full border-4 border-surface overflow-hidden bg-soft-surface flex items-center justify-center shrink-0 shadow-sm relative z-10 hover:z-20 hover:scale-110 transition-transform duration-300">
                                {c.profilePicture ? (
                                    <img src={c.profilePicture} alt={c.firstName} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-2xl">{c.isIncognito ? (c.incognitoAvatar || '✨') : (c.firstName?.[0] || '✨')}</span>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-base text-text-secondary font-light border border-dashed border-divider p-8 text-center rounded-2xl bg-background/50">
                        Your network is currently an empty canvas.
                    </div>
                )}
            </div>
            
            <p className="text-sm text-text-secondary font-light mt-10">
                A carefully curated circle reflects a strong ecosystem identity.
            </p>
        </motion.div>
    );
};

export default ConnectionsPreview;
