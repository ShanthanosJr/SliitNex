import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useSoulSync } from '../../hooks/useSoulSync';

const MediaUpload = ({ onMediaSelect, onClose }) => {
    const { apiCall } = useSoulSync();
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const fileInputRef = useRef();

    const handleFileSelect = async (files) => {
        if (!files || files.length === 0) return;

        setIsUploading(true);
        setUploadProgress(0);

        try {
            const formData = new FormData();
            Array.from(files).forEach(file => {
                formData.append('files', file);
            });

            // Simulate progress (in a real app, you'd use XMLHttpRequest for actual progress)
            const progressInterval = setInterval(() => {
                setUploadProgress(prev => Math.min(prev + 10, 90));
            }, 100);

            const response = await apiCall('/upload/media', 'POST', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            clearInterval(progressInterval);
            setUploadProgress(100);

            if (response.success && response.files) {
                onMediaSelect(response.files);
                onClose();
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    const handleImageUpload = () => {
        fileInputRef.current?.click();
    };

    const handleDocumentUpload = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = '.pdf,.doc,.docx,.ppt,.pptx,.txt';
        input.onchange = (e) => handleFileSelect(e.target.files);
        input.click();
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute bottom-full right-0 mb-2 p-3 bg-surface border border-divider rounded-2xl shadow-strong z-50 w-48"
        >
            <div className="space-y-2">
                <button
                    onClick={handleImageUpload}
                    disabled={isUploading}
                    className="w-full flex items-center gap-3 p-3 text-left hover:bg-soft-surface rounded-xl transition-colors disabled:opacity-50"
                >
                    <span className="text-xl">🖼️</span>
                    <div>
                        <div className="text-sm font-medium">Photo / Image</div>
                        <div className="text-xs text-text-muted">Up to 4 images</div>
                    </div>
                </button>

                <button
                    onClick={handleDocumentUpload}
                    disabled={isUploading}
                    className="w-full flex items-center gap-3 p-3 text-left hover:bg-soft-surface rounded-xl transition-colors disabled:opacity-50"
                >
                    <span className="text-xl">📄</span>
                    <div>
                        <div className="text-sm font-medium">Document</div>
                        <div className="text-xs text-text-muted">PDF, Word, etc.</div>
                    </div>
                </button>
            </div>

            {isUploading && (
                <div className="mt-3 p-3 bg-soft-surface rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-sm">Uploading...</span>
                    </div>
                    <div className="w-full bg-divider rounded-full h-1">
                        <div
                            className="bg-primary h-1 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                        ></div>
                    </div>
                </div>
            )}

            <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files)}
            />
        </motion.div>
    );
};

export default MediaUpload;