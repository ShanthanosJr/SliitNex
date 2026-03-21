import React from 'react';
import { useSelector } from 'react-redux';

const ConversationList = ({ conversations, activeConversationId, onSelectConversation }) => {
    const { user } = useSelector((state) => state.auth);

    if (!conversations || conversations.length === 0) {
        return <p className="opacity-50 font-serif text-xl italic text-center mt-10">No active chats yet.</p>;
    }

    return (
        <div className="flex flex-col h-full">
            {conversations.map(conv => {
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
        </div>
    );
};

export default ConversationList;
