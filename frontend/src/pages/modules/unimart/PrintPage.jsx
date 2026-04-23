import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import UploadForm from '../../../components/unimart/UploadForm';
import { setPrintRequests, addPrintRequest, setError, setLoading } from '../../../redux/slices/uniMartSlice';
import { useUnimartAPI } from '../../../services/unimartService';
import { generatePrintPDF } from '../../../utils/pdfGenerator';

const PrintPage = () => {
    const dispatch = useDispatch();
    const api = useUnimartAPI();
    const { printRequests, loading, error } = useSelector((state) => state.uniMart);

    const [uploadedFile, setUploadedFile] = useState(null);
    const [copies, setCopies] = useState(1);
    const [printType, setPrintType] = useState('bw');
    const [pageStart, setPageStart] = useState(1);
    const [pageEnd, setPageEnd] = useState(1);
    const [totalCost, setTotalCost] = useState(0);
    const [showConfirm, setShowConfirm] = useState(false);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [printLoading, setPrintLoading] = useState(false);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [cancellingPrintId, setCancellingPrintId] = useState(null);
    const [editingPrintId, setEditingPrintId] = useState(null);
    const [editCopies, setEditCopies] = useState(1);
    const [editPrintType, setEditPrintType] = useState('bw');
    const [editPageStart, setEditPageStart] = useState(1);
    const [editPageEnd, setEditPageEnd] = useState(1);
    const [editTotalCost, setEditTotalCost] = useState(0);

    // Fetch user's print requests on mount
    useEffect(() => {
        const fetchPrintRequests = async () => {
            try {
                const response = await api.getPrintRequests();
                dispatch(setPrintRequests(response.printRequests));
            } catch (err) {
                console.error('Error fetching print requests:', err);
            }
        };

        fetchPrintRequests();
    }, [dispatch, api]);

    // Calculate cost when parameters change
    useEffect(() => {
        const calculateCost = async () => {
            const numPages = Math.max(1, pageEnd - pageStart + 1);
            if (numPages && copies) {
                try {
                    const response = await api.calculatePrintCost(numPages, printType, copies);
                    setTotalCost(response.total);
                } catch (err) {
                    console.error('Cost calculation error:', err);
                }
            }
        };

        calculateCost();
    }, [pageStart, pageEnd, printType, copies, api]);

    // Calculate edit cost when edit parameters change
    useEffect(() => {
        if (editingPrintId) {
            const numPages = Math.max(1, editPageEnd - editPageStart + 1);
            if (numPages && editCopies) {
                calculateEditCost(numPages, editPrintType, editCopies);
            }
        }
    }, [editPageStart, editPageEnd, editPrintType, editCopies, editingPrintId]);

    const handleFileUpload = async (file) => {
        try {
            setUploadLoading(true);
            const response = await api.uploadPrintFile(file);
            setUploadedFile(response);
        } catch (err) {
            dispatch(setError(err.message));
        } finally {
            setUploadLoading(false);
        }
    };

    const handleConfirmPrint = async () => {
        if (!uploadedFile) {
            dispatch(setError('Please upload a file first'));
            return;
        }

        if (pageEnd < pageStart) {
            dispatch(setError('End page must be greater than or equal to start page'));
            return;
        }

        try {
            setPrintLoading(true);
            const numPages = pageEnd - pageStart + 1;
            
            const response = await api.confirmPrintRequest(
                uploadedFile.fileUrl,
                copies,
                printType,
                numPages,
                uploadedFile.fileName,
                totalCost
            );

            dispatch(addPrintRequest(response.printRequest));
            setShowConfirm(true);
            setUploadedFile(null);
            setCopies(1);
            setPrintType('bw');
            setPageStart(1);
            setPageEnd(1);
            setTotalCost(0);
        } catch (err) {
            dispatch(setError(err.message));
        } finally {
            setPrintLoading(false);
        }
    };

    const handleCancelPrintRequest = (printId) => {
        setCancellingPrintId(printId);
        setShowCancelConfirm(true);
    };

    const confirmCancelPrintRequest = async () => {
        try {
            await api.cancelPrintRequest(cancellingPrintId);
            
            // Refresh print requests
            const response = await api.getPrintRequests();
            dispatch(setPrintRequests(response.printRequests));
            
            dispatch(setError(null));
            setShowCancelConfirm(false);
            setCancellingPrintId(null);
        } catch (err) {
            dispatch(setError(err.message));
            setShowCancelConfirm(false);
            setCancellingPrintId(null);
        }
    };

    const handleStartEditPrintRequest = (request) => {
        setEditingPrintId(request.printId);
        setEditCopies(request.copies);
        setEditPrintType(request.printType);
        setEditPageStart(1);
        setEditPageEnd(request.pages);
        calculateEditCost(request.pages, request.printType, request.copies);
    };

    const calculateEditCost = async (pages, type, copiesNum) => {
        try {
            const response = await api.calculatePrintCost(pages, type, copiesNum);
            setEditTotalCost(response.total);
        } catch (err) {
            console.error('Cost calculation error:', err);
        }
    };

    const handleConfirmEditPrintRequest = async () => {
        if (editPageEnd < editPageStart) {
            dispatch(setError('End page must be greater than or equal to start page'));
            return;
        }

        try {
            setPrintLoading(true);
            const numPages = editPageEnd - editPageStart + 1;
            
            const response = await api.updatePrintRequest(
                editingPrintId,
                editCopies,
                editPrintType,
                numPages,
                editTotalCost
            );

            // Refresh print requests
            const printRequestsResponse = await api.getPrintRequests();
            dispatch(setPrintRequests(printRequestsResponse.printRequests));
            
            dispatch(setError(null));
            setEditingPrintId(null);
        } catch (err) {
            dispatch(setError(err.message));
        } finally {
            setPrintLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-text">
            {/* Header */}
            <div className="p-6 md:p-12 lg:p-24 border-b border-border">
                <Link 
                    to="/unimart" 
                    className="inline-flex items-center gap-2 text-primary hover:underline mb-6 font-bold"
                >
                    ← Back to Uni-Mart
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-4">
                        🖨️ Urgent Print Request
                    </h1>
                    <p className="text-text-secondary">Quick digital printing at your fingertips</p>
                </motion.div>
            </div>

            {/* Content */}
            <div className="p-6 md:p-12 lg:p-24">
                {error && (
                    <div className="mb-6 p-4 bg-red-400/10 border border-red-400 text-red-600 rounded">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Upload Section */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h2 className="text-2xl font-bold text-text mb-6">Step 1: Upload Document</h2>
                        <UploadForm onUpload={handleFileUpload} loading={uploadLoading} />
                    </motion.div>

                    {/* Configuration Section */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h2 className="text-2xl font-bold text-text mb-6">Step 2: Configure Print</h2>

                        <div className="space-y-6">
                            {/* Page Range */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-text font-bold mb-2">Start Page</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={pageStart}
                                        onChange={(e) => setPageStart(Math.max(1, parseInt(e.target.value) || 1))}
                                        className="w-full bg-surface border border-border rounded px-4 py-3 text-text"
                                    />
                                </div>
                                <div>
                                    <label className="block text-text font-bold mb-2">End Page</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={pageEnd}
                                        onChange={(e) => setPageEnd(Math.max(pageStart, parseInt(e.target.value) || 1))}
                                        className="w-full bg-surface border border-border rounded px-4 py-3 text-text"
                                    />
                                </div>
                            </div>

                            {/* Print Type */}
                            <div>
                                <label className="block text-text font-bold mb-2">Print Type</label>
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => setPrintType('bw')}
                                        className={`flex-1 py-3 rounded font-bold transition ${
                                            printType === 'bw'
                                                ? 'bg-primary text-background'
                                                : 'border border-border text-text hover:bg-hover'
                                        }`}
                                    >
                                        ⬜ Black & White
                                    </button>
                                    <button
                                        onClick={() => setPrintType('color')}
                                        className={`flex-1 py-3 rounded font-bold transition ${
                                            printType === 'color'
                                                ? 'bg-primary text-background'
                                                : 'border border-border text-text hover:bg-hover'
                                        }`}
                                    >
                                        🌈 Color
                                    </button>
                                </div>
                            </div>

                            {/* Copies */}
                            <div>
                                <label className="block text-text font-bold mb-2">Number of Copies</label>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => setCopies(Math.max(1, copies - 1))}
                                        className="bg-hover text-text w-12 h-12 rounded font-bold hover:opacity-80"
                                    >
                                        −
                                    </button>
                                    <input
                                        type="number"
                                        min="1"
                                        value={copies}
                                        onChange={(e) => setCopies(Math.max(1, parseInt(e.target.value) || 1))}
                                        className="flex-1 bg-surface border border-border rounded px-4 py-3 text-text text-center"
                                    />
                                    <button
                                        onClick={() => setCopies(copies + 1)}
                                        className="bg-hover text-text w-12 h-12 rounded font-bold hover:opacity-80"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            {/* Cost Breakdown */}
                            <div className="p-6 bg-soft-surface border border-border rounded-lg">
                                <h3 className="font-bold text-text mb-4">Cost Breakdown</h3>
                                <div className="space-y-2 text-sm mb-4">
                                    <div className="flex justify-between text-text-secondary">
                                        <span>Pages: {pageStart}-{pageEnd} ({Math.max(1, pageEnd - pageStart + 1)} pages)</span>
                                        <span>Rs. {(Math.max(1, pageEnd - pageStart + 1)) * (printType === 'bw' ? 5 : 20)} × 1 copy</span>
                                    </div>
                                    <div className="flex justify-between text-text-secondary">
                                        <span>Copies: {copies}</span>
                                        <span>×{copies}</span>
                                    </div>
                                    <div className="border-t border-border pt-2 flex justify-between font-bold text-text">
                                        <span>Total Cost</span>
                                        <span className="text-2xl text-primary">Rs. {totalCost}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                onClick={handleConfirmPrint}
                                disabled={!uploadedFile || printLoading}
                                className="w-full bg-primary text-background py-3 rounded-lg font-bold hover:opacity-90 disabled:opacity-50 transition"
                            >
                                {printLoading ? 'Confirming...' : 'Confirm Print Request'}
                            </button>
                        </div>
                    </motion.div>
                </div>

                {/* Print Requests History */}
                {printRequests.length > 0 && (
                    <div className="mt-16 pt-16 border-t border-border">
                        <h2 className="text-2xl font-bold text-text mb-6">Your Print Requests</h2>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="space-y-4"
                        >
                            {printRequests.map((request) => (
                                <motion.div
                                    key={request._id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="border border-border bg-soft-surface rounded-lg p-6"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <p className="text-text-secondary text-xs">ID: {request.printId}</p>
                                            <h3 className="font-bold text-text text-lg">{request.fileName}</h3>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                                            request.status === 'pending'
                                                ? 'bg-yellow-400/20 text-yellow-600'
                                                : request.status === 'ready'
                                                ? 'bg-green-400/20 text-green-600'
                                                : 'bg-blue-400/20 text-blue-600'
                                        }`}>
                                            {request.status === 'pending' ? '⏳ Pending' : request.status === 'ready' ? '✓ Ready' : '✓ Completed'}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                                        <div>
                                            <p className="text-text-secondary">Pages</p>
                                            <p className="font-bold text-text">{request.pages}</p>
                                        </div>
                                        <div>
                                            <p className="text-text-secondary">Copies × Type</p>
                                            <p className="font-bold text-text">{request.copies} × {request.printType === 'bw' ? 'B&W' : 'Color'}</p>
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-border flex justify-between items-center mb-4">
                                        <p className="text-text-secondary">Total</p>
                                        <p className="text-xl font-black text-primary">Rs. {request.total}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => generatePrintPDF(request)}
                                            className="flex-1 py-2 px-3 border border-primary text-primary rounded font-semibold text-sm hover:bg-primary/10 transition"
                                        >
                                            📥 Receipt PDF
                                        </button>
                                        {request.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => handleStartEditPrintRequest(request)}
                                                    className="flex-1 py-2 px-3 border border-primary text-primary rounded font-semibold text-sm hover:bg-primary/10 transition"
                                                >
                                                    ✎ Edit
                                                </button>
                                                <button
                                                    onClick={() => handleCancelPrintRequest(request.printId)}
                                                    className="flex-1 py-2 px-3 border border-red-500 text-red-500 rounded font-semibold text-sm hover:bg-red-500/10 transition"
                                                >
                                                    ✕ Cancel
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>
                )}
            </div>

            {/* Confirmation Modal */}
            {showConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-surface border border-border rounded-xl p-8 w-96 shadow-strong text-center"
                    >
                        <div className="text-6xl mb-4">✓</div>
                        <h2 className="text-2xl font-serif font-bold text-primary mb-4">Print Request Submitted!</h2>
                        <p className="text-text-secondary mb-6">Your document will be ready for pickup soon.</p>
                        <button
                            onClick={() => setShowConfirm(false)}
                            className="w-full bg-primary text-background py-3 rounded-lg font-bold hover:opacity-90"
                        >
                            Close
                        </button>
                    </motion.div>
                </div>
            )}

            {/* Cancel Confirmation Modal */}
            {showCancelConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-surface border border-border rounded-xl p-8 w-96 shadow-strong text-center"
                    >
                        <div className="text-6xl mb-4">⚠️</div>
                        <h2 className="text-2xl font-serif font-bold text-text mb-4">Cancel Print Request?</h2>
                        <p className="text-text-secondary mb-6">Are you sure you want to cancel this print request? This action cannot be undone.</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowCancelConfirm(false);
                                    setCancellingPrintId(null);
                                }}
                                className="flex-1 border border-border text-text py-3 rounded-lg font-bold hover:bg-hover transition"
                            >
                                Keep It
                            </button>
                            <button
                                onClick={confirmCancelPrintRequest}
                                className="flex-1 bg-red-500 text-background py-3 rounded-lg font-bold hover:opacity-90 transition"
                            >
                                Cancel Request
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Edit Print Request Modal */}
            {editingPrintId && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-surface border border-border rounded-xl p-8 w-full max-w-md shadow-strong my-8"
                    >
                        <h2 className="text-2xl font-bold text-text mb-6">Edit Print Request</h2>
                        
                        <div className="space-y-6">
                            {/* Page Range */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-text font-bold mb-2">Start Page</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={editPageStart}
                                        onChange={(e) => setEditPageStart(Math.max(1, parseInt(e.target.value) || 1))}
                                        className="w-full bg-background border border-border rounded px-3 py-2 text-text"
                                    />
                                </div>
                                <div>
                                    <label className="block text-text font-bold mb-2">End Page</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={editPageEnd}
                                        onChange={(e) => setEditPageEnd(Math.max(editPageStart, parseInt(e.target.value) || 1))}
                                        className="w-full bg-background border border-border rounded px-3 py-2 text-text"
                                    />
                                </div>
                            </div>

                            {/* Print Type */}
                            <div>
                                <label className="block text-text font-bold mb-2">Print Type</label>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setEditPrintType('bw')}
                                        className={`flex-1 py-2 rounded font-bold transition text-sm ${
                                            editPrintType === 'bw'
                                                ? 'bg-primary text-background'
                                                : 'border border-border text-text hover:bg-hover'
                                        }`}
                                    >
                                        ⬜ B&W
                                    </button>
                                    <button
                                        onClick={() => setEditPrintType('color')}
                                        className={`flex-1 py-2 rounded font-bold transition text-sm ${
                                            editPrintType === 'color'
                                                ? 'bg-primary text-background'
                                                : 'border border-border text-text hover:bg-hover'
                                        }`}
                                    >
                                        🌈 Color
                                    </button>
                                </div>
                            </div>

                            {/* Copies */}
                            <div>
                                <label className="block text-text font-bold mb-2">Number of Copies</label>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setEditCopies(Math.max(1, editCopies - 1))}
                                        className="bg-hover text-text w-10 h-10 rounded font-bold hover:opacity-80 text-sm"
                                    >
                                        −
                                    </button>
                                    <input
                                        type="number"
                                        min="1"
                                        value={editCopies}
                                        onChange={(e) => setEditCopies(Math.max(1, parseInt(e.target.value) || 1))}
                                        className="flex-1 bg-background border border-border rounded px-3 py-2 text-text text-center text-sm"
                                    />
                                    <button
                                        onClick={() => setEditCopies(editCopies + 1)}
                                        className="bg-hover text-text w-10 h-10 rounded font-bold hover:opacity-80 text-sm"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            {/* Cost Breakdown */}
                            <div className="p-4 bg-soft-surface border border-border rounded">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-text-secondary">Pages: {editPageStart}-{editPageEnd} ({Math.max(1, editPageEnd - editPageStart + 1)})</span>
                                    <span className="text-text-secondary">Rs. {Math.max(1, editPageEnd - editPageStart + 1) * (editPrintType === 'bw' ? 5 : 20)}</span>
                                </div>
                                <div className="flex justify-between text-sm pb-2 border-b border-border mb-2">
                                    <span className="text-text-secondary">Copies: {editCopies}×</span>
                                </div>
                                <div className="flex justify-between font-bold text-text">
                                    <span>Total Cost</span>
                                    <span className="text-primary">Rs. {editTotalCost}</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setEditingPrintId(null)}
                                    className="flex-1 border border-border text-text py-2 rounded font-bold hover:bg-hover transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleConfirmEditPrintRequest}
                                    disabled={printLoading}
                                    className="flex-1 bg-primary text-background py-2 rounded font-bold hover:opacity-90 disabled:opacity-50 transition"
                                >
                                    {printLoading ? 'Updating...' : 'Update'}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default PrintPage;
