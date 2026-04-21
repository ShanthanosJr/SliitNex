import React from 'react';
import { motion } from 'framer-motion';

const IdentityCard = ({ user, onVerifyClick }) => {
    if (!user) return null;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-soft-surface border border-divider p-10 md:p-12 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] h-full flex flex-col"
        >
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-6 block">Identity Verification</span>
            <h2 className="font-serif text-4xl text-primary mb-10">Credentials</h2>
            
            <div className="grid grid-cols-2 gap-y-10 gap-x-6 flex-1">
                <div>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-text-muted mb-2">Legal Name</span>
                    <span className="text-base text-text-secondary font-light">{user.firstName} {user.lastName}</span>
                </div>
                <div>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-text-muted mb-2">Age & Gender</span>
                    <span className="text-base text-text-secondary font-light">{user.age || '--'}, {user.gender || '--'}</span>
                </div>
                <div>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-text-muted mb-2">SLIIT ID</span>
                    <span className="text-base text-text-secondary font-light">{user.sliitId || 'Hidden'}</span>
                </div>
                <div>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-text-muted mb-2">Academic Level</span>
                    <span className="text-base text-text-secondary font-light">Year {user.year}, Sem {user.semester}</span>
                </div>
            </div>
            
            <div className="mt-10 pt-8 border-t border-divider/50 flex items-center justify-between">
                <span className="text-xs text-text-secondary font-light">Status</span>
                {user.isVerified ? (
                    <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#8B9271] border border-[#8B9271] px-4 py-1.5 rounded-full bg-background/50 backdrop-blur-sm shadow-sm flex items-center gap-2">
                        <span>Email Verified ✓</span>
                    </span>
                ) : (
                    <button 
                        onClick={onVerifyClick}
                        className="text-[10px] font-bold uppercase tracking-[0.15em] text-red-500 border border-red-500/50 hover:bg-red-500/10 transition-colors px-4 py-1.5 rounded-full shadow-sm cursor-pointer"
                    >
                        Verify Email
                    </button>
                )}
            </div>
        </motion.div>
    );
};

export default IdentityCard;
