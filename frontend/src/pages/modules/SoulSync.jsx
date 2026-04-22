import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';

const SoulSync = () => {
    const { user, token } = useSelector((state) => state.auth);
    const [incognito, setIncognito] = useState(false);
    const [activeTab, setActiveTab] = useState('explore'); // 'explore' or 'chat'

    // Data states
    const [potentialMatches, setPotentialMatches] = useState([]);
    const [matches, setMatches] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [msgInput, setMsgInput] = useState('');

    const socketRef = useRef();
    const messagesEndRef = useRef(null);

    // Initialize Socket
    useEffect(() => {
        if (!user) return;

        socketRef.current = io('http://localhost:5001');
        socketRef.current.emit('join', user._id);

        socketRef.current.on('receiveMessage', (newMessage) => {
            setMessages((prev) => [...prev, newMessage]);
            scrollToBottom();
        });

        socketRef.current.on('newMatchRequest', () => {
            // Optional: Show notification snippet here
            console.log("New match request received");
        });

        socketRef.current.on('matchAccepted', () => {
            fetchMatches();
        });

        return () => {
            socketRef.current.disconnect();
        };
    }, [user]);

    useEffect(() => {
        if (activeTab === 'explore') fetchExplore();
        if (activeTab === 'chat') fetchMatches();
    }, [activeTab]);

    useEffect(() => {
        if (activeChat) fetchMessages(activeChat._id);
    }, [activeChat]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // API Calls
    const fetchExplore = async () => {
        try {
            const res = await fetch('/api/soulsync/explore', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) setPotentialMatches(data.potentialMatches);
        } catch (err) { console.error(err); }
    };

    const fetchMatches = async () => {
        try {
            const res = await fetch('/api/soulsync/matches', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) setMatches(data.matches);
        } catch (err) { console.error(err); }
    };

    const fetchMessages = async (matchId) => {
        try {
            const res = await fetch(`/api/soulsync/messages/${matchId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setMessages(data.messages);
                scrollToBottom();
            }
        } catch (err) { console.error(err); }
    };

    const actionMatch = async (targetUserId, action) => {
        try {
            const res = await fetch('/api/soulsync/match', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ targetUserId, action })
            });
            const data = await res.json();
            if (data.success) {
                if (action === 'request') {
                    setPotentialMatches(prev => prev.filter(m => m._id !== targetUserId));
                }
            }
        } catch (err) { console.error(err); }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!msgInput.trim() || !activeChat) return;

        const receiverId = activeChat.user1._id === user._id ? activeChat.user2._id : activeChat.user1._id;

        try {
            const res = await fetch('/api/soulsync/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ matchId: activeChat._id, receiverId, content: msgInput.trim() })
            });
            const data = await res.json();
            if (data.success) {
                setMessages(prev => [...prev, data.message]);
                setMsgInput('');
                scrollToBottom();
            }
        } catch (err) { console.error(err); }
    };

    const renderChatList = () => {
        if (matches.length === 0) return <p className="opacity-50 p-4 font-bold">No matches yet. Keep exploring!</p>;

        return matches.map(match => {
            const partner = match.user1._id === user._id ? match.user2 : match.user1;
            return (
                <div
                    key={match._id}
                    onClick={() => setActiveChat(match)}
                    className={`cursor-pointer p-4 border-b border-border transition-colors hover:bg-hover ${activeChat?._id === match._id ? 'bg-hover border-l-4 border-l-primary' : ''}`}
                >
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center font-bold text-primary">
                            {partner.profilePictures && partner.profilePictures.length > 0 ? <img src={partner.profilePictures[0]} className="w-full h-full rounded-full object-cover" /> : partner.firstName[0]}
                        </div>
                        <div>
                            <p className="font-bold">{partner.firstName} {partner.lastName}</p>
                            <p className="text-xs opacity-60">Matched User</p>
                        </div>
                    </div>
                </div>
            );
        });
    };

    return (
        <div className="animate-fade-in p-6 bg-surface border border-border rounded-xl min-h-[80vh] flex flex-col">
            <Link to="/" className="text-primary hover:underline font-bold mb-6 inline-block">&larr; Back to Dashboard</Link>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                <div>
                    <h1 className="text-3xl font-black text-accent mb-2">🤝 Soul-Sync</h1>
                    <p className="opacity-80">Discover connections, share vibes, build relationships safely.</p>
                </div>
                <button
                    onClick={() => setIncognito(!incognito)}
                    className={`cursor-pointer mt-4 md:mt-0 px-4 py-2 font-bold rounded flex items-center space-x-2 transition-colors ${incognito ? 'bg-primary text-background' : 'border border-border bg-background hover:bg-hover'}`}
                >
                    <span>{incognito ? '🕵️‍♂️' : '👁️'}</span>
                    <span>{incognito ? 'Incognito Mode' : 'Go Incognito'}</span>
                </button>
            </div>

            {/* Nav Tabs */}
            <div className="flex space-x-4 border-b border-border mb-6">
                <button
                    onClick={() => setActiveTab('explore')}
                    className={`cursor-pointer pb-2 px-2 font-bold ${activeTab === 'explore' ? 'text-primary border-b-2 border-primary' : 'opacity-60 hover:opacity-100'}`}
                >
                    ✨ Discover
                </button>
                <button
                    onClick={() => setActiveTab('chat')}
                    className={`cursor-pointer pb-2 px-2 font-bold ${activeTab === 'chat' ? 'text-primary border-b-2 border-primary' : 'opacity-60 hover:opacity-100'}`}
                >
                    💬 My Chats
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 flex overflow-hidden">
                {activeTab === 'explore' && (
                    <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-6">
                        {potentialMatches.length > 0 ? potentialMatches.map(profile => (
                            <div key={profile._id} className="bg-background rounded-xl p-6 border border-border shadow-lg flex flex-col hover:shadow-primary/20 transition-all hover:-translate-y-1">
                                <div className="flex items-center mb-4 space-x-4">
                                    <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center font-black text-2xl text-primary shrink-0 overflow-hidden">
                                        {profile.profilePictures && profile.profilePictures.length > 0 ? <img src={profile.profilePictures[0]} className="w-full h-full object-cover" /> : profile.firstName[0]}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">{incognito ? 'Anonymous' : `${profile.firstName} ${profile.lastName}`} <span className="text-sm opacity-60">({profile.age})</span></h3>
                                        <p className="text-xs opacity-70 italic">{profile.gender}</p>
                                    </div>
                                </div>
                                <p className="text-sm mb-4 italic opacity-80 flex-1">"{profile.bio || 'No bio provided'}"</p>
                                <div className="mb-4 flex flex-wrap gap-2">
                                    {profile.interests.map((int, i) => <span key={i} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-semibold">{int}</span>)}
                                </div>
                                <button
                                    onClick={() => actionMatch(profile._id, 'request')}
                                    className="cursor-pointer w-full py-2 bg-primary text-white font-bold rounded hover:opacity-90 transition-opacity mt-auto"
                                >
                                    👋 Match Request
                                </button>
                            </div>
                        )) : (
                            <div className="col-span-1 md:col-span-3 text-center py-20 opacity-50 font-bold text-xl">
                                No potential matches right now. Check back later!
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'chat' && (
                    <div className="w-full flex h-[600px] border border-border rounded-xl overflow-hidden bg-background">
                        {/* Sidebar */}
                        <div className="w-1/3 border-r border-border overflow-y-auto">
                            {renderChatList()}
                        </div>

                        {/* Chat Box */}
                        <div className="flex-1 flex flex-col">
                            {activeChat ? (
                                <>
                                    <div className="p-4 border-b border-border bg-surface font-black shadow-sm flex items-center justify-between">
                                        <span>
                                            Chatting with {activeChat.user1._id === user._id ? activeChat.user2.firstName : activeChat.user1.firstName}
                                        </span>
                                        {incognito && <span className="bg-primary px-2 py-1 text-xs rounded text-background text-white">Incognito Active</span>}
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-surface/30">
                                        {messages.map((msg, idx) => {
                                            const isMe = msg.sender === user._id;
                                            return (
                                                <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`max-w-[70%] p-3 rounded-2xl shadow-sm ${isMe ? 'bg-primary text-white rounded-tr-none' : 'bg-background border border-border rounded-tl-none'}`}>
                                                        <p className="text-sm">{msg.content}</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={messagesEndRef} />
                                    </div>
                                    <form onSubmit={sendMessage} className="p-4 border-t border-border bg-background flex flex-row">
                                        <input
                                            type="text"
                                            value={msgInput}
                                            onChange={(e) => setMsgInput(e.target.value)}
                                            placeholder="Type a message..."
                                            className="flex-1 p-3 bg-surface border border-border rounded-l focus:outline-none focus:border-primary transition-colors text-text"
                                        />
                                        <button type="submit" className="cursor-pointer px-6 bg-primary text-white font-bold rounded-r hover:opacity-90">Send</button>
                                    </form>
                                </>
                            ) : (
                                <div className="flex-1 flex items-center justify-center opacity-50 font-bold flex-col space-y-4">
                                    <span className="text-4xl">💬</span>
                                    <span>Select a match to start chatting</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SoulSync;
