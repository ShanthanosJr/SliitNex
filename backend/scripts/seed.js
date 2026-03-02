const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sliitnex')
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log(err));

const seedData = async () => {
    try {
        await User.deleteMany();

        await User.create({
            sliitId: 'SLIIT/2023/001',
            name: 'Admin Member',
            email: 'admin@sliit.lk',
            password: 'password123',
            interests: ['Gaming', 'Coding'],
            reputationScore: 500
        });

        console.log('Database seeded successfully!');
        process.exit();
    } catch (error) {
        console.error('Error seeding data: ', error);
        process.exit(1);
    }
};

seedData();
