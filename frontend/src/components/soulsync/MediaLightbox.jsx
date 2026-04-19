import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

const MediaLightbox = ({ media, initialIndex = 0, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);

    // Keyboard support
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowRight' && currentIndex < media.length - 1) {
                setCurrentIndex(prev => prev + 1);
            }
            if (e.key === 'ArrowLeft' && currentIndex > 0) {
                setCurrentIndex(prev => prev - 1);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, media.length, onClose]);

    const currentMedia = media[currentIndex];

    // Prevent scrolling when open
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    if (!currentMedia) return null;

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center">
            <motion.div
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="absolute inset-0 bg-[#1a1614]/95 backdrop-blur-3xl"
                onClick={onClose}
            />

            {/* Close Button */}
            <motion.button
                initial={{ opacity: 0, rotate: -90 }}
                animate={{ opacity: 1, rotate: 0 }}
                whileHover={{ rotate: 90, scale: 1.1 }}
                onClick={onClose}
                className="absolute top-8 right-8 z-[1010] p-4 text-white/50 hover:text-white transition-all duration-500"
            >
                <X size={32} strokeWidth={1.5} />
            </motion.button>

            {/* Main Content Area */}
            <div 
                className="relative w-full h-full flex items-center justify-center p-4 md:p-12 lg:p-20"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Media Container */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 1.05, opacity: 0, y: -20 }}
                        transition={{ type: "spring", damping: 30, stiffness: 200 }}
                        className="relative max-w-full max-h-full rounded-2xl md:rounded-[2rem] overflow-hidden shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] border border-white/10 bg-soft-surface flex items-center justify-center"
                    >
                        {currentMedia.type === 'video' ? (
                            <video 
                                src={currentMedia.url} 
                                controls 
                                autoPlay 
                                className="max-w-[90vw] max-h-[85vh] w-auto h-auto object-contain" 
                            />
                        ) : (
                            <img 
                                src={currentMedia.url} 
                                alt="" 
                                className="max-w-[90vw] max-h-[85vh] w-auto h-auto object-contain" 
                            />
                        )}
                    </motion.div>
                </AnimatePresence>

                {/* Navigation Buttons (Carousel) */}
                {media.length > 1 && (
                    <>
                        <motion.button
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: currentIndex === 0 ? 0 : 1, x: currentIndex === 0 ? -40 : 0 }}
                            whileHover={{ x: -8, scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                            disabled={currentIndex === 0}
                            className={`absolute left-4 md:left-8 p-6 text-white/30 hover:text-white transition-all pointer-events-auto ${currentIndex === 0 ? 'cursor-default' : 'cursor-pointer'}`}
                        >
                            <ChevronLeft size={64} strokeWidth={0.5} />
                        </motion.button>
                        <motion.button
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: currentIndex === media.length - 1 ? 0 : 1, x: currentIndex === media.length - 1 ? 40 : 0 }}
                            whileHover={{ x: 8, scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setCurrentIndex(prev => Math.min(media.length - 1, prev + 1))}
                            disabled={currentIndex === media.length - 1}
                            className={`absolute right-4 md:right-8 p-6 text-white/30 hover:text-white transition-all pointer-events-auto ${currentIndex === media.length - 1 ? 'cursor-default' : 'cursor-pointer'}`}
                        >
                            <ChevronRight size={64} strokeWidth={0.5} />
                        </motion.button>
                    </>
                )}

                {/* Counter */}
                {media.length > 1 && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute bottom-8 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white/80 text-xs font-serif italic tracking-widest shadow-soft"
                    >
                        {currentIndex + 1} / {media.length}
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default MediaLightbox;
