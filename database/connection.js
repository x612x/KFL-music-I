const mongoose = require('mongoose');
const config = require('../config');
require('dotenv').config();

const MAX_RETRIES = 5;
const RETRY_DELAY = 5000; // 5 ثواني بين كل محاولة

let retryCount = 0;

const connectToDatabase = async () => {
    const uri = config.mongodb?.uri || process.env.MONGODB_URI;

    if (!uri) {
        console.error('❌ MongoDB URI not provided in config or .env');
        process.exit(1);
    }

    const attemptConnection = async () => {
        try {
            const connection = await mongoose.connect(uri, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
            });

            console.log(`✅ MongoDB Connected: ${connection.connection.host}`);

            // خطأ الاتصال
            mongoose.connection.on('error', (err) => {
                console.error('⚠️ MongoDB connection error:', err);
            });

            // فصل الاتصال
            mongoose.connection.on('disconnected', () => {
                console.warn('⚠️ MongoDB disconnected, attempting reconnection...');
                if (retryCount < MAX_RETRIES) {
                    retryCount++;
                    setTimeout(attemptConnection, RETRY_DELAY);
                } else {
                    console.error('❌ Max reconnection attempts reached. Exiting...');
                    process.exit(1);
                }
            });

            // إنهاء التطبيق
            process.on('SIGINT', async () => {
                await mongoose.connection.close();
                console.log('📦 MongoDB connection closed through app termination');
                process.exit(0);
            });

            return connection;

        } catch (error) {
            console.error(`❌ MongoDB connection attempt ${retryCount + 1} failed:`, error);
            retryCount++;
            if (retryCount < MAX_RETRIES) {
                console.log(`🔄 Retrying in ${RETRY_DELAY / 1000} seconds...`);
                setTimeout(attemptConnection, RETRY_DELAY);
            } else {
                console.error('❌ Max retries reached. Could not connect to MongoDB.');
                process.exit(1);
            }
        }
    };

    return attemptConnection();
};

module.exports = connectToDatabase;
