require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Google Generative AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

// Serve static files from the 'GeeksForGeeks' directory
app.use(express.static(path.join(__dirname)));

// MongoDB Connection Options (Modern Mongoose 6+ handled automatically)
const mongooseOptions = {
    serverSelectionTimeoutMS: 5000, 
    socketTimeoutMS: 45000,
    family: 4, // Force IPv4 to avoid potential DNS/IPv6 issues with Atlas
    retryWrites: true,
};

function connectDB() {
    console.log('Attempting to connect to MongoDB Atlas...');
    mongoose.connect(process.env.MONGODB_URI, mongooseOptions)
        .then(() => {
            console.log('Successfully connected to MongoDB Atlas!');
        })
        .catch((err) => {
            console.error('\n' + '='.repeat(50));
            console.error('CRITICAL: MongoDB Connection Failed');
            console.error('='.repeat(50));
            console.error('Message:', err.message);
            
            if (err.message.includes('selection timed out') || err.message.includes('ALERT_INTERNAL_ERROR')) {
                console.error('\nPOSSIBLE CAUSE: IP Whitelist Issue');
                console.error('Your current IP address might not be allowed to access the MongoDB Atlas cluster.');
                console.error('FIX: Go to MongoDB Atlas -> Network Access -> Add IP Address -> "Allow Access From Anywhere" (or add your current IP).');
            } else if (err.message.includes('authentication failed')) {
                console.error('\nPOSSIBLE CAUSE: Incorrect Credentials');
                console.error('The username or password in your .env file might be incorrect.');
            }
            
            console.error('='.repeat(50));
            console.log('Retrying in 10 seconds...\n');
            setTimeout(connectDB, 10000);
        });
}

connectDB();

// Monitor connection events
mongoose.connection.on('error', (err) => {
    console.error('MongoDB runtime error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB was disconnected.');
});

mongoose.connection.on('reconnected', () => {
    console.log('MongoDB has reconnected.');
});

// --- Schemas & Models ---

// Registration Schema
const registrationSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  collegeId: { type: String, required: true },
  email: { type: String, required: true },
  year: { type: String, default: '' },
  branch: { type: String, default: '' },
  event: { type: String, default: 'General Membership' },
  registeredAt: { type: Date, default: Date.now }
});
const Registration = mongoose.model('Registration', registrationSchema);

// Contact Message Schema
const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now }
});
const Contact = mongoose.model('Contact', contactSchema);

// User Progress Schema (for Learning Path)
const userProgressSchema = new mongoose.Schema({
  email: { type: String, required: true },
  roadmapKey: { type: String, required: true },
  completedWeeks: { type: [Number], default: [] },
  updatedAt: { type: Date, default: Date.now }
});
const UserProgress = mongoose.model('UserProgress', userProgressSchema);

// Profile Analysis Schema
const profileAnalysisSchema = new mongoose.Schema({
  email: { type: String, required: true },
  profileUrl: { type: String, required: true },
  stats: {
    total: Number,
    easy: Number,
    medium: Number,
    hard: Number,
    rank: String
  },
  strengths: [String],
  weaknesses: [String],
  analyzedAt: { type: Date, default: Date.now }
});
const ProfileAnalysis = mongoose.model('ProfileAnalysis', profileAnalysisSchema);

// --- Routes ---

// Default route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Event Registration Endpoint
app.post('/api/register', async (req, res) => {
  try {
    const { fullName, collegeId, email, year, branch, event } = req.body;
    
    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      console.error('Database connection not ready. Current state:', mongoose.connection.readyState);
      return res.status(503).json({ success: false, message: 'Database is not connected. Please try again later.' });
    }

    if (!fullName || !collegeId || !email) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled.' });
    }
    const newRegistration = new Registration({ fullName, collegeId, email, year, branch, event: event || 'General Membership' });
    await newRegistration.save();
    res.status(201).json({ success: true, message: 'Successfully registered! Welcome to GFG RIT.' });
  } catch (error) {
    console.error('Registration Error Details:', error);
    res.status(500).json({ success: false, message: 'Server error during registration: ' + error.message });
  }
});

