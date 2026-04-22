import React from 'react';
import { Routes, Route } from 'react-router-dom';
import UniMartHome from './unimart/UniMartHome';
import FoodPage from './unimart/FoodPage';
import StationeryPage from './unimart/StationeryPage';
import PrintPage from './unimart/PrintPage';

const UniMart = () => {
    return (
        <Routes>
            <Route path="/" element={<UniMartHome />} />
            <Route path="/food" element={<FoodPage />} />
            <Route path="/stationery" element={<StationeryPage />} />
            <Route path="/print" element={<PrintPage />} />
        </Routes>
    );
};

export default UniMart;
