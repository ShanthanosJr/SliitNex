import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useChatSocket } from '../../hooks/useChatSocket';
import { useSoulSync } from '../../hooks/useSoulSync';
import SuggestedOpeners from './SuggestedOpeners';
import EmojiPicker from './EmojiPicker';
import MediaUpload from './MediaUpload';
import VoiceRecorder from './VoiceRecorder';
import MediaMessage from './MediaMessage';
import MessageReactions from './MessageReactions';
import CommunityProfile from './CommunityProfile';
import SubgroupManager from './SubgroupManager';

// Normalise sender field: can be a string ID or a populated { _id, ... } object
const getSenderId = (sender) => {
    if (!sender) return '';
    if (typeof sender === 'string') return sender;
    if (typeof sender === 'object' && sender._id) return String(sender._id);
    return String(sender);
};

const ChatWindow = ({ conversationId, targetUserId, onConversationCreated }) => {
    const { user } = useSelector(state => state.auth);
    const { apiCall } = useSoulSync();
    const navigate = useNavigate();

    const [conversation, setConversation] = useState(null);
    const [msgInput, setMsgInput] = useState('');
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [showMediaUpload, setShowMediaUpload] = useState(false);
    const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
    const [showHeaderMenu, setShowHeaderMenu] = useState(false);
    const [showCommunityProfile, setShowCommunityProfile] = useState(false);
    const [showSubgroupManager, setShowSubgroupManager] = useState(false);
    const messagesEndRef = useRef(null);

    const { messages, loadInitialMessages, typingUsers, emitTyping } = useChatSocket(conversationId);

    const formatTimeAgo = (date) => {
        if (!date) return 'Active now';
        const now = new Date();
        const diff = now - new Date(date);
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Active now';
        if (minutes < 60) return `Active ${minutes}m ago`;
        if (hours < 24) return `Active ${hours}h ago`;
        if (days < 7) return `Active ${days}d ago`;
        return `Active ${new Date(date).toLocaleDateString()}`;
    };

    // Initial Fetch
    useEffect(() => {
        if (!conversationId && !targetUserId) return;

        if (!conversationId && targetUserId) {
            // Fetch partner profile to build a local conversation preview
            const loadPartner = async () => {
                try {
                    const data = await apiCall(`/profile/${targetUserId}`);
                    if (data.success) {
                        setConversation({
                            participants: [user, data.profile]
                        });
                    }
                } catch(e) { console.error('Failed to resolve target ID', e); }
            };
            loadPartner();
            return;
        }

        const loadChat = async () => {
            try {
                const data = await apiCall(`/conversations/${conversationId}`);
                setConversation(data.conversation);
                loadInitialMessages(data.messages);
                scrollToBottom();
            } catch (err) {
                console.error("Failed to load conversation", err);
            }
        };
        loadChat();
    // eslint-disable-next-line
    }, [conversationId, targetUserId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages, typingUsers]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!msgInput.trim()) return;

        await sendMessage({ content: msgInput.trim(), type: 'text' });
        setMsgInput('');
        emitTyping(false);
    };

    const sendMessage = async (messageData) => {
        // Determine partner ID for private chats
        let partnerId = targetUserId;
        if (!partnerId && conversation?.type === 'private' && conversation?.participants) {
            const partner = conversation.participants.find(p => String(p._id) !== String(user?._id));
            partnerId = partner?._realId || partner?._id;
        }

        try {
            const apiEndpoint = conversationId
                ? `/conversations/${conversationId}/message`
                : `/conversations/message`;

            const res = await apiCall(apiEndpoint, 'POST', {
                ...messageData,
                receiverId: partnerId,
                communityId: conversation?.communityId?._id || conversation?.communityId,
                groupId: conversation?.groupId?._id || conversation?.groupId
            });

            if (!conversationId && res.conversationId) {
                // First message in a new chat — navigate without hard reload
                if (onConversationCreated) onConversationCreated(res.conversationId);
                navigate(`/soulsync/chat/${res.conversationId}`, { replace: true });
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleEmojiSelect = (emoji) => {
        setMsgInput(prev => prev + emoji);
        setShowEmojiPicker(false);
    };

    const handleMediaSelect = async (files) => {
        for (const file of files) {
            await sendMessage({
                type: file.type,
                mediaUrl: file.url,
                fileName: file.filename,
                fileSize: file.size
            });
        }
    };

    const handleVoiceRecordingComplete = async (voiceData) => {
        await sendMessage(voiceData);
        setShowVoiceRecorder(false);
    };

    const handleReactionUpdate = () => {
        if (conversationId) {
            const loadChat = async () => {
                try {
                    const data = await apiCall(`/conversations/${conversationId}`);
                    loadInitialMessages(data.messages);
                } catch (err) {
                    console.error("Failed to refresh messages", err);
                }
            };
            loadChat();
        }
    };

    if (!conversationId && !targetUserId) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
                <p className="font-serif text-3xl md:text-4xl text-text-muted italic">Select a conversation.</p>
                <p className="text-text-secondary font-light max-w-sm">Or head back to the matches collection to find new connections.</p>
            </div>
        );
    }

    if (!conversation) {
        return <div className="flex-1 flex items-center justify-center font-serif text-xl italic text-text-muted">Loading...</div>;
    }

    const isPrivate = !conversation.type || conversation.type === 'private';
    const partner = isPrivate ? (conversation.participants.find(p => String(p._id) !== String(user._id)) || conversation.participants[0]) : null;
    
    const displayName = isPrivate 
        ? `${partner?.firstName || ''} ${partner?.lastName || ''}`.trim()
        : (conversation.communityId?.name || conversation.groupId?.name || 'Group Chat');
        
    const displayAvatar = isPrivate
        ? partner?.profilePicture
        : (conversation.communityId?.avatar || conversation.groupId?.avatar);

    const getInitials = (name) => {
        if (!name) return '?';
        const parts = name.split(' ');
        if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
        return parts[0][0].toUpperCase();
    };

    const getAvatarColor = (name) => {
        if (!name) return 'bg-primary/10';
        const colors = [
            'bg-blue-100 text-blue-600',
            'bg-purple-100 text-purple-600',
            'bg-emerald-100 text-emerald-600',
            'bg-rose-100 text-rose-600',
            'bg-amber-100 text-amber-600',
            'bg-indigo-100 text-indigo-600'
        ];
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    };

    const isUrl = displayAvatar && (displayAvatar.startsWith('http') || displayAvatar.startsWith('/') || displayAvatar.startsWith('data:image'));
    const initials = getInitials(displayName);
    const avatarColor = getAvatarColor(displayName);

    return (
        <div className="flex-1 flex flex-col h-full relative">
            {/* Header */}
            <div className="p-8 border-b border-divider bg-surface flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-4">
                    <div
                        className={`w-12 h-12 rounded-full shadow-sm flex items-center justify-center font-serif text-2xl overflow-hidden cursor-pointer ${isUrl ? 'bg-soft-surface' : avatarColor}`}
                        onClick={() => {
                            if (isPrivate && partner) {
                                navigate(`/soulsync/profile/view/${partner._id}`);
                            } else if (conversation.communityId) {
                                setShowCommunityProfile(true);
                            }
                        }}
                    >
                        {isUrl ? (
                            <img src={displayAvatar} alt="Avatar" className="w-full h-full object-cover rounded-full" />
                        ) : (
                            <span className="font-bold tracking-tighter">{displayAvatar && !displayAvatar.startsWith('http') ? displayAvatar : initials}</span>
                        )}
                    </div>
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2 cursor-pointer" onClick={() => (conversation.communityId || conversation.groupId) && setShowCommunityProfile(true)}>
                            <span className="font-serif text-2xl text-primary">{displayName}</span>
                            {!isPrivate && (
                                <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded uppercase font-bold tracking-tighter">
                                    {conversation.type}
                                </span>
                            )}
                        </div>
                        <div className="flex flex-col text-xs text-text-muted font-light space-y-1">
                            <span>{formatTimeAgo(conversation?.lastUpdated)}</span>
                            {isPrivate && partner && (
                                <span>
                                    Goal: {partner.relationshipGoals || 'Networking'}
                                </span>
                            )}
                            {!isPrivate && (
                                <span>
                                    {conversation.communityId?.description || conversation.groupId?.description || 'Community hub'}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex items-center space-x-4">
                    {user.isIncognito && (
                        <span className="text-[10px] uppercase tracking-widest bg-transparent border border-divider text-text-secondary px-3 py-1 rounded-full">Incognito</span>
                    )}

                    {/* Chat Management Menu */}
                    <div className="relative">
                        <button
                            onClick={() => setShowHeaderMenu(!showHeaderMenu)}
                            className="p-2 hover:bg-soft-surface rounded-full text-text-muted hover:text-primary transition-colors"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />
                            </svg>
                        </button>

                        {showHeaderMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-surface border border-divider rounded-xl shadow-strong py-2 z-50 animate-scale-in">
                                <button
                                    onClick={async () => {
                                        setShowHeaderMenu(false);
                                        await apiCall(`/conversations/${conversationId}/pin`, 'PATCH');
                                        if (onConversationCreated) onConversationCreated(); // Use this to refresh sidebar
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm hover:bg-soft-surface transition-colors flex items-center gap-2"
                                >
                                    <span>{conversation?.isPinned ? '📌 Unpin Chat' : '📌 Pin Chat'}</span>
                                </button>
                                <button
                                    onClick={async () => {
                                        setShowHeaderMenu(false);
                                        await apiCall(`/conversations/${conversationId}/favorite`, 'PATCH');
                                        if (onConversationCreated) onConversationCreated();
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm hover:bg-soft-surface transition-colors flex items-center gap-2"
                                >
                                    <span>{conversation?.isFavorite ? '❤️ Remove Favorite' : '❤️ Add to Favorites'}</span>
                                </button>
                                <div className="border-t border-divider my-1"></div>
                                <button
                                    onClick={async () => {
                                        setShowHeaderMenu(false);
                                        if (window.confirm('Are you sure you want to delete this chat?')) {
                                            await apiCall(`/conversations/${conversationId}`, 'DELETE');
                                            navigate('/soulsync/chat', { replace: true });
                                            if (onConversationCreated) onConversationCreated();
                                        }
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm hover:bg-red-50 text-red-500 transition-colors flex items-center gap-2"
                                >
                                    <span>🗑️ Delete Chat</span>
                                </button>
                                {conversation.type === 'community' && conversation.communityId?.admins?.includes(user._id) && (
                                    <>
                                        <div className="border-t border-divider my-1"></div>
                                        <button
                                            onClick={() => {
                                                setShowHeaderMenu(false);
                                                setShowSubgroupManager(true);
                                            }}
                                            className="w-full text-left px-4 py-2 text-sm hover:bg-soft-surface transition-colors flex items-center gap-2 text-primary"
                                        >
                                            <span>➕ Create Subgroup</span>
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-surface">
                {messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center text-text-muted">
                            <p className="font-serif text-xl mb-2">No messages yet</p>
                            <p className="text-sm">Start the conversation!</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.map((msg, i) => {
                            // ✅ Fix: sender can be a string id OR a populated object — normalise both
                            const isMe = getSenderId(msg.sender) === String(user._id);
                            return (
                                <div key={msg._id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}>
                                    <div className="relative max-w-[75%]">
                                        {!isMe && !isPrivate && msg.sender && (
                                            <span className="text-[10px] text-text-muted mb-1 block ml-2">
                                                {typeof msg.sender === 'object' ? `${msg.sender.firstName} ${msg.sender.lastName}` : 'User'}
                                            </span>
                                        )}
                                        <div className={`px-6 py-4 rounded-[20px] shadow-sm ${isMe ? 'bg-primary text-background rounded-tr-sm' : 'bg-soft-surface text-text rounded-tl-sm'}`}>
                                            {(!msg.type || msg.type === 'text') && msg.content ? (
                                                <p className="text-sm font-light leading-relaxed">{msg.content}</p>
                                            ) : (msg.type === 'image' || msg.type === 'document' || msg.type === 'audio') ? (
                                                <MediaMessage message={msg} isMe={isMe} />
                                            ) : (
                                                <p className="text-sm font-light leading-relaxed text-text-muted italic">
                                                    {msg.type ? `Unsupported message type: ${msg.type}` : 'Message content unavailable'}
                                                </p>
                                            )}
                                        </div>
                                        <MessageReactions
                                            messageId={msg._id}
                                            reactions={msg.reactions || []}
                                            onReactionUpdate={handleReactionUpdate}
                                        />
                                    </div>
                                </div>
                            );
                        })}

                        {typingUsers.size > 0 && Array.from(typingUsers).filter(id => id !== user._id).map(id => (
                            <div key={id} className="flex justify-start">
                                <div className="max-w-[75%] px-6 py-4 rounded-[20px] bg-soft-surface text-text-muted rounded-tl-sm italic text-xs font-serif">
                                    Typing...
                                </div>
                            </div>
                        ))}

                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            {/* Input Form */}
            <div className="bg-surface border-t border-divider shrink-0">
                {/* Suggested Openers */}
                {messages.length === 0 && (
                    <SuggestedOpeners
                        partner={partner}
                        onSelectOpener={(opener) => setMsgInput(opener)}
                    />
                )}

                <form onSubmit={handleSend} className="p-6 flex items-end space-x-3">
                    {/* Attachment Button */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setShowMediaUpload(!showMediaUpload)}
                            className="mb-2 w-10 h-10 rounded-full border border-divider bg-surface flex items-center justify-center text-text-muted hover:bg-soft-surface hover:text-text transition-colors"
                            title="Attach media"
                        >
                            <span className="text-lg">+</span>
                        </button>
                        {showMediaUpload && (
                            <MediaUpload
                                onMediaSelect={handleMediaSelect}
                                onClose={() => setShowMediaUpload(false)}
                            />
                        )}
                    </div>

                    {/* Emoji Button */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                            className="mb-2 w-10 h-10 rounded-full border border-divider bg-surface flex items-center justify-center text-text-muted hover:bg-soft-surface hover:text-text transition-colors"
                            title="Add emoji"
                        >
                            <span className="text-lg">😊</span>
                        </button>
                        {showEmojiPicker && (
                            <EmojiPicker
                                onSelectEmoji={handleEmojiSelect}
                                isOpen={showEmojiPicker}
                                onClose={() => setShowEmojiPicker(false)}
                            />
                        )}
                    </div>

                    {/* Voice Button */}
                    <button
                        type="button"
                        onClick={() => setShowVoiceRecorder(!showVoiceRecorder)}
                        className="mb-2 w-10 h-10 rounded-full border border-divider bg-surface flex items-center justify-center text-text-muted hover:bg-soft-surface hover:text-text transition-colors"
                        title="Record voice note"
                    >
                        <span className="text-lg">🎤</span>
                    </button>

                    <textarea
                        rows="1"
                        className="flex-1 bg-transparent border-b border-divider px-3 py-3 focus:outline-none focus:border-primary text-text placeholder-text-muted transition-colors font-light resize-none overflow-hidden"
                        placeholder="Type a secure message..."
                        value={msgInput}
                        onChange={(e) => {
                            setMsgInput(e.target.value);
                            emitTyping(e.target.value.length > 0);
                        }}
                        onBlur={() => emitTyping(false)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend(e);
                            }
                        }}
                    />

                    <button
                        type="submit"
                        disabled={!msgInput.trim()}
                        className="mb-2 px-6 py-2 rounded-[16px] bg-primary text-background text-xs uppercase tracking-widest font-bold hover:shadow-strong transition-all duration-300 disabled:opacity-50 disabled:shadow-none"
                    >
                        Send
                    </button>
                </form>

                {/* Voice Recorder */}
                {showVoiceRecorder && (
                    <div className="px-6 pb-6">
                        <VoiceRecorder
                            onRecordingComplete={handleVoiceRecordingComplete}
                            onCancel={() => setShowVoiceRecorder(false)}
                        />
                    </div>
                )}
            </div>

            {/* Community Profile Modal */}
            {showCommunityProfile && (conversation.communityId || conversation.groupId) && (
                <CommunityProfile
                    communityId={conversation.communityId?._id || conversation.communityId || conversation.groupId?._id || conversation.groupId}
                    onClose={() => setShowCommunityProfile(false)}
                    onEnterSubgroup={(subgroupId) => {
                        navigate(`/soulsync/chat?groupId=${subgroupId}`);
                        setShowCommunityProfile(false);
                    }}
                    onShowSubgroupManager={() => setShowSubgroupManager(true)}
                />
            )}

            {/* Subgroup Manager Modal */}
            {showSubgroupManager && conversation.communityId && (
                <SubgroupManager
                    communityId={conversation.communityId?._id || conversation.communityId}
                    onClose={() => setShowSubgroupManager(false)}
                    onCreated={() => {
                        setShowSubgroupManager(false);
                        if (onConversationCreated) onConversationCreated();
                    }}
                />
            )}
        </div>
    );
};

export default ChatWindow;
