import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, Video, Send, X, Link as LinkIcon, Paperclip, Upload } from 'lucide-react';
import { useSoulSync } from '../../hooks/useSoulSync';

const CreatePostCard = ({ currentUser, onCreatePost }) => {
    const { apiCall } = useSoulSync();
    const [text, setText] = useState('');
    const [mediaItems, setMediaItems] = useState([]); // Array of { url, type }
    const [showMediaInput, setShowMediaInput] = useState(false);
    const [tempUrl, setTempUrl] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [inputType, setInputType] = useState('link'); // 'link' or 'file'
    const [uploadProgress, setUploadProgress] = useState(0);
    const fileInputRef = useRef();

    const handleFileSelect = async (e) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setIsUploading(true);
        setUploadProgress(0);

        try {
            const formData = new FormData();
            Array.from(files).forEach(file => formData.append('files', file));

            const response = await apiCall('/upload/media', 'POST', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.success && response.files) {
                setMediaItems(prev => [...prev, ...response.files]);
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    const addLinkMedia = () => {
        if (!tempUrl.trim()) return;
        const type = tempUrl.includes('video') || tempUrl.includes('.mp4') ? 'video' : 'image';
        setMediaItems([...mediaItems, { url: tempUrl, type }]);
        setTempUrl('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!text.trim() && mediaItems.length === 0) return;

        onCreatePost({
            text,
            media: mediaItems,
            visibility: 'connections'
        });

        setText('');
        setMediaItems([]);
        setShowMediaInput(false);
    };

    const removeMedia = (index) => {
        setMediaItems(mediaItems.filter((_, i) => i !== index));
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface/60 backdrop-blur-sm border border-divider/10 rounded-[2.5rem] p-8 mb-16 shadow-sm"
        >
            <div className="flex gap-6">
                <div className="w-12 h-12 rounded-full border border-divider/20 overflow-hidden flex-shrink-0">
                    {currentUser.profilePicture ? (
                        <img src={currentUser.profilePicture} alt="" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg text-primary font-serif bg-soft-surface shadow-inner">{currentUser.firstName[0]}</div>
                    )}
                </div>
                <form onSubmit={handleSubmit} className="flex-1 min-w-0">
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Write a reflection or share a moment..."
                        className="w-full bg-transparent border-none focus:ring-0 focus:outline-none outline-none text-base font-sans italic text-text-secondary placeholder:text-text-muted resize-none min-h-[120px] leading-relaxed"
                    />

                    {/* Media Grid Preview */}
                    {mediaItems.length > 0 && (
                        <div className="flex gap-4 mb-8 overflow-x-auto pb-2 scrollbar-hide">
                            <AnimatePresence>
                                {mediaItems.map((item, idx) => (
                                    <motion.div 
                                        key={idx}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        className="relative w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 border border-divider/10 group shadow-sm"
                                    >
                                        {item.type === 'video' ? (
                                            <video src={item.url} className="w-full h-full object-cover" />
                                        ) : (
                                            <img src={item.url} alt="" className="w-full h-full object-cover" />
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeMedia(idx)}
                                            className="absolute top-1.5 right-1.5 bg-black/40 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X size={10} />
                                        </button>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}

                    {showMediaInput && (
                        <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            className="overflow-hidden mb-8"
                        >
                            <div className="bg-soft-surface/50 p-6 rounded-3xl space-y-4 border border-divider/5">
                                <div className="flex gap-2">
                                    <button 
                                        type="button"
                                        onClick={() => setInputType('file')}
                                        className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${inputType === 'file' ? 'bg-primary text-background shadow-md' : 'text-text-muted hover:text-primary'}`}
                                    >
                                        Attach File
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => setInputType('link')}
                                        className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${inputType === 'link' ? 'bg-primary text-background shadow-md' : 'text-text-muted hover:text-primary'}`}
                                    >
                                        Share Link
                                    </button>
                                </div>

                                {inputType === 'link' ? (
                                    <div className="flex gap-3">
                                        <input
                                            type="text"
                                            value={tempUrl}
                                            onChange={(e) => setTempUrl(e.target.value)}
                                            placeholder="Paste a link hither..."
                                            className="flex-1 bg-background border border-divider/10 rounded-full px-5 py-2.5 text-xs focus:outline-none focus:border-primary/30"
                                        />
                                        <button
                                            type="button"
                                            onClick={addLinkMedia}
                                            className="bg-primary/80 hover:bg-primary text-background px-6 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors"
                                        >
                                            Add
                                        </button>
                                    </div>
                                ) : (
                                    <div 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="border-2 border-dashed border-divider/20 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-background/40 transition-all group"
                                    >
                                        <Paperclip size={24} className="text-primary/40 mb-3 group-hover:text-primary transition-colors" />
                                        <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] group-hover:text-text">Add a photo or clip</p>
                                        <input 
                                            ref={fileInputRef}
                                            type="file"
                                            multiple
                                            accept="image/*,video/*"
                                            className="hidden"
                                            onChange={handleFileSelect}
                                        />
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    <div className="flex items-center justify-between border-t border-divider/5 pt-6">
                        <div className="flex gap-6">
                            <button
                                type="button"
                                onClick={() => { setShowMediaInput(!showMediaInput); setInputType('file'); }}
                                className="flex items-center gap-2 text-text-muted hover:text-primary transition-all group"
                            >
                                <Image size={16} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
                                <span className="text-[10px] font-serif italic lowercase tracking-wide hidden sm:inline">add media</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => { setShowMediaInput(!showMediaInput); setInputType('link'); }}
                                className="flex items-center gap-2 text-text-muted hover:text-primary transition-all group"
                            >
                                <LinkIcon size={16} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
                                <span className="text-[10px] font-serif italic lowercase tracking-wide hidden sm:inline">share link</span>
                            </button>
                        </div>
                        
                        <div className="flex items-center gap-6">
                            {isUploading && (
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 border border-primary border-t-transparent rounded-full animate-spin" />
                                    <span className="text-[9px] font-medium text-primary tracking-widest uppercase">uploading</span>
                                </div>
                            )}
                            <button
                                type="submit"
                                disabled={(!text.trim() && mediaItems.length === 0) || isUploading}
                                className="font-serif text-sm italic text-primary hover:underline disabled:opacity-30 disabled:no-underline transition-all"
                            >
                                Share Entry
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </motion.div>
    );
};

export default CreatePostCard;
