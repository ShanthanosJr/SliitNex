import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import ComplaintsList from '../../../components/unimart/ComplaintsList';
import { setError, setLoading } from '../../../redux/slices/uniMartSlice';
import { useUnimartAPI } from '../../../services/unimartService';

const ComplaintsManagement = () => {
    const dispatch = useDispatch();
    const { loading } = useSelector((state) => state.uniMart);
    const api = useUnimartAPI();

    useEffect(() => {
        // Check if user is staff/admin (this should ideally be done via auth context)
        const userRole = localStorage.getItem('userRole');
        if (!['staff', 'admin', 'management'].includes(userRole)) {
            dispatch(setError('You do not have permission to access this page'));
        }
    }, [dispatch]);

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
                        📋 Complaint Management
                    </h1>
                    <p className="text-text-secondary">Manage and resolve UniMart complaints from users</p>
                </motion.div>
            </div>

            {/* Content */}
            <div className="p-6 md:p-12 lg:p-24">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <ComplaintsList api={api} />
                </motion.div>
            </div>
        </div>
    );
};

export default ComplaintsManagement;
