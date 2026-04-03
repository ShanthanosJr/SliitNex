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

        const users = [
            {
                username: 'kavishka_raj',
                sliitId: 'IT23000001',
                firstName: 'Kavishka',
                lastName: 'Rajapaksa',
                email: 'it23000001@my.sliit.lk',
                password: 'password123',
                phone: '0771234567',
                year: 2,
                semester: 1,
                gender: 'Male',
                age: 22,
                interests: ['Programming', 'AI/ML', 'Web Development'],
                hobbies: ['Coding', 'Reading Tech Blogs'],
                funActivities: 'Hackathons and tech meetups',
                relationshipGoals: 'study partner',
                bio: 'Passionate developer interested in AI and full-stack development. Always eager to learn new technologies!',
                profilePicture: '',
                vibeTags: ['Tech Enthusiast', 'Night Owl', 'Team Player']
            },
            {
                username: 'sachini_perera',
                sliitId: 'IT23000002',
                firstName: 'Sachini',
                lastName: 'Perera',
                email: 'it23000002@my.sliit.lk',
                password: 'password123',
                phone: '0772345678',
                year: 2,
                semester: 2,
                gender: 'Female',
                age: 21,
                interests: ['UI/UX Design', 'Graphic Design', 'Photography'],
                hobbies: ['Drawing', 'Photography', 'Traveling'],
                funActivities: 'Art exhibitions and photo walks',
                relationshipGoals: 'friends',
                bio: 'Creative soul who loves designing beautiful interfaces and capturing moments through photography.',
                profilePicture: '',
                vibeTags: ['Creative', 'Outgoing', 'Visual Thinker']
            },
            {
                username: 'dinuka_silva',
                sliitId: 'IT23000003',
                firstName: 'Dinuka',
                lastName: 'Silva',
                email: 'it23000003@my.sliit.lk',
                password: 'password123',
                phone: '0773456789',
                year: 3,
                semester: 1,
                gender: 'Male',
                age: 23,
                interests: ['Cybersecurity', 'Networking', 'Cloud Computing'],
                hobbies: ['Gaming', 'Chess', 'Hiking'],
                funActivities: 'Capture the flag competitions',
                relationshipGoals: 'networking',
                bio: 'Security enthusiast by day, gamer by night. Looking to connect with like-minded individuals.',
                profilePicture: '',
                vibeTags: ['Security Minded', 'Strategic', 'Adventurous']
            },
            {
                username: 'nethmi_fernando',
                sliitId: 'IT23000004',
                firstName: 'Nethmi',
                lastName: 'Fernando',
                email: 'it23000004@my.sliit.lk',
                password: 'password123',
                phone: '0774567890',
                year: 1,
                semester: 2,
                gender: 'Female',
                age: 20,
                interests: ['Data Science', 'Machine Learning', 'Statistics'],
                hobbies: ['Reading', 'Baking', 'Yoga'],
                funActivities: 'Book clubs and cooking experiments',
                relationshipGoals: 'study partner',
                bio: 'Data nerd who loves finding patterns in everything. Always up for a good study session!',
                profilePicture: '',
                vibeTags: ['Analytical', 'Calm', 'Foodie']
            },
            {
                username: 'akash_gunawardena',
                sliitId: 'IT23000005',
                firstName: 'Akash',
                lastName: 'Gunawardena',
                email: 'it23000005@my.sliit.lk',
                password: 'password123',
                phone: '0775678901',
                year: 3,
                semester: 2,
                gender: 'Male',
                age: 24,
                interests: ['Mobile Development', 'IoT', 'Robotics'],
                hobbies: ['Building Projects', 'Drone Racing', 'Swimming'],
                funActivities: 'Maker faires and robotics competitions',
                relationshipGoals: 'networking',
                bio: 'Builder at heart. Love creating apps and working with hardware. Always have a new project!',
                profilePicture: '',
                vibeTags: ['Innovator', 'Active', 'Hands-on Learner']
            },
            {
                username: 'tharindi_bandara',
                sliitId: 'IT23000006',
                firstName: 'Tharindi',
                lastName: 'Bandara',
                email: 'it23000006@my.sliit.lk',
                password: 'password123',
                phone: '0776789012',
                year: 2,
                semester: 1,
                gender: 'Female',
                age: 22,
                interests: ['Software Engineering', 'Agile Methodologies', 'Project Management'],
                hobbies: ['Volunteering', 'Dancing', 'Writing'],
                funActivities: 'Community service and cultural events',
                relationshipGoals: 'friends',
                bio: 'Organized and people-oriented. Love working in teams and making things happen.',
                profilePicture: '',
                vibeTags: ['Leader', 'Empathetic', 'Organized']
            },
            {
                username: 'vimukthi_jayasinghe',
                sliitId: 'IT23000007',
                firstName: 'Vimukthi',
                lastName: 'Jayasinghe',
                email: 'it23000007@my.sliit.lk',
                password: 'password123',
                phone: '0777890123',
                year: 4,
                semester: 1,
                gender: 'Male',
                age: 25,
                interests: ['Blockchain', 'Cryptocurrency', 'Fintech'],
                hobbies: ['Trading', 'Research', 'Meditation'],
                funActivities: 'Crypto meetups and blockchain workshops',
                relationshipGoals: 'relationship',
                bio: 'Fascinated by decentralized technologies. Looking for meaningful connections.',
                profilePicture: '',
                vibeTags: ['Visionary', 'Focused', 'Philosophical']
            },
            {
                username: 'piyumi_wijesuriya',
                sliitId: 'IT23000008',
                firstName: 'Piyumi',
                lastName: 'Wijesuriya',
                email: 'it23000008@my.sliit.lk',
                password: 'password123',
                phone: '0778901234',
                year: 1,
                semester: 1,
                gender: 'Female',
                age: 19,
                interests: ['Web Development', 'Digital Marketing', 'Content Creation'],
                hobbies: ['Blogging', 'Video Editing', 'Music'],
                funActivities: 'Creating content and exploring new places',
                relationshipGoals: 'friends',
                bio: 'Fresh to uni life but excited to learn and grow. Love creating digital content!',
                profilePicture: '',
                vibeTags: ['Energetic', 'Creative', 'Social']
            },
            {
                username: 'lakshan_de_silva',
                sliitId: 'IT23000009',
                firstName: 'Lakshan',
                lastName: 'De Silva',
                email: 'it23000009@my.sliit.lk',
                password: 'password123',
                phone: '0779012345',
                year: 3,
                semester: 2,
                gender: 'Male',
                age: 23,
                interests: ['DevOps', 'System Administration', 'Automation'],
                hobbies: ['Linux Tinkering', 'Open Source', 'Cycling'],
                funActivities: 'Contributing to open source projects',
                relationshipGoals: 'study partner',
                bio: 'Infrastructure guy who loves automating everything. Big fan of efficiency!',
                profilePicture: '',
                vibeTags: ['Problem Solver', 'Eco-conscious', 'Collaborative']
            },
            {
                username: 'sandali_karunaratne',                username: 'sandali_karunaratne',                sliitId: 'IT23000010',
                firstName: 'Sandali',
                lastName: 'Karunaratne',
                email: 'it23000010@my.sliit.lk',
                password: 'password123',
                phone: '0770123456',
                year: 2,
                semester: 2,
                gender: 'Female',
                age: 21,
                interests: ['Human-Computer Interaction', 'Psychology', 'User Research'],
                hobbies: ['Painting', 'Journaling', 'Watching Movies'],
                funActivities: 'Film discussions and art therapy sessions',
                relationshipGoals: 'networking',
                bio: 'Interested in how people interact with technology. Love deep conversations!',
                profilePicture: '',
                vibeTags: ['Thoughtful', 'Introspective', 'Good Listener']
            }
        ];

        await User.create(users);

        console.log(`Successfully seeded ${users.length} users to the database!`);
        console.log('\nLogin credentials for all users:');
        console.log('Email: it2300000X@my.sliit.lk (replace X with 1-10)');
        console.log('Password: password123');
        console.log('\nExample: Email: it23000001@my.sliit.lk, Password: password123');
        
        process.exit();
    } catch (error) {
        console.error('Error seeding data: ', error);
        process.exit(1);
    }
};

seedData();
