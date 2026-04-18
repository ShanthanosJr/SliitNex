import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const StoryReplyContext = ({ storyReply, isMe }) => {
    // Guard against empty Mongoose subdocuments ({}) that have no real story data
    if (!storyReply || (!storyReply.storyId && !storyReply.mediaUrl)) return null;

    return (
        <div className={`mb-3 p-3 rounded-[14px] border-l-[3px] flex items-center gap-3 overflow-hidden backdrop-blur-md transition-all
            ${isMe 
                ? 'bg-black/10 border-white/40' 
                : 'bg-primary/5 border-primary/50'}`}
        >
            {storyReply.mediaUrl && (
                <div className="w-11 h-11 rounded-lg overflow-hidden bg-background/20 shrink-0 border border-divider/20">
                    {storyReply.mediaType === 'video' ? (
                        <div className="w-full h-full flex items-center justify-center bg-black/20">
                            <span className="text-sm">🎥</span>
                        </div>
                    ) : (
                        <img src={storyReply.mediaUrl} alt="" className="w-full h-full object-cover" />
                    )}
                </div>
            )}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${isMe ? 'bg-white/40' : 'bg-primary/40'}`} />
                    <p className={`text-[9px] font-bold uppercase tracking-[0.15em] ${isMe ? 'text-white/70' : 'text-primary'}`}>
                        {isMe ? 'You replied to their story' : 'Replied to your story'}
                    </p>
                </div>
                <p className={`text-xs italic truncate line-clamp-1 ${isMe ? 'text-white/80' : 'text-text-muted'}`}>
                    {storyReply.caption || "View story glimpse..."}
                </p>
            </div>
        </div>
    );
};

const MediaMessage = ({ message, isMe }) => {
    const [showLightbox, setShowLightbox] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    const renderImageMessage = () => {
        if (!message.mediaUrl) return null;

        return (
            <div className="space-y-2">
                <div className="relative">
                    <img
                        src={message.mediaUrl}
                        alt="Shared image"
                        className="max-w-64 max-h-64 object-cover rounded-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => setShowLightbox(true)}
                    />
                </div>
            </div>
        );
    };

    const renderDocumentMessage = () => {
        if (!message.mediaUrl || !message.fileName) return null;

        const getFileIcon = (fileName) => {
            const ext = fileName.split('.').pop()?.toLowerCase();
            switch (ext) {
                case 'pdf': return '📄';
                case 'doc':
                case 'docx': return '📝';
                case 'ppt':
                case 'pptx': return '📊';
                case 'txt': return '📃';
                default: return '📄';
            }
        };

        const formatFileSize = (bytes) => {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
        };

        return (
            <div className="flex items-center gap-3 p-3 bg-soft-surface border border-divider rounded-xl max-w-xs">
                <div className="text-2xl">{getFileIcon(message.fileName)}</div>
                <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{message.fileName}</div>
                    {message.fileSize && (
                        <div className="text-xs text-text-muted">{formatFileSize(message.fileSize)}</div>
                    )}
                </div>
                <a
                    href={message.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 text-xs bg-primary text-background rounded-lg hover:bg-primary/80 transition-colors"
                >
                    Open
                </a>
            </div>
        );
    };

    const renderAudioMessage = () => {
        const [isPlaying, setIsPlaying] = useState(false);
        const [currentTime, setCurrentTime] = useState(0);
        const [duration, setDuration] = useState(message.duration || 0);
        const audioRef = React.useRef();

        const togglePlayback = () => {
            if (audioRef.current) {
                if (isPlaying) {
                    audioRef.current.pause();
                } else {
                    audioRef.current.play();
                }
                setIsPlaying(!isPlaying);
            }
        };

        const formatTime = (seconds) => {
            const mins = Math.floor(seconds / 60);
            const secs = Math.floor(seconds % 60);
            return `${mins}:${secs.toString().padStart(2, '0')}`;
        };

        return (
            <div className="flex items-center gap-3 p-3 bg-soft-surface border border-divider rounded-xl max-w-xs">
                <button
                    onClick={togglePlayback}
                    className="w-8 h-8 bg-primary text-background rounded-full flex items-center justify-center hover:bg-primary/80 transition-colors"
                >
                    <span className="text-sm">{isPlaying ? '⏸️' : '▶️'}</span>
                </button>

                <div className="flex-1">
                    <div className="text-sm font-medium">Voice note</div>
                    <div className="text-xs text-text-muted">
                        {formatTime(currentTime)} / {formatTime(duration)}
                    </div>
                </div>

                <audio
                    ref={audioRef}
                    src={message.mediaUrl}
                    onLoadedMetadata={(e) => setDuration(e.target.duration)}
                    onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
                    onEnded={() => setIsPlaying(false)}
                    preload="metadata"
                />
            </div>
        );
    };

    const renderLightbox = () => {
        if (!showLightbox || message.type !== 'image') return null;

        return (
            <AnimatePresence>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
                    onClick={() => setShowLightbox(false)}
                >
                    <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0.8 }}
                        className="relative max-w-4xl max-h-full"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={message.mediaUrl}
                            alt="Shared image"
                            className="max-w-full max-h-full object-contain rounded-lg"
                        />
                        <button
                            onClick={() => setShowLightbox(false)}
                            className="absolute top-4 right-4 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
                        >
                            ✕
                        </button>
                    </motion.div>
                </motion.div>
            </AnimatePresence>
        );
    };

    return (
        <>
            <StoryReplyContext storyReply={message.storyReply} isMe={isMe} />
            {message.type === 'image' && renderImageMessage()}
            {message.type === 'document' && renderDocumentMessage()}
            {message.type === 'audio' && renderAudioMessage()}
            {renderLightbox()}
        </>
    );
};

export default MediaMessage;