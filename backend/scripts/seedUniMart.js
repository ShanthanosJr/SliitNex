// scripts/seedUniMart.js
const mongoose = require('mongoose');
require('dotenv').config();

const Inventory = require('../models/Inventory');
const Review = require('../models/Review');
const User = require('../models/User');

// Sample reviews with ratings and comments
const sampleReviews = [
    { rating: 5, text: 'Absolutely amazing! Highly recommend!' },
    { rating: 5, text: 'Perfect quality and taste. Will order again!' },
    { rating: 5, text: 'Exceeded my expectations. Great product!' },
    { rating: 4, text: 'Really good. Minor issues but overall satisfied.' },
    { rating: 4, text: 'Great quality. Minor improvements needed.' },
    { rating: 4, text: 'Very happy with this purchase.' },
    { rating: 3, text: 'Decent product. Nothing special.' },
    { rating: 3, text: 'Average quality. Does the job.' },
    { rating: 3, text: 'Satisfactory but could be better.' },
    { rating: 2, text: 'Not as good as expected.' },
];

const seedUnimartData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sliitNex');
        console.log('✓ Connected to MongoDB');

        // Clear existing inventory and reviews
        await Inventory.deleteMany({});
        await Review.deleteMany({});
        console.log('✓ Cleared existing inventory and reviews');

        // Get or use any existing user for seeding reviews
        let testUser = await User.findOne({ verified: true });
        if (!testUser) {
            // If no user exists, create one with unique identifiers
            const uniqueSuffix = Date.now().toString().slice(-8);
            testUser = await User.create({
                username: `seedbot_${uniqueSuffix}`,
                sliitId: `IT${uniqueSuffix}`,
                firstName: 'Seed',
                lastName: 'Bot',
                email: `seed${uniqueSuffix}@my.sliit.lk`,
                password: 'seedbot123',
                year: 2,
                semester: 1,
                gender: 'Other',
                age: 20,
                verified: true
            });
            console.log('✓ Created seed bot user');
        } else {
            console.log('✓ Using existing user for reviews');
        }

        // Seed food items
        const foodItems = [
            { name: 'Biryani', description: 'Fragrant basmati rice dish', price: 1000, stock: 15, category: 'food', image: 'https://img.freepik.com/premium-photo/chicken-biryani-with-steamed-basmati-rice_1142389-548.jpg', reviewCount: 0, averageRating: 0 },
            { name: 'Chicken Bun', description: 'Soft bun with chicken filling', price: 250, stock: 25, category: 'food', image:'https://savoryspin.com/wp-content/uploads/2018/11/Picnic-Chicken-Stuffed-Buns-500x500.jpg', reviewCount: 0, averageRating: 0 }, 
            { name: 'Kottu Roti', description: 'Spicy chopped flatbread', price: 900, stock: 20, category: 'food',  image:'https://www.theflavorbender.com/wp-content/uploads/2018/03/Chicken-Kottu-Roti-The-Flavor-Bender-Featured-Image-SQ-8.jpg', reviewCount: 0, averageRating: 0 },
            { name: 'Deviled Mix', description: 'Spicy mixed vegetables', price: 750, stock: 18, category: 'food', image:'https://thumbs.dreamstime.com/b/chicken-devilled-dish-hot-spicy-chilli-stir-fry-very-tasty-271222003.jpg', reviewCount: 0, averageRating: 0 },
            { name: 'Coffee', description: 'Hot brewed coffee', price: 150, stock: 40, category: 'food', image:'https://t4.ftcdn.net/jpg/01/05/90/77/360_F_105907729_4RzHYsHJ2UFt5koUI19fc6VzyFPEjeXe.jpg', reviewCount: 0, averageRating: 0 },
            { name: 'Iced Tea', description: 'Cold refreshing tea', price: 200, stock: 35, category: 'food' , image:'https://thumbs.dreamstime.com/b/iced-milk-tea-14595538.jpg', reviewCount: 0, averageRating: 0 },
            { name: 'Lamprais', description: 'Rice and meat wrapped in banana leaf', price: 400, stock: 12, category: 'food', image: 'https://upload.wikimedia.org/wikipedia/commons/8/8e/Lamprais_%282%29.jpg', reviewCount: 0, averageRating: 0 },
            { name: 'Wadai', description: 'Fried lentil snack', price: 60, stock: 30, category: 'food', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRuFnplS8qtwZDxlW25x_3Ycv64LSrJJlj8w&s', reviewCount: 0, averageRating: 0 },
            { name: 'Burger', description: 'Burger with stuffed chicken', price: 300, stock: 30, category: 'food', image: 'https://images.pexels.com/photos/1633578/pexels-photo-1633578.jpeg?cs=srgb&dl=beef-bread-buns-1633578.jpg&fm=jpg', reviewCount: 0, averageRating: 0 }
        ];

        // Seed stationery items
        const stationeryItems = [
            { name: 'Notebook A4', description: '100 page lined notebook', price: 280, stock: 50, category: 'stationery', image:'https://rukminim2.flixcart.com/image/480/640/xif0q/diary-notebook/0/n/b/a4-notebook-smooth-paper-spiral-notebook-a4-size-200-pages-original-imagnh9utktc4jhz.jpeg?q=90', reviewCount: 0, averageRating: 0 },
            { name: 'Ballpoint Pen Set', description: 'Pack of 10 blue pens', price: 250, stock: 45, category: 'stationery', image:'https://img.freepik.com/free-vector/excellent-vector-set-colorfull-pens-isolated-white_1284-48172.jpg?semt=ais_hybrid&w=740&q=80', reviewCount: 0, averageRating: 0 },
            { name: 'Highlighter Markers', description: 'Set of 4 fluorescent colors', price: 200, stock: 30, category: 'stationery', image:'https://i5.walmartimages.com/seo/Uxcell-Highlighter-Pen-Water-Based-Broad-Tip-Writing-Marker-Pens-6-Colors-1-Set_3e49128d-41f6-436f-97d3-a59f980f2729.db99bded933d45c0cc697a382b4a070c.jpeg?odnHeight=768&odnWidth=768&odnBg=FFFFFF', reviewCount: 0, averageRating: 0 },
            { name: 'Mechanical Pencil', description: '0.7mm automatic pencil', price: 90, stock: 60, category: 'stationery', image:'https://media.istockphoto.com/id/623440674/photo/mechanical-pencils-of-various-color.jpg?s=612x612&w=0&k=20&c=jy2qLNBtpFPxbwth4MiEI267cz8FvENQybVMXshtfdU=', reviewCount: 0, averageRating: 0 },
            { name: 'Eraser', description: 'Combo pack erasers', price: 50, stock: 40, category: 'stationery', image: 'https://5.imimg.com/data5/GK/RH/KB/SELLER-80261643/eraser.jpg', reviewCount: 0, averageRating: 0 },
            { name: 'Graph Paper Pad', description: '50 sheets graph paper', price: 220, stock: 35, category: 'stationery', image:'https://m.media-amazon.com/images/I/71lOZL1PH3L.jpg', reviewCount: 0, averageRating: 0 },
            { name: 'File Folders', description: 'Pack of 5 colored folders', price: 180, stock: 25, category: 'stationery', image:'https://image.made-in-china.com/2f0j00IiOYcGjBfrow/PP-Office-Stationery-A4-A5-Paper-Document-File-Folder.jpg', reviewCount: 0, averageRating: 0 },
            { name: 'Sticky Notes', description: '3 x 3 inch colorful pads', price: 100, stock: 55, category: 'stationery', image: 'https://m.media-amazon.com/images/I/71spLX1XYBL.jpg', reviewCount: 0, averageRating: 0 },
            { name: 'Ruler', description: '12 inch with triangle', price: 75, stock: 40, category: 'stationery', image:'https://i5.walmartimages.com/seo/Torubia-Rulers-12Inch-7Pcs-Assorted-Colors-Ruler-with-Centimeters-and-Inches-Plastic-Rulers-Ruler-Ruler-Supplies-Random-Color_3c202825-8275-4a3d-aa57-a72cc2d38726.4203f9c0ba41297695a374c539777f97.png?odnHeight=768&odnWidth=768&odnBg=FFFFFF', reviewCount: 0, averageRating: 0 },
            { name: 'Calculator', description: 'Basic scientific calculator', price: 950, stock: 8, category: 'stationery', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3Ambe1BzVSFjTorOc_sETCgSP_43-j9jXXA&s', reviewCount: 0, averageRating: 0 }
        ];

        const allItems = [...foodItems, ...stationeryItems];
        const savedItems = await Inventory.insertMany(allItems);
        console.log(`✓ Seeded ${savedItems.length} items (${foodItems.length} food, ${stationeryItems.length} stationery)`);

        // Seed reviews for each item
        let totalReviewsAdded = 0;
        let totalRatingSum = 0;

        for (const item of savedItems) {
            // Add 3-4 random reviews for each item
            const reviewCount = Math.floor(Math.random() * 2) + 3;
            const itemReviews = [];
            let ratingSum = 0;

            for (let i = 0; i < reviewCount; i++) {
                const sample = sampleReviews[Math.floor(Math.random() * sampleReviews.length)];
                itemReviews.push({
                    itemId: item._id,
                    userId: testUser._id,
                    bookingId: `SEED-${item._id}-${i}-${Date.now()}`,
                    rating: sample.rating,
                    reviewText: sample.text,
                    category: item.category
                });
                ratingSum += sample.rating;
                totalRatingSum += sample.rating;
            }

            // Insert reviews for this item
            await Review.insertMany(itemReviews);
            totalReviewsAdded += itemReviews.length;

            // Update item with average rating and review count
            const avgRating = (ratingSum / reviewCount).toFixed(2);
            await Inventory.findByIdAndUpdate(item._id, {
                averageRating: parseFloat(avgRating),
                reviewCount: reviewCount
            });
        }

        const overallAverage = (totalRatingSum / totalReviewsAdded).toFixed(2);
        console.log(`✓ Seeded ${totalReviewsAdded} reviews`);
        console.log(`📊 Overall average rating: ${overallAverage}⭐`);

        await mongoose.connection.close();
        console.log('✓ Database connection closed');
        console.log('\n✅ UniMart data with reviews seeded successfully!');
    } catch (error) {
        console.error('❌ Error seeding database:', error.message);
        process.exit(1);
    }
};

seedUnimartData();
