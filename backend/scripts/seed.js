const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');
const User = require('../models/User');
const AdminStaff = require('../models/AdminStaff');
const Community = require('../models/Community');
const Conversation = require('../models/Conversation');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sliitnex')
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log(err));

const seedData = async () => {
    try {
        await User.deleteMany();
        await AdminStaff.deleteMany();
        await Community.deleteMany();
        await Conversation.deleteMany({ type: { $in: ['group', 'community'] } });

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

        await AdminStaff.create(adminStaffAccounts);

        const users = [
            {
                username: 'kavishka_rajapaksa',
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
                interests: ['Mobile Development', 'iOS Development', 'Swift'],
                hobbies: ['Apple Ecosystem', 'Podcasts', 'Gym'],
                funActivities: 'App development challenges',
                relationshipGoals: 'networking',
                bio: 'iOS developer who loves creating seamless mobile experiences. Always exploring the latest Apple technologies.',
                profilePicture: '',
                vibeTags: ['Apple Fan', 'Fitness Enthusiast', 'Detail Oriented']
            },
            {
                username: 'malith_jayasinghe',
                sliitId: 'IT23000006',
                firstName: 'Malith',
                lastName: 'Jayasinghe',
                email: 'it23000006@my.sliit.lk',
                password: 'password123',
                phone: '0776789012',
                year: 2,
                semester: 1,
                gender: 'Male',
                age: 22,
                interests: ['Game Development', 'Unity', 'C#'],
                hobbies: ['Gaming', 'Anime', 'Music Production'],
                funActivities: 'Game jams and indie game development',
                relationshipGoals: 'friends',
                bio: 'Game developer at heart! Love creating immersive worlds and interactive experiences.',
                profilePicture: '',
                vibeTags: ['Gamer', 'Creative', 'Imaginative']
            },
            {
                username: 'yasith_wijesinghe',
                sliitId: 'IT23000007',
                firstName: 'Yasith',
                lastName: 'Wijesinghe',
                email: 'it23000007@my.sliit.lk',
                password: 'password123',
                phone: '0777890123',
                year: 4,
                semester: 1,
                gender: 'Male',
                age: 25,
                interests: ['Software Architecture', 'Microservices', 'DevOps'],
                hobbies: ['Reading', 'Mentoring', 'Open Source'],
                funActivities: 'Tech conferences and community events',
                relationshipGoals: 'networking',
                bio: 'Final year student passionate about scalable systems and helping others grow in tech.',
                profilePicture: '',
                vibeTags: ['Mentor', 'Leader', 'Knowledge Seeker']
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
                username: 'sandali_karunaratne',
                sliitId: 'IT23000010',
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

        // Seed Communities
        const communities = [
            {
                name: 'SLIIT Tech Enthusiasts',
                description: 'A community for tech lovers at SLIIT. Discuss latest technologies, share projects, and collaborate on innovative ideas.',
                category: 'Technology',
                rules: ['Be respectful', 'Share knowledge', 'No spam'],
                icon: '💻',
                banner: '',
                memberCount: 0,
                isPublic: true,
                tags: ['Technology', 'Innovation', 'Collaboration']
            },
            {
                name: 'SLIIT Creative Minds',
                description: 'For artists, designers, and creative souls. Share your work, get feedback, and inspire each other.',
                category: 'Creative',
                rules: ['Be constructive with feedback', 'Respect copyrights', 'Keep it positive'],
                icon: '🎨',
                banner: '',
                memberCount: 0,
                isPublic: true,
                tags: ['Art', 'Design', 'Creativity']
            },
            {
                name: 'SLIIT Study Buddies',
                description: 'Find study partners, share notes, and help each other excel academically.',
                category: 'Academic',
                rules: ['Academic integrity', 'Help others learn', 'No cheating'],
                icon: '📚',
                banner: '',
                memberCount: 0,
                isPublic: true,
                tags: ['Study', 'Academic', 'Learning']
            },
            {
                name: 'SLIIT Sports & Fitness',
                description: 'Stay active and healthy! Organize sports events, share fitness tips, and motivate each other.',
                category: 'Sports',
                rules: ['Be inclusive', 'Respect different fitness levels', 'Safety first'],
                icon: '⚽',
                banner: '',
                memberCount: 0,
                isPublic: true,
                tags: ['Sports', 'Fitness', 'Health']
            },
            {
                name: 'SLIIT Music & Culture',
                description: 'Celebrate music, culture, and entertainment. Share playlists, discuss concerts, and connect over shared interests.',
                category: 'Entertainment',
                rules: ['Respect diverse tastes', 'No hate speech', 'Keep discussions civil'],
                icon: '🎵',
                banner: '',
                memberCount: 0,
                isPublic: true,
                tags: ['Music', 'Culture', 'Entertainment']
            }
        ];

        const createdCommunities = await Community.create(communities);

        // Create community conversations and add some users
        const seededUsers = await User.find({});

        for (const community of createdCommunities) {
            // Create conversation for the community
            const conversation = await Conversation.create({
                participants: [], // Will be populated when users join
                name: community.name,
                type: 'community',
                description: community.description,
                groupIcon: community.icon,
                admin: seededUsers[0]._id, // First user as admin
                lastMessage: `Welcome to ${community.name}!`,
                lastUpdated: new Date()
            });

            // Update community with conversation ID
            community.conversationId = conversation._id;
            await community.save();

            // Add first 3 users to each community
            const membersToAdd = seededUsers.slice(0, 3);
            for (const user of membersToAdd) {
                conversation.participants.push(user._id);
            }
            await conversation.save();

            // Update member count
            community.memberCount = conversation.participants.length;
            await community.save();
        }

        console.log(`Successfully seeded ${users.length} students, ${adminStaffAccounts.length} admin/staff accounts, and ${communities.length} communities to the database!`);
        console.log('\nLogin credentials for all users:');
        console.log('Email: it2300000X@my.sliit.lk (replace X with 1-10)');
        console.log('Password: password123');
        console.log('\nExample: Email: it23000001@my.sliit.lk, Password: password123');
        console.log('\nAdmin/Staff credentials:');
        console.log('Admin -> Username: unimart_admin, Password: admin123');
        console.log('Canteen Staff -> Username: canteen_staff, Password: staff123');
        console.log('Stationery Staff -> Username: stationery_staff, Password: staff123');

        process.exit();
    } catch (error) {
        console.error('Error seeding data: ', error);
        process.exit(1);
    }
};

seedData();
