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
            { name: 'Biryani', description: 'Fragrant basmati rice dish', price: 1000, stock: 15, category: 'food', image: 'https://img.freepik.com/premium-photo/chicken-biryani-with-steamed-basmati-rice_1142389-548.jpg' },
            { name: 'Chicken Bun', description: 'Soft bun with chicken filling', price: 250, stock: 25, category: 'food', image:'https://savoryspin.com/wp-content/uploads/2018/11/Picnic-Chicken-Stuffed-Buns-500x500.jpg' }, 
            { name: 'Kottu Roti', description: 'Spicy chopped flatbread', price: 900, stock: 20, category: 'food',  image:'https://www.theflavorbender.com/wp-content/uploads/2018/03/Chicken-Kottu-Roti-The-Flavor-Bender-Featured-Image-SQ-8.jpg' },
            { name: 'Deviled Mix', description: 'Spicy mixed vegetables', price: 750, stock: 18, category: 'food', image:'https://thumbs.dreamstime.com/b/chicken-devilled-dish-hot-spicy-chilli-stir-fry-very-tasty-271222003.jpg' },
            { name: 'Coffee', description: 'Hot brewed coffee', price: 150, stock: 40, category: 'food', image:'https://t4.ftcdn.net/jpg/01/05/90/77/360_F_105907729_4RzHYsHJ2UFt5koUI19fc6VzyFPEjeXe.jpg' },
            { name: 'Iced Tea', description: 'Cold refreshing tea', price: 200, stock: 35, category: 'food' , image:'https://thumbs.dreamstime.com/b/iced-milk-tea-14595538.jpg'},
            { name: 'Lamprais', description: 'Rice and meat wrapped in banana leaf', price: 400, stock: 12, category: 'food', image: 'https://upload.wikimedia.org/wikipedia/commons/8/8e/Lamprais_%282%29.jpg'},
            { name: 'Wadai', description: 'Fried lentil snack', price: 60, stock: 30, category: 'food', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRuFnplS8qtwZDxlW25x_3Ycv64LSrJJlj8w&s' },
            { name: 'Burger', description: 'Burger with stuffed chicken', price: 300, stock: 30, category: 'food', image: 'https://images.pexels.com/photos/1633578/pexels-photo-1633578.jpeg?cs=srgb&dl=beef-bread-buns-1633578.jpg&fm=jpg' }
        ];

        // Seed stationery items
        const stationeryItems = [
            { name: 'Notebook A4', description: '100 page lined notebook', price: 280, stock: 50, category: 'stationery', image:'https://rukminim2.flixcart.com/image/480/640/xif0q/diary-notebook/0/n/b/a4-notebook-smooth-paper-spiral-notebook-a4-size-200-pages-original-imagnh9utktc4jhz.jpeg?q=90' },
            { name: 'Ballpoint Pen Set', description: 'Pack of 10 blue pens', price: 250, stock: 45, category: 'stationery', image:'https://img.freepik.com/free-vector/excellent-vector-set-colorfull-pens-isolated-white_1284-48172.jpg?semt=ais_hybrid&w=740&q=80'},
            { name: 'Highlighter Markers', description: 'Set of 4 fluorescent colors', price: 200, stock: 30, category: 'stationery', image:'https://i5.walmartimages.com/seo/Uxcell-Highlighter-Pen-Water-Based-Broad-Tip-Writing-Marker-Pens-6-Colors-1-Set_3e49128d-41f6-436f-97d3-a59f980f2729.db99bded933d45c0cc697a382b4a070c.jpeg?odnHeight=768&odnWidth=768&odnBg=FFFFFF' },
            { name: 'Mechanical Pencil', description: '0.7mm automatic pencil', price: 90, stock: 60, category: 'stationery', image:'https://media.istockphoto.com/id/623440674/photo/mechanical-pencils-of-various-color.jpg?s=612x612&w=0&k=20&c=jy2qLNBtpFPxbwth4MiEI267cz8FvENQybVMXshtfdU=' },
            { name: 'Eraser', description: 'Combo pack erasers', price: 50, stock: 40, category: 'stationery', image: 'https://5.imimg.com/data5/GK/RH/KB/SELLER-80261643/eraser.jpg'},
            { name: 'Graph Paper Pad', description: '50 sheets graph paper', price: 220, stock: 35, category: 'stationery', image:'https://m.media-amazon.com/images/I/71lOZL1PH3L.jpg' },
            { name: 'File Folders', description: 'Pack of 5 colored folders', price: 180, stock: 25, category: 'stationery', image:'https://image.made-in-china.com/2f0j00IiOYcGjBfrow/PP-Office-Stationery-A4-A5-Paper-Document-File-Folder.jpg' },
            { name: 'Sticky Notes', description: '3 x 3 inch colorful pads', price: 100, stock: 55, category: 'stationery', image: 'https://m.media-amazon.com/images/I/71spLX1XYBL.jpg'},
            { name: 'Ruler', description: '12 inch with triangle', price: 75, stock: 40, category: 'stationery', image:'https://i5.walmartimages.com/seo/Torubia-Rulers-12Inch-7Pcs-Assorted-Colors-Ruler-with-Centimeters-and-Inches-Plastic-Rulers-Ruler-Ruler-Supplies-Random-Color_3c202825-8275-4a3d-aa57-a72cc2d38726.4203f9c0ba41297695a374c539777f97.png?odnHeight=768&odnWidth=768&odnBg=FFFFFF' },
            { name: 'Calculator', description: 'Basic scientific calculator', price: 950, stock: 8, category: 'stationery', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3Ambe1BzVSFjTorOc_sETCgSP_43-j9jXXA&s' }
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
