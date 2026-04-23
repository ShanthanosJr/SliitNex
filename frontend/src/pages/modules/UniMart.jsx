import React from 'react';
import { Routes, Route } from 'react-router-dom';
import UniMartHome from './unimart/UniMartHome';
import FoodPage from './unimart/FoodPage';
import StationeryPage from './unimart/StationeryPage';
import PrintPage from './unimart/PrintPage';
import UniMartStaffDashboard from './unimart/UniMartStaffDashboard';

const UniMart = () => {
    return (
        <Routes>
            <Route index element={<UniMartHome />} />
            <Route path="food" element={<FoodPage />} />
            <Route path="stationery" element={<StationeryPage />} />
            <Route path="print" element={<PrintPage />} />
            <Route path="staff/dashboard" element={<UniMartStaffDashboard />} />
        </Routes>
    );
};

export default UniMart;
