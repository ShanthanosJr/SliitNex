import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';

const UploadForm = ({ onUpload, loading = false }) => {
    const [file, setFile] = useState(null);
    const [isConfirmed, setIsConfirmed] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            // Validate file type
            const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            if (validTypes.includes(selectedFile.type)) {
                setFile(selectedFile);
            } else {
                alert('Please upload a PDF or DOC file');
            }
        }
    };

    const handleUpload = () => {
        if (file) {
            onUpload(file);
            setIsConfirmed(true);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="border-2 border-dashed border-border rounded-xl p-8 text-center bg-soft-surface"
        >
            <div className="text-4xl mb-4">📄</div>
            <h3 className="text-lg font-bold text-text mb-2">Upload Document</h3>
            <p className="text-text-secondary mb-6">PDF or DOC files only</p>

            {file ? (
                <div className="mb-6 p-4 bg-background border border-border rounded">
                    <p className="text-text font-bold">📎 {file.name}</p>
                    <p className="text-text-muted text-sm">
                        {(file.size / 1024).toFixed(2)} KB
                    </p>
                </div>
            ) : (
                <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="w-full bg-primary text-background py-3 rounded-lg font-bold hover:opacity-90 disabled:opacity-50 transition mb-4"
                >
                    Choose File
                </button>
            )}

            <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx"
                className="hidden"
            />

            {file && (
                <div className="flex gap-3">
                    <button
                        onClick={() => {
                            setFile(null);
                            setIsConfirmed(false);
                        }}
                        disabled={loading}
                        className="flex-1 border border-border bg-background text-text py-2 rounded font-bold hover:bg-hover"
                    >
                        Change
                    </button>
                    <button
                        onClick={handleUpload}
                        disabled={loading || isConfirmed}
                        className="flex-1 bg-primary text-background py-2 rounded font-bold hover:opacity-90 disabled:opacity-50"
                    >
                        {loading ? 'Uploading...' : isConfirmed ? '✓ Confirmed' : 'Confirm'}
                    </button>
                </div>
            )}
        </motion.div>
    );
};

export default UploadForm;
