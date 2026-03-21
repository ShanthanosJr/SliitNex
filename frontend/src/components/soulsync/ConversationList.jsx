import React from 'react';
import { useSelector } from 'react-redux';

const ConversationList = ({ conversations, activeConversationId, onSelectConversation }) => {
    const { user } = useSelector((state) => state.auth);

    if (!conversations || conversations.length === 0) {
        return <p className="opacity-50 p-4 font-bold text-center mt-10">No active chats yet.</p>;
    }

    return (
        <div className="flex flex-col space-y-1 h-full">
            {conversations.map(conv => {
                const partner = conv.participants.find(p => p._id !== user._id) || conv.participants[0];
                const isActive = activeConversationId === conv._id;

                return (
                    <div
                        key={conv._id}
                        onClick={() => onSelectConversation(conv._id)}
                        className={`cursor-pointer p-4 border-b border-border transition-colors flex items-center space-x-3 ${isActive ? 'bg-primary/10 border-l-4 border-l-primary' : 'hover:bg-hover'}`}
                    >
                        <div className="w-12 h-12 bg-surface border border-border rounded-full flex items-center justify-center font-bold text-primary shrink-0 overflow-hidden">
                            {partner.profilePicture ? (
                                <img src={partner.profilePicture} alt="avatar" className="w-full h-full object-cover" />
                            ) : (
                                partner.firstName[0]
                            )}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="font-bold truncate">{partner.firstName} {partner.lastName}</p>
                            <p className="text-xs opacity-60 truncate">{conv.lastMessage || 'Start a conversation...'}</p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default ConversationList;
