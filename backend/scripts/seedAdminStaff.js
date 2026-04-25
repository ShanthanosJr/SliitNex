const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');
const AdminStaff = require('../models/AdminStaff');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const adminStaffAccounts = [
    {
        username: 'unimart_admin',
        password: 'admin123',
        firstName: 'UniMart',
        lastName: 'Admin',
        role: 'admin'
    },
    {
        username: 'canteen_staff',
        password: 'staff123',
        firstName: 'Canteen',
        lastName: 'Staff',
        role: 'staff',
        department: 'canteen'
    },
    {
        username: 'stationery_staff',
        password: 'staff123',
        firstName: 'Stationery',
        lastName: 'Staff',
        role: 'staff',
        department: 'stationery'
    }
];

const seedAdminStaff = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sliitnex');
        console.log('MongoDB Connected');

        await AdminStaff.deleteMany({});
        const createdAccounts = await AdminStaff.create(adminStaffAccounts);

        console.log(`Successfully seeded ${createdAccounts.length} admin/staff accounts.`);
        console.log('Admin -> Username: unimart_admin, Password: admin123');
        console.log('Canteen Staff -> Username: canteen_staff, Password: staff123');
        console.log('Stationery Staff -> Username: stationery_staff, Password: staff123');
    } catch (error) {
        console.error('Error seeding AdminStaff data:', error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedAdminStaff();
