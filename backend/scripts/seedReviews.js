// scripts/seedReviews.js
const mongoose = require('mongoose');
require('dotenv').config();

const Inventory = require('../models/Inventory');
const User = require('../models/User');
const Review = require('../models/Review');
const UniMartBooking = require('../models/UniMartBooking');

// Sample review texts for different ratings
const reviewTexts = {
    5: [
        'Absolutely amazing! Highly recommend!',
        'Perfect quality and taste. Will order again!',
        'Exceeded my expectations. Great product!',
        'Best purchase ever. Love it!',
        'Outstanding! Great value for money.',
        'Couldn\'t ask for better. 5 stars deserved!',
        'Exceptional quality and service.',
        'Worth every penny. Highly satisfied!',
        'Fantastic product. Very happy with purchase.',
        'Top notch! Highly impressed!'
    ],
    4: [
        'Really good. Minor issues but overall satisfied.',
        'Great quality. Minor improvements needed.',
        'Very happy with this purchase.',
        'Good product. Meets expectations.',
        'Satisfied with the quality.',
        'Nice item. Good value.',
        'Would recommend to others.',
        'Pretty good. Worth buying.',
        'Excellent overall experience.',
        'Good quality and fair price.'
    ],
    3: [
        'Decent product. Nothing special.',
        'Average quality. Does the job.',
        'It\'s okay. Expected a bit more.',
        'Satisfactory but could be better.',
        'Good but has some flaws.',
        'Acceptable quality for the price.',
        'Fair product. Some pros and cons.',
        'Meets basic expectations.',
        'Decent value for money.',
        'Could be improved in some areas.'
    ],
    2: [
        'Not as good as expected.',
        'Disappointed with quality.',
        'Had some issues with this.',
        'Below average quality.',
        'Needs improvement.',
        'Wouldn\'t recommend.',
        'Not satisfied with this purchase.',
        'Could have been better.',
        'Several issues encountered.',
        'Below expectations.'
    ],
    1: [
        'Very disappointed. Waste of money.',
        'Poor quality. Do not recommend.',
        'Terrible product. Not worth it.',
        'Completely unsatisfied.',
        'Avoid this product.',
        'Not recommended at all.',
        'Major issues with this item.',
        'Very poor experience.',
        'Regret this purchase.',
        'Extremely disappointed.'
    ]
};

const generateRandomReviews = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sliitNex');
        console.log('✓ Connected to MongoDB');

        // Get all items
        const items = await Inventory.find({});
        console.log(`✓ Found ${items.length} items`);

        // Get all users
        let users = await User.find({ role: { $in: ['user', 'student'] } }).limit(10);
        
        // If not enough users, create test users
        if (users.length < 5) {
            console.log('⚠️  Not enough users found. Creating test users...');
            const testUsers = [];
            for (let i = 1; i <= 5; i++) {
                const user = await User.create({
                    username: `testuser${i}`,
                    sliitId: `IT2100000${i}`,
                    firstName: `Test`,
                    lastName: `User${i}`,
                    email: `testuser${i}@my.sliit.lk`,
                    password: 'hashed_password_123',
                    role: 'user',
                    year: 2,
                    semester: 1,
                    gender: 'Other',
                    age: 20,
                    verified: true
                });
                testUsers.push(user);
            }
            users = testUsers;
            console.log(`✓ Created ${testUsers.length} test users`);
        }

        // Clear existing reviews
        await Review.deleteMany({});
        console.log('✓ Cleared existing reviews');

        // Generate reviews
        let reviewsCreated = 0;
        const reviews = [];

        for (const item of items) {
            // Generate 2-4 reviews per item
            const reviewCount = Math.floor(Math.random() * 3) + 2;

            for (let i = 0; i < reviewCount; i++) {
                // Random user
                const randomUser = users[Math.floor(Math.random() * users.length)];
                
                // Random rating (weighted towards higher ratings)
                const rand = Math.random();
                let rating;
                if (rand < 0.4) rating = 5;
                else if (rand < 0.65) rating = 4;
                else if (rand < 0.85) rating = 3;
                else if (rand < 0.95) rating = 2;
                else rating = 1;

                // Get random review text for this rating
                const reviewTextArray = reviewTexts[rating];
                const reviewText = reviewTextArray[Math.floor(Math.random() * reviewTextArray.length)];

                // Create a unique booking ID for this review
                const bookingId = `BOOK-${item._id.toString().slice(0, 8)}-${randomUser._id.toString().slice(0, 8)}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

                reviews.push({
                    itemId: item._id,
                    userId: randomUser._id,
                    bookingId: bookingId,
                    rating: rating,
                    reviewText: reviewText,
                    category: item.category
                });

                reviewsCreated++;
            }
        }

        // Insert all reviews
        await Review.insertMany(reviews);
        console.log(`✓ Created ${reviewsCreated} random reviews`);

        // Calculate and display statistics
        const ratingStats = await Review.aggregate([
            {
                $group: {
                    _id: '$rating',
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: -1 } }
        ]);

        console.log('\n📊 Review Rating Distribution:');
        ratingStats.forEach(stat => {
            console.log(`  ${stat._id}⭐: ${stat.count} reviews`);
        });

        // Show some sample reviews
        const sampleReviews = await Review.find().limit(3).populate('itemId', 'name').populate('userId', 'name');
        console.log('\n📝 Sample Reviews:');
        sampleReviews.forEach(review => {
            console.log(`  - "${review.reviewText}" (${review.rating}⭐) - ${review.itemId.name} by ${review.userId.name}`);
        });

        await mongoose.connection.close();
        console.log('\n✓ Database connection closed');
        console.log('\n✅ Review seeding completed successfully!');
    } catch (error) {
        console.error('❌ Error seeding reviews:', error.message);
        process.exit(1);
    }
};

generateRandomReviews();
