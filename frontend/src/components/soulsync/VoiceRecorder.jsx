import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSoulSync } from '../../hooks/useSoulSync';

const VoiceRecorder = ({ onRecordingComplete, onCancel }) => {
    const { apiCall } = useSoulSync();
    const [isRecording, setIsRecording] = useState(false);
    const [duration, setDuration] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const mediaRecorderRef = useRef(null);
    const streamRef = useRef(null);
    const chunksRef = useRef([]);
    const timerRef = useRef(null);

    useEffect(() => {
        return () => {
            // Cleanup on unmount
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, []);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
                await uploadAudio(audioBlob);
            };

            mediaRecorder.start();
            setIsRecording(true);

            // Start timer
            timerRef.current = setInterval(() => {
                setDuration(prev => prev + 1);
            }, 1000);

        } catch (error) {
            console.error('Error starting recording:', error);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);

            if (timerRef.current) {
                clearInterval(timerRef.current);
            }

            // Stop all tracks
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        }
    };

    const uploadAudio = async (audioBlob) => {
        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('files', audioBlob, `voice-${Date.now()}.webm`);

            const response = await apiCall('/upload/media', 'POST', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.success && response.files && response.files[0]) {
                const audioFile = response.files[0];
                onRecordingComplete({
                    type: 'audio',
                    mediaUrl: audioFile.url,
                    fileName: audioFile.filename,
                    fileSize: audioFile.size,
                    duration: duration
                });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            setIsUploading(false);
            setDuration(0);
        }
    };

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex items-center gap-4 p-4 bg-surface border border-divider rounded-2xl shadow-strong"
        >
            {isUploading ? (
                <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm text-text-secondary">Uploading voice note...</span>
                </div>
            ) : (
                <>
                    <button
                        onClick={isRecording ? stopRecording : startRecording}
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                            isRecording
                                ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                                : 'bg-primary hover:bg-primary/80'
                        }`}
                    >
                        {isRecording ? (
                            <span className="text-white text-lg">⏹️</span>
                        ) : (
                            <span className="text-white text-lg">🎤</span>
                        )}
                    </button>

                    <div className="flex-1">
                        <div className="text-sm font-medium">
                            {isRecording ? 'Recording...' : 'Hold to record voice note'}
                        </div>
                        {isRecording && (
                            <div className="text-xs text-text-muted mt-1">
                                {formatDuration(duration)}
                            </div>
                        )}
                    </div>

                    {isRecording && (
                        <button
                            onClick={() => {
                                stopRecording();
                                onCancel();
                            }}
                            className="text-text-muted hover:text-text transition-colors"
                        >
                            <span className="text-lg">✕</span>
                        </button>
                    )}
                </>
            )}
        </motion.div>
    );
};

export default VoiceRecorder;