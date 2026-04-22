import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

import { useNavigate, useLocation } from 'react-router-dom';
import { useChatSocket } from '../../hooks/useChatSocket';
import { useSoulSync } from '../../hooks/useSoulSync';
import SuggestedOpeners from './SuggestedOpeners';
import EmojiPicker from './EmojiPicker';
import MediaUpload from './MediaUpload';
import VoiceRecorder from './VoiceRecorder';
import MediaMessage, { StoryReplyContext } from './MediaMessage';
import MessageReactions from './MessageReactions';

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
    const location = useLocation();


    const [conversation, setConversation] = useState(null);
    const [msgInput, setMsgInput] = useState('');
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [showMediaUpload, setShowMediaUpload] = useState(false);
    const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
    const [showMusicPicker, setShowMusicPicker] = useState(false);
    const [myFavorites, setMyFavorites] = useState([]);
    // Ask Nexia reply coach
    const [showNexiaCoach, setShowNexiaCoach] = useState(false);
    const [nexiaSuggestions, setNexiaSuggestions] = useState([]);
    const [nexiaLoading, setNexiaLoading] = useState(false);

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
                    if (data?.success && data?.profile) {
                        setConversation({
                            participants: [user, data.profile]
                        });
                    }
                } catch (e) {
                    console.error('Failed to resolve target ID', e);
                    // Show some error in the UI if possible, or fallback
                }
            };
            loadPartner();
            return;
        }

        const loadMyFavorites = async () => {
            try {
                const data = await apiCall('/profile/me');
                if (data.success) setMyFavorites(data.profile.favoriteTracks || []);
            } catch (e) { console.error('Failed to load favorites', e); }
        };
        loadMyFavorites();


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

    // Handle shared track from navigation state
    useEffect(() => {
        if (location.state?.sharedTrack && conversationId) {
            const track = location.state.sharedTrack;
            sendMessage({ type: 'music', music: track });
            // Clear state so it doesn't send again on refresh
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, [location.state, conversationId]);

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
        // Determine partner ID
        let partnerId = targetUserId;
        if (!partnerId && conversation?.participants) {
            const partner = conversation.participants.find(p => p && String(p._id) !== String(user?._id));
            partnerId = partner?._realId || partner?._id;
        }

        try {
            const apiEndpoint = conversationId
                ? `/conversations/${conversationId}/message`
                : `/conversations/message`;

            const res = await apiCall(apiEndpoint, 'POST', {
                ...messageData,
                receiverId: partnerId
            });

            if (!conversationId && res.conversationId) {
                // First message in a new chat — navigate without hard reload
                // Notify parent to refresh conversations list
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

    // ── Ask Nexia reply coach ────────────────────────────────────────────────
    const { token } = useSelector(state => state.auth);
    const handleAskNexia = async () => {
        setShowNexiaCoach(true);
        setNexiaSuggestions([]);
        setNexiaLoading(true);
        try {
            // Build last 5 messages context
            const last5 = messages.slice(-5).map(msg => ({
                content: msg.content || '',
                isMe: getSenderId(msg.sender) === String(user?._id),
            }));
            const theirName = partner ? `${partner.firstName || 'them'}` : 'them';
            const theirInterests = partner?.interests || [];
            const res = await fetch('/api/soulsync/nexia/skill', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    skill: 'reply',
                    payload: { messages: last5, theirName, theirInterests },
                }),
            });
            const data = await res.json();
            if (data.success && data.suggestions?.length) {
                setNexiaSuggestions(data.suggestions);
            }
        } catch (err) {
            console.error('[ChatWindow] Ask Nexia failed:', err);
        } finally {
            setNexiaLoading(false);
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

    const isGroup = conversation?.type === 'group';
    const isCommunity = conversation?.type === 'community';
    const partner = !isGroup && !isCommunity
        ? conversation?.participants?.find(p => p && (p._id ? String(p._id) : String(p)) !== String(user?._id)) || conversation?.participants?.[0]
        : null;
    const chatTitle = isGroup || isCommunity ? conversation?.name : (partner ? `${partner.firstName || 'User'} ${partner.lastName || ''}` : 'SoulSync Chat');
    const chatIcon = isGroup || isCommunity ? (conversation?.groupIcon || (isCommunity ? '🏛️' : '👥')) : (partner?.profilePicture || partner?.firstName?.[0] || '🕵️');

    return (
        <div className="flex-1 flex flex-col h-full relative">
            {/* Header */}
            <div className="p-8 border-b border-divider bg-surface flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-4">
                    <div
                        className="w-12 h-12 rounded-full bg-soft-surface shadow-sm flex items-center justify-center font-serif text-accent text-2xl overflow-hidden cursor-pointer"
                        onClick={() => !isGroup && !isCommunity && navigate(`/soulsync/profile/view/${partner?._id}`)}
                    >
                        {typeof chatIcon === 'string' && chatIcon.length > 2 ? (
                            <img src={chatIcon} alt="Avatar" className="w-full h-full object-cover rounded-full" />
                        ) : (
                            <span className="text-2xl">{chatIcon}</span>
                        )}
                    </div>
                    <div className="flex flex-col">
                        <span className="font-serif text-2xl text-primary">{chatTitle}</span>
                        <div className="flex flex-col text-xs text-text-muted font-light space-y-1">
                            {isGroup || isCommunity ? (
                                <span className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                    {conversation.participants?.length || 0} members • {isCommunity ? 'Community Hub' : 'Group Chat'}
                                </span>
                            ) : (
                                <>
                                    <span>{formatTimeAgo(conversation?.lastUpdated)}</span>
                                        {partner && partner.relationshipGoals && (
                                            <span className="capitalize">
                                                Goal: {partner.relationshipGoals}
                                            </span>
                                        )}
                                        {partner && !partner.relationshipGoals && (
                                            <span>Goal: Networking</span>
                                        )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
                {user.isIncognito && (
                    <span className="text-[10px] uppercase tracking-widest bg-transparent border border-divider text-text-secondary px-3 py-1 rounded-full">Incognito</span>
                )}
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
                            const isMe = getSenderId(msg.sender) === String(user?._id);
                            return (
                                <div key={msg._id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'} group items-end gap-2`}>
                                    {!isMe && (isGroup || isCommunity) && (
                                        <div className="w-6 h-6 rounded-full bg-soft-surface flex items-center justify-center overflow-hidden shrink-0 mb-1 border border-divider">
                                            {msg.sender?.profilePicture ? (
                                                <img src={msg.sender.profilePicture} alt="sender" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-[10px] uppercase font-bold text-primary">{msg.sender?.firstName?.[0] || '?'}</span>
                                            )}
                                        </div>
                                    )}
                                    <div className="relative max-w-[75%] overflow-visible">
                                        {!isMe && (isGroup || isCommunity) && (
                                            <p className="text-[9px] font-bold text-primary/60 ml-2 mb-1 uppercase tracking-widest">
                                                {msg.sender?.firstName}
                                            </p>
                                        )}
                                        <div className={`px-6 py-4 shadow-sm transition-all duration-300 ${isMe ? 'bg-primary text-background rounded-[20px] rounded-br-[4px]' : 'bg-soft-surface text-text rounded-[20px] rounded-bl-[4px] border border-divider/40'}`}>
                                            {(!msg.type || msg.type === 'text') && msg.content ? (
                                                <>
                                                    <StoryReplyContext storyReply={msg.storyReply} isMe={isMe} />
                                                    <p className="text-sm font-light leading-relaxed">{msg.content}</p>
                                                </>
                                            ) : (msg.type === 'image' || msg.type === 'document' || msg.type === 'audio') ? (
                                                <MediaMessage message={msg} isMe={isMe} />
                                            ) : msg.type === 'music' ? (
                                                <div className="flex flex-col space-y-3 min-w-[200px]">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-background/20 flex items-center justify-center text-lg">
                                                            🎵
                                                        </div>
                                                        <div className="overflow-hidden">
                                                            <p className="text-xs font-bold truncate">{msg.music?.title}</p>
                                                            <p className="text-[10px] opacity-80 truncate">{msg.music?.artist}</p>
                                                        </div>
                                                    </div>
                                                    <a
                                                        href={msg.music?.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={`text-center py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${isMe ? 'bg-background text-primary hover:bg-background/90' : 'bg-primary text-background hover:bg-primary/90'}`}
                                                    >
                                                        Play Track
                                                    </a>
                                                </div>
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
                                            isMe={isMe}
                                        />
                                    </div>
                                </div>
                            );
                        })}

                        {typingUsers.size > 0 && Array.from(typingUsers).filter(id => id !== user?._id).map(id => (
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

                {/* Ask Nexia reply coach overlay */}
                {showNexiaCoach && !isGroup && !isCommunity && (
                    <div className="px-6 pt-4 pb-2">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
                                <span>✦</span> Nexia Reply Suggestions
                            </p>
                            <button
                                onClick={() => { setShowNexiaCoach(false); setNexiaSuggestions([]); }}
                                className="text-[10px] text-text-muted hover:text-text transition-colors font-bold uppercase tracking-wider"
                            >
                                ✕ Close
                            </button>
                        </div>
                        {nexiaLoading ? (
                            <div className="flex gap-2">
                                {[1,2,3].map(i => (
                                    <div key={i} className="h-8 flex-1 rounded-full bg-soft-surface border border-divider/40 animate-pulse" />
                                ))}
                            </div>
                        ) : nexiaSuggestions.length > 0 ? (
                            <div className="flex gap-2 flex-wrap">
                                {nexiaSuggestions.map((s, i) => (
                                    <button
                                        key={i}
                                        onClick={() => {
                                            setMsgInput(s);
                                            setShowNexiaCoach(false);
                                            setNexiaSuggestions([]);
                                        }}
                                        className="px-3 py-1.5 rounded-full bg-soft-surface border border-divider/60 text-[12px] text-text hover:border-primary/50 hover:text-primary transition-all font-medium max-w-[260px] truncate"
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <p className="text-[11px] text-text-muted italic">Couldn't generate suggestions. Try again.</p>
                        )}
                    </div>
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

                    {/* Ask Nexia reply coach button — DMs only */}
                    {!isGroup && !isCommunity && messages.length > 0 && (
                        <button
                            type="button"
                            onClick={handleAskNexia}
                            disabled={nexiaLoading}
                            className={`mb-2 w-10 h-10 rounded-full border flex items-center justify-center text-sm font-serif transition-all
                                ${showNexiaCoach
                                    ? 'border-primary bg-primary text-background shadow-md'
                                    : 'border-divider bg-surface text-primary hover:bg-soft-surface hover:border-primary/50'}`}
                            title="Ask Nexia for reply suggestions"
                        >
                            ✦
                        </button>
                    )}

                    {/* Music Button */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setShowMusicPicker(!showMusicPicker)}
                            className="mb-2 w-10 h-10 rounded-full border border-divider bg-surface flex items-center justify-center text-text-muted hover:bg-soft-surface hover:text-text transition-colors"
                            title="Share a track"
                        >
                            <span className="text-lg">🎵</span>
                        </button>
                        {showMusicPicker && (
                            <div className="absolute bottom-full left-0 mb-4 w-64 bg-surface border border-divider rounded-2xl shadow-xl overflow-hidden z-50 animate-fade-in">
                                <div className="p-4 border-b border-divider bg-soft-surface">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Your Favorites</p>
                                </div>
                                <div className="max-h-60 overflow-y-auto p-2 space-y-1">
                                    {myFavorites.length > 0 ? (
                                        myFavorites.map((track, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => {
                                                    sendMessage({ type: 'music', music: track });
                                                    setShowMusicPicker(false);
                                                }}
                                                className="w-full text-left p-2 hover:bg-soft-surface rounded-lg transition-colors group"
                                            >
                                                <p className="text-xs font-bold text-text group-hover:text-primary truncate">{track.title}</p>
                                                <p className="text-[10px] text-text-muted truncate">{track.artist}</p>
                                            </button>
                                        ))
                                    ) : (
                                        <p className="p-4 text-xs text-text-muted italic text-center">No favorites added yet.</p>
                                    )}
                                </div>
                                <div className="p-2 bg-soft-surface border-t border-divider">
                                    <button
                                        type="button"
                                        onClick={() => navigate('/soulsync/music')}
                                        className="w-full py-2 text-[9px] font-bold uppercase tracking-widest text-text-muted hover:text-primary transition-colors text-center"
                                    >
                                        Manage Music
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>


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
        </div>
    );
};

export default ChatWindow;
