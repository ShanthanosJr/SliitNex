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
            className="bg-surface border border-divider rounded-[2rem] p-8 mb-10 shadow-soft hover:shadow-strong transition-all duration-500"
        >
            <div className="flex gap-6">
                <div className="w-14 h-14 rounded-full bg-soft-surface border border-divider overflow-hidden flex-shrink-0">
                    {currentUser.profilePicture ? (
                        <img src={currentUser.profilePicture} alt="" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-xl text-primary font-serif">{currentUser.firstName[0]}</div>
                    )}
                </div>
                <form onSubmit={handleSubmit} className="flex-1 min-w-0">
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="What's currently on your mind?"
                        className="w-full bg-transparent border-none focus:ring-0 focus:outline-none outline-none text-base font-light text-text-secondary placeholder:text-text-muted resize-none min-h-[100px] leading-[1.8] tracking-[0.01em]"
                    />

                    {/* Media Grid Preview */}
                    {mediaItems.length > 0 && (
                        <div className="flex gap-3 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                            <AnimatePresence>
                                {mediaItems.map((item, idx) => (
                                    <motion.div 
                                        key={idx}
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.8 }}
                                        className="relative w-28 h-28 rounded-2xl overflow-hidden flex-shrink-0 border border-divider group"
                                    >
                                        {item.type === 'video' ? (
                                            <video src={item.url} className="w-full h-full object-cover" />
                                        ) : (
                                            <img src={item.url} alt="" className="w-full h-full object-cover" />
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeMedia(idx)}
                                            className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X size={12} />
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
                            className="overflow-hidden mb-6"
                        >
                            <div className="bg-soft-surface p-4 rounded-2xl space-y-4">
                                <div className="flex bg-background p-1 rounded-xl w-fit">
                                    <button 
                                        type="button"
                                        onClick={() => setInputType('file')}
                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all ${inputType === 'file' ? 'bg-soft-surface text-primary shadow-sm' : 'text-text-muted'}`}
                                    >
                                        <Upload size={12} /> Upload File
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => setInputType('link')}
                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all ${inputType === 'link' ? 'bg-soft-surface text-primary shadow-sm' : 'text-text-muted'}`}
                                    >
                                        <LinkIcon size={12} /> Paste Link
                                    </button>
                                </div>

                                {inputType === 'link' ? (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={tempUrl}
                                            onChange={(e) => setTempUrl(e.target.value)}
                                            placeholder="https://..."
                                            className="flex-1 bg-background border border-divider rounded-full px-4 py-2 text-xs focus:outline-none focus:border-primary"
                                        />
                                        <button
                                            type="button"
                                            onClick={addLinkMedia}
                                            className="bg-primary text-background px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest"
                                        >
                                            Add
                                        </button>
                                    </div>
                                ) : (
                                    <div 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="border-2 border-dashed border-divider rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-background/50 transition-all"
                                    >
                                        <Paperclip size={24} className="text-primary mb-2 opacity-50" />
                                        <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Select photo or video</p>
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

                    <div className="flex items-center justify-between border-t border-divider/50 pt-8">
                        <div className="flex gap-8">
                            <button
                                type="button"
                                onClick={() => { setShowMediaInput(!showMediaInput); setInputType('file'); }}
                                className="flex items-center gap-2.5 text-text-muted hover:text-primary transition-all group"
                            >
                                <div className="p-2 bg-soft-surface group-hover:bg-primary/10 rounded-xl transition-colors">
                                    <Image size={18} strokeWidth={1.5} />
                                </div>
                                <span className="text-[10px] font-bold uppercase tracking-[0.15em] hidden sm:inline">Media</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => { setShowMediaInput(!showMediaInput); setInputType('link'); }}
                                className="flex items-center gap-2.5 text-text-muted hover:text-primary transition-all group"
                            >
                                <div className="p-2 bg-soft-surface group-hover:bg-primary/10 rounded-xl transition-colors">
                                    <LinkIcon size={18} strokeWidth={1.5} />
                                </div>
                                <span className="text-[10px] font-bold uppercase tracking-[0.15em] hidden sm:inline">Link</span>
                            </button>
                        </div>
                        
                        <div className="flex items-center gap-4">
                            {isUploading && (
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                    <span className="text-[9px] font-bold text-primary uppercase tracking-widest">Uploading...</span>
                                </div>
                            )}
                            <button
                                type="submit"
                                disabled={(!text.trim() && mediaItems.length === 0) || isUploading}
                                className="flex items-center gap-3 bg-primary text-background px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] disabled:opacity-50 hover:shadow-strong active:scale-95 transition-all"
                            >
                                <span>Publish</span>
                                <Send size={14} strokeWidth={2.5} />
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </motion.div>
    );
};

export default CreatePostCard;
