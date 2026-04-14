import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Link as LinkIcon, Image as ImageIcon, Video, Send } from 'lucide-react';
import { useSoulSync } from '../../hooks/useSoulSync';

const StoryCreateModal = ({ isOpen, onClose, onCreateStory, currentUser }) => {
    const { apiCall } = useSoulSync();
    const [activeTab, setActiveTab] = useState('upload'); // 'upload' or 'link'
    const [caption, setCaption] = useState('');
    const [mediaUrl, setMediaUrl] = useState('');
    const [mediaType, setMediaType] = useState('image'); // 'image' or 'video'
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const fileInputRef = useRef();

    const handleFileSelect = async (e) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const file = files[0];
        setIsUploading(true);
        setUploadProgress(0);

        try {
            const formData = new FormData();
            formData.append('files', file);

            // Simulate progress
            const progressInterval = setInterval(() => {
                setUploadProgress(prev => Math.min(prev + 10, 90));
            }, 100);

            const response = await apiCall('/upload/media', 'POST', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            clearInterval(progressInterval);
            setUploadProgress(100);

            if (response.success && response.files.length > 0) {
                const uploadedFile = response.files[0];
                setMediaUrl(uploadedFile.url);
                setMediaType(uploadedFile.type === 'video' ? 'video' : 'image');
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = () => {
        if (!mediaUrl) return;
        onCreateStory({ mediaUrl, mediaType, caption });
        resetAndClose();
    };

    const resetAndClose = () => {
        setCaption('');
        setMediaUrl('');
        setMediaType('image');
        setActiveTab('upload');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            >
                <motion.div
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    className="bg-surface w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl border border-divider flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="p-6 border-b border-divider flex items-center justify-between bg-soft-surface/30">
                        <h3 className="font-serif text-xl text-primary">Create Story</h3>
                        <button onClick={resetAndClose} className="p-2 hover:bg-soft-surface rounded-full transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="p-8 space-y-6">
                        {/* Tab Switcher */}
                        <div className="flex bg-soft-surface p-1 rounded-2xl">
                            <button
                                onClick={() => setActiveTab('upload')}
                                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === 'upload' ? 'bg-background shadow-sm text-primary' : 'text-text-muted'}`}
                            >
                                <Upload size={14} /> Upload File
                            </button>
                            <button
                                onClick={() => setActiveTab('link')}
                                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === 'link' ? 'bg-background shadow-sm text-primary' : 'text-text-muted'}`}
                            >
                                <LinkIcon size={14} /> Paste URL
                            </button>
                        </div>

                        {/* Media Input Area */}
                        <div className="relative aspect-video bg-soft-surface rounded-3xl overflow-hidden flex flex-col items-center justify-center border-2 border-dashed border-divider hover:border-primary/30 transition-colors group">
                            {mediaUrl ? (
                                <>
                                    {mediaType === 'video' ? (
                                        <video src={mediaUrl} className="w-full h-full object-cover" controls />
                                    ) : (
                                        <img src={mediaUrl} alt="Preview" className="w-full h-full object-cover" />
                                    )}
                                    <button 
                                        onClick={() => setMediaUrl('')}
                                        className="absolute top-4 right-4 bg-black/50 text-white p-1.5 rounded-full hover:bg-black transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                </>
                            ) : (
                                <>
                                    {activeTab === 'upload' ? (
                                        <div 
                                            className="contents cursor-pointer" 
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            <div className="p-4 bg-background rounded-2xl shadow-sm text-primary mb-3">
                                                <ImageIcon size={32} strokeWidth={1.5} />
                                            </div>
                                            <p className="text-xs text-text-secondary font-medium">Select a photo or video</p>
                                            <p className="text-[10px] text-text-muted mt-1 uppercase tracking-tighter">Drag and drop also supported</p>
                                            <input 
                                                ref={fileInputRef}
                                                type="file" 
                                                accept="image/*,video/*" 
                                                className="hidden" 
                                                onChange={handleFileSelect}
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-full px-6 flex flex-col items-center">
                                            <div className="p-4 bg-background rounded-2xl shadow-sm text-primary mb-4">
                                                <LinkIcon size={32} strokeWidth={1.5} />
                                            </div>
                                            <input 
                                                type="text"
                                                placeholder="https://example.com/image.jpg"
                                                value={mediaUrl}
                                                onChange={(e) => {
                                                    setMediaUrl(e.target.value);
                                                    setMediaType(e.target.value.includes('video') || e.target.value.includes('.mp4') ? 'video' : 'image');
                                                }}
                                                className="w-full bg-background border border-divider rounded-full px-4 py-2.5 text-xs focus:outline-none focus:border-primary"
                                            />
                                        </div>
                                    )}
                                    
                                    {isUploading && (
                                        <div className="absolute inset-0 bg-soft-surface/80 backdrop-blur-sm flex flex-col items-center justify-center p-8">
                                            <div className="w-full bg-divider rounded-full h-1 mb-3 overflow-hidden">
                                                <motion.div 
                                                    className="h-full bg-primary"
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${uploadProgress}%` }}
                                                />
                                            </div>
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-primary animate-pulse">Uploading Media...</p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        {/* Caption Area */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Caption (Optional)</label>
                            <textarea 
                                value={caption}
                                onChange={(e) => setCaption(e.target.value)}
                                placeholder="Add a thoughtful caption to your story..."
                                className="w-full bg-soft-surface border border-divider rounded-2xl p-4 text-xs font-light focus:outline-none focus:border-primary outline-none transition-all resize-none h-24"
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="p-6 bg-soft-surface/30 border-t border-divider flex gap-3">
                        <button 
                            onClick={resetAndClose}
                            className="flex-1 py-3 text-[10px] font-bold uppercase tracking-widest text-text-muted hover:text-primary transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            disabled={!mediaUrl || isUploading}
                            onClick={handleSubmit}
                            className="flex-[2] py-3 bg-primary text-background rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-50 transition-all"
                        >
                            Share Story <Send size={14} />
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default StoryCreateModal;
