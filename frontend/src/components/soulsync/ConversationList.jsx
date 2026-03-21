import React from 'react';
import { useSelector } from 'react-redux';

const ConversationList = ({ conversations, activeConversationId, onSelectConversation, suggestedProfiles = [], onStartChatFromSuggestion }) => {
    const { user } = useSelector((state) => state.auth);

    const hasConversations = conversations && conversations.length > 0;
    const hasSuggestions = suggestedProfiles && suggestedProfiles.length > 0;

    if (!hasConversations && !hasSuggestions) {
        return <p className="opacity-50 font-serif text-xl italic text-center mt-10">No active chats yet.</p>;
    }

    return (
        <div className="flex flex-col h-full">
            {/* Active Conversations */}
            {hasConversations && conversations.map(conv => {
                const partner = conv.participants.find(p => p._id !== user._id) || conv.participants[0];
                const isActive = activeConversationId === conv._id;

                return (
                    <div
                        key={conv._id}
                        onClick={() => onSelectConversation(conv._id)}
                        className={`cursor-pointer p-6 border-b border-divider transition-all duration-300 flex items-center space-x-4 ${isActive ? 'bg-surface border-l-4 border-l-primary' : 'hover:bg-surface/50 border-l-4 border-l-transparent'}`}
                    >
                        <div className="w-12 h-12 bg-surface rounded-full flex items-center justify-center font-serif text-2xl text-primary shrink-0 overflow-hidden shadow-sm">
                            {partner.profilePicture ? (
                                <img src={partner.profilePicture} alt="avatar" className="w-full h-full object-cover" />
                            ) : (
                                partner.firstName[0]
                            )}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="font-serif text-lg text-text truncate leading-tight">{partner.firstName} {partner.lastName}</p>
                            <p className="text-xs font-light text-text-secondary truncate mt-1">{conv.lastMessage || 'Start a conversation...'}</p>
                        </div>
                    </div>
                );
            })}

            {/* Suggested Profiles when no conversations */}
            {!hasConversations && hasSuggestions && (
                <>
                    <div className="p-4 border-b border-divider bg-soft-surface/50">
                        <p className="text-xs font-bold uppercase tracking-widest text-text-muted">Suggested for You</p>
                    </div>
                    {suggestedProfiles.map(profile => (
                        <div
                            key={profile._id}
                            onClick={() => onStartChatFromSuggestion(profile._id)}
                            className="cursor-pointer p-6 border-b border-divider transition-all duration-300 flex items-center space-x-4 hover:bg-surface/50 border-l-4 border-l-transparent"
                        >
                            <div className="w-12 h-12 bg-surface rounded-full flex items-center justify-center font-serif text-2xl text-primary shrink-0 overflow-hidden shadow-sm relative">
                                {profile.profilePicture ? (
                                    <img src={profile.profilePicture} alt="avatar" className="w-full h-full object-cover" />
                                ) : (
                                    profile.firstName?.[0] || '👤'
                                )}
                                <div className="absolute -bottom-1 -right-1 bg-primary text-background text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                                    {profile.compatibility || 0}%
                                </div>
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <p className="font-serif text-lg text-text truncate leading-tight">{profile.firstName} {profile.lastName}</p>
                                <p className="text-xs font-light text-text-secondary truncate mt-1">
                                    {profile.relationshipGoals || 'Networking'} • {profile.year ? `Year ${profile.year}` : ''}
                                </p>
                            </div>
                            <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-xl">&rarr;</span>
                            </div>
                        </div>
                    ))}
                </>
            )}
        </div>
    );
};

export default ConversationList;
