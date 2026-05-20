import mongoose from 'mongoose';
import Gallery from './models/Gallery.js';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
    try {
        await Gallery.create({
            title: 'test title',
            image: '/uploads/test.jpg',
            category: 'test'
        });
        console.log('Success, no schema validation error fired');
    } catch (err) {
        console.error('Error validation:', err.message);
    }
    process.exit();
});
