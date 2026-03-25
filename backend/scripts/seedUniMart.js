// scripts/seedUniMart.js
const mongoose = require('mongoose');
require('dotenv').config();

const Inventory = require('../models/Inventory');

const seedUnimartData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sliitNex');
        console.log('✓ Connected to MongoDB');

        // Clear existing inventory
        await Inventory.deleteMany({});
        console.log('✓ Cleared existing inventory');

        // Seed food items
        const foodItems = [
            { name: 'Biryani', description: 'Fragrant basmati rice dish', price: 250, stock: 15, category: 'food' },
            { name: 'Chicken Bun', description: 'Soft bun with chicken filling', price: 120, stock: 25, category: 'food' },
            { name: 'Kottu Roti', description: 'Spicy chopped flatbread', price: 180, stock: 20, category: 'food' },
            { name: 'Deviled Mix', description: 'Spicy mixed vegetables', price: 150, stock: 18, category: 'food' },
            { name: 'Coffee', description: 'Hot brewed coffee', price: 80, stock: 40, category: 'food' },
            { name: 'Iced Tea', description: 'Cold refreshing tea', price: 70, stock: 35, category: 'food' },
            { name: 'Lamprais', description: 'Rice and meat wrapped in banana leaf', price: 200, stock: 12, category: 'food' },
            { name: 'Wadai', description: 'Fried lentil snack', price: 60, stock: 30, category: 'food' },
            { name: 'Image Test', description: 'Test image item', price: 60, stock: 30, category: 'food', image: 'https://images.pexels.com/photos/1633578/pexels-photo-1633578.jpeg?cs=srgb&dl=beef-bread-buns-1633578.jpg&fm=jpg' }
        ];

        // Seed stationery items
        const stationeryItems = [
            { name: 'Notebook A4', description: '100 page lined notebook', price: 280, stock: 50, category: 'stationery' },
            { name: 'Ballpoint Pen Set', description: 'Pack of 10 blue pens', price: 150, stock: 45, category: 'stationery' },
            { name: 'Highlighter Markers', description: 'Set of 4 fluorescent colors', price: 200, stock: 30, category: 'stationery' },
            { name: 'Mechanical Pencil', description: '0.7mm automatic pencil', price: 90, stock: 60, category: 'stationery' },
            { name: 'Eraser Set', description: 'Combo pack erasers', price: 50, stock: 40, category: 'stationery' },
            { name: 'Graph Paper Pad', description: '50 sheets graph paper', price: 120, stock: 35, category: 'stationery' },
            { name: 'File Folders', description: 'Pack of 5 colored folders', price: 180, stock: 25, category: 'stationery' },
            { name: 'Sticky Notes', description: '3 x 3 inch colorful pads', price: 100, stock: 55, category: 'stationery' },
            { name: 'Ruler Set', description: '12 inch with triangle', price: 75, stock: 40, category: 'stationery' },
            { name: 'Calculator', description: 'Basic scientific calculator', price: 450, stock: 8, category: 'stationery' }
        ];

        const allItems = [...foodItems, ...stationeryItems];
        await Inventory.insertMany(allItems);
        console.log(`✓ Seeded ${allItems.length} items (${foodItems.length} food, ${stationeryItems.length} stationery)`);

        await mongoose.connection.close();
        console.log('✓ Database connection closed');
    } catch (error) {
        console.error('❌ Error seeding database:', error.message);
        process.exit(1);
    }
};

seedUnimartData();
