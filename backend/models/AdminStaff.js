const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const AdminStaffSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
        select: false
    },
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    role: {
        type: String,
        enum: ['staff', 'admin', 'management'],
        default: 'staff'
    },
    department: {
        type: String,
        enum: ['canteen', 'stationery'],
        required: function () {
            return this.role === 'staff';
        }
    }
}, { timestamps: true });

AdminStaffSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

AdminStaffSchema.methods.matchPassword = async function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('AdminStaff', AdminStaffSchema);
