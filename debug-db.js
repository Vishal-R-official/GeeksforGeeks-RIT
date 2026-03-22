require('dotenv').config();
const mongoose = require('mongoose');

console.log('--- Database Debug Start ---');
console.log('URI:', process.env.MONGODB_URI.replace(/:.+@/, ':****@'));

const options = {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    family: 4,
    retryWrites: true,
};

mongoose.connect(process.env.MONGODB_URI, options)
    .then(() => {
        console.log('SUCCESS: Connected to MongoDB Atlas!');
        process.exit(0);
    })
    .catch((err) => {
        console.error('--- FAILURE DETAILS ---');
        console.error('Name:', err.name);
        console.error('Message:', err.message);
        console.error('Code:', err.code);
        
        if (err.message.includes('selection timed out')) {
            console.error('\nIDENTIFIED ISSUE: Connection Timeout');
            console.error('This is almost always an IP Whitelist issue in MongoDB Atlas.');
            console.error('ACTION REQUIRED: Go to MongoDB Atlas -> Network Access -> Add IP -> "Allow Access From Anywhere" (0.0.0.0/0).');
        } else if (err.message.includes('authentication failed')) {
            console.error('\nIDENTIFIED ISSUE: Invalid Credentials');
            console.error('Check your username and password in the .env file.');
        } else {
            console.error('\nOther error details:');
            console.dir(err, { depth: null });
        }
        process.exit(1);
    });