// Contact Form Endpoint
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    const newMessage = new Contact({ name, email, message });
    await newMessage.save();
    res.status(201).json({ success: true, message: 'Your message has been sent successfully!' });
  } catch (error) {
    console.error('Contact Form Error:', error);
    res.status(500).json({ success: false, message: 'Server error while sending message.' });
  }
});

// Activity Feed — Recent Registrations
app.get('/api/activity/registrations', async (req, res) => {
  try {
    const regs = await Registration.find().sort({ registeredAt: -1 }).limit(8).select('fullName email registeredAt');
    const total = await Registration.countDocuments();
    res.json({ success: true, data: regs, total });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching registrations.' });
  }
});

// Activity Feed — Recent Contact Messages
app.get('/api/activity/contacts', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ submittedAt: -1 }).limit(5).select('name email submittedAt');
    const total = await Contact.countDocuments();
    res.json({ success: true, data: contacts, total });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching contacts.' });
  }
});

// AI Mentor Endpoint (Real Gemini Integration)
app.post('/api/ai-mentor', async (req, res) => {
  try {
    const { prompt, mode } = req.body;
    
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
      return res.json({ success: true, reply: "I'm currently in 'Demo Mode' because the Gemini API key is not set. Please add a valid key to the .env file to enable real AI responses!" });
    }

    let contextualPrompt = "";
    if (mode === "Explain Concept") {
        contextualPrompt = `You are a technical mentor. Explain the following coding concept clearly and concisely for a student: ${prompt}`;
    } else if (mode === "Hint Mode") {
        contextualPrompt = `You are a technical mentor. A student is stuck on a problem related to ${prompt}. Give them a helpful hint that guides them toward the solution without giving the answer directly.`;
    } else if (mode === "Code Explanation") {
        contextualPrompt = `You are a technical mentor. Explain how this code works, its logic, and its time/space complexity: ${prompt}`;
    } else {
        contextualPrompt = prompt;
    }

    const result = await model.generateContent(contextualPrompt);
    const response = await result.response;
    const text = response.text();

    res.json({ success: true, reply: text });
  } catch (error) {
    console.error('--- AI Mentor Error Detail ---');
    console.error('Status:', error.status);
    console.error('Message:', error.message);
    if (error.errorDetails) {
        console.error('Details:', JSON.stringify(error.errorDetails, null, 2));
    }
    console.error('-----------------------------');
    
    let userMessage = 'AI Mentor is currently experiencing technical difficulties.';
    if (error.status === 404) {
        userMessage = 'AI Service is temporarily unavailable (404). Please verify your API key permissions.';
    } else if (error.status === 403) {
        userMessage = 'AI Service access denied (403). Please check your API key and billing/quota settings.';
    }
    
    res.status(500).json({ success: false, message: userMessage });
  }
});

// Save User Progress (Learning Path)
app.post('/api/user-progress', async (req, res) => {
    try {
        const { email, roadmapKey, completedWeeks } = req.body;
        if (!email || !roadmapKey) return res.status(400).json({ success: false, message: 'Missing required fields.' });

        await UserProgress.findOneAndUpdate(
            { email, roadmapKey },
            { completedWeeks, updatedAt: Date.now() },
            { upsert: true, new: true }
        );
        res.json({ success: true, message: 'Progress saved successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to save progress.' });
    }
});

// Get User Progress
app.get('/api/user-progress/:email/:roadmapKey', async (req, res) => {
    try {
        const { email, roadmapKey } = req.params;
        const progress = await UserProgress.findOne({ email, roadmapKey });
        res.json({ success: true, data: progress || { completedWeeks: [] } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch progress.' });
    }
});

// Save Profile Analysis
app.post('/api/save-analysis', async (req, res) => {
    try {
        const { email, profileUrl, stats, strengths, weaknesses } = req.body;
        const analysis = new ProfileAnalysis({ email, profileUrl, stats, strengths, weaknesses });
        await analysis.save();
        res.json({ success: true, message: 'Analysis saved.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to save analysis.' });
    }
});

// Get Latest Profile Analysis
app.get('/api/latest-analysis/:email', async (req, res) => {
    try {
        const { email } = req.params;
        const analysis = await ProfileAnalysis.findOne({ email }).sort({ analyzedAt: -1 });
        res.json({ success: true, data: analysis });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch analysis.' });
    }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
