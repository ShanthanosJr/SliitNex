import React from 'react';

const MatchCard = ({ profile, score, commonInterests, onOpenChat }) => {
    return (
        <div className="bg-surface rounded-xl p-6 border border-border flex flex-col hover:shadow-lg transition-transform hover:-translate-y-1">
            <div className="flex items-center mb-4 space-x-4">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center font-black text-2xl text-primary shrink-0 overflow-hidden">
                    {profile.profilePicture ? (
                        <img src={profile.profilePicture} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                        profile.firstName[0]
                    )}
                </div>
                <div>
                    <h3 className="font-bold text-lg">
                        {profile.firstName} {profile.lastName} <span className="text-sm opacity-60">({profile.age})</span>
                    </h3>
                    <p className="text-xs opacity-70 italic">{profile.gender} • Yr {profile.year} S{profile.semester}</p>
                </div>
            </div>

            <p className="text-sm mb-4 italic opacity-80 flex-1">"{profile.bio || 'No bio provided.'}"</p>

            <div className="mb-2">
                <span className="text-xs font-semibold opacity-70 uppercase tracking-widest">Match Score: {score}</span>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
                {commonInterests && commonInterests.map((int, i) => (
                    <span key={i} className="text-xs bg-accent/20 text-accent px-2 py-1 rounded-full font-semibold">{int}</span>
                ))}
            </div>

            <button
                onClick={() => onOpenChat(profile._realId || profile._id)}
                className="w-full py-2 bg-primary text-background font-bold rounded hover:opacity-90 transition-opacity mt-auto"
            >
                💬 Open Chat
            </button>
        </div>
    );
};

export default MatchCard;
