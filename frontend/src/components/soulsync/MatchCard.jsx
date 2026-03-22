import React from 'react';

const MatchCard = ({ profile, score, commonInterests, onOpenChat }) => {
    return (
        <div className="bg-surface rounded-[24px] p-8 border border-divider flex flex-col hover:shadow-strong transition-all duration-[400ms] hover:-translate-y-2">
            <div className="w-full aspect-[4/5] bg-soft-surface rounded-[16px] mb-6 overflow-hidden flex items-center justify-center">
                {profile.profilePictures && profile.profilePictures.length > 0 ? (
                    <img src={profile.profilePictures[0]} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                    <span className="font-serif text-6xl text-primary opacity-50">{profile.firstName[0]}</span>
                )}
            </div>
            
            <div className="flex justify-between items-start mb-2">
                <div>
                    <h3 className="font-serif text-2xl text-text leading-tight mb-1">
                        {profile.firstName} {profile.lastName} <span className="font-sans text-sm tracking-normal text-text-muted">({profile.age})</span>
                    </h3>
                    <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">{profile.gender} • Yr {profile.year} S{profile.semester}</p>
                </div>
                <div className="bg-soft-surface px-3 py-1 rounded border border-divider">
                    <span className="text-[10px] font-bold tracking-widest block text-center">SCORE</span>
                    <span className="text-sm font-serif text-primary block text-center">{score}</span>
                </div>
            </div>

            <p className="text-sm my-6 font-light leading-relaxed text-text italic flex-1">"{profile.bio || 'No bio provided.'}"</p>

            <div className="mb-8 flex flex-wrap gap-2">
                {commonInterests && commonInterests.map((int, i) => (
                    <span key={i} className="text-[10px] uppercase tracking-widest bg-transparent border border-divider text-text-secondary px-3 py-1 rounded-full">{int}</span>
                ))}
            </div>

            <button
                onClick={() => onOpenChat(profile._realId || profile._id)}
                className="w-full group pb-2 border-b border-divider hover:border-text transition-colors text-left flex justify-between items-center"
            >
                <span className="text-sm tracking-widest uppercase font-bold text-text-secondary group-hover:text-text transition-colors">Open Chat</span>
                <span className="text-text-secondary group-hover:text-text transition-colors">&rarr;</span>
            </button>
        </div>
    );
};

export default MatchCard;
