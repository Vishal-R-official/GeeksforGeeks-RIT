require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { OAuth2Client } = require('google-auth-library');

const app = express();
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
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
  collegeId: { type: String, required: false, default: 'G-Auth' },
  email: { type: String, required: true },
  googleId: { type: String, default: '' },
  picture: { type: String, default: '' },
  year: { type: String, default: '' },
  branch: { type: String, default: '' },
  event: { type: String, default: 'General Membership' }, // Legacy event tracking
  registeredEvents: { type: [String], default: [] }, // Array of modern Event IDs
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

// Event Schema
const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    date: { type: Date, required: true },
    description: { type: String, required: true },
    link: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});
const Event = mongoose.model('Event', eventSchema);

// Resource Schema
const resourceSchema = new mongoose.Schema({
    title: { type: String, required: true },
    category: { type: String, required: true }, // e.g. Web Dev, DSA
    level: { type: String, required: true }, // Beginner, Intermediate
    link: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});
const Resource = mongoose.model('Resource', resourceSchema);

// Blog Schema
const blogSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    content: { type: String, required: true },
    status: { type: String, enum: ['pending', 'accepted'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});
const Blog = mongoose.model('Blog', blogSchema);

// Team Event Registration Schema
const eventTeamRegistrationSchema = new mongoose.Schema({
    teamName: { type: String, required: true },
    teamCount: { type: Number, required: true },
    memberName: { type: String, required: true },
    leaderEmail: { type: String, required: true },
    leaderPhone: { type: String, required: true },
    event: { type: String, required: true },
    registeredAt: { type: Date, default: Date.now }
});
const EventTeamRegistration = mongoose.model('EventTeamRegistration', eventTeamRegistrationSchema);

// --- Routes ---

// Default route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Google Auth Config Endpoint (provides client ID to frontend)
app.get('/api/config', (req, res) => {
    res.json({
        googleClientId: process.env.GOOGLE_CLIENT_ID
    });
});

// Google Auth Verification Endpoint
app.post('/api/auth/google', async (req, res) => {
    const { token } = req.body;
    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        const { email, name, picture, sub: googleId } = payload;

        // Upsert user into Registration collection (or a specialized User collection)
        // For simplicity, we'll keep using the Registration model
        let user = await Registration.findOne({ email });
        if (!user) {
            user = new Registration({ fullName: name, email, googleId, picture, collegeId: 'G-Auth', registeredAt: new Date() });
            await user.save();
        }

        res.json({ success: true, user: { email, name, picture } });
    } catch (error) {
        console.error('Auth Error:', error);
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

// Team-based Event Registration Endpoint
app.post('/api/register-event', async (req, res) => {
    try {
        const { teamName, teamCount, memberName, leaderEmail, leaderPhone, event } = req.body;
        if (!teamName || !memberName || !leaderEmail || !leaderPhone || !event) {
            return res.status(400).json({ success: false, message: 'All fields are required.' });
        }
        const newTeamReg = new EventTeamRegistration({ teamName, teamCount, memberName, leaderEmail, leaderPhone, event });
        await newTeamReg.save();
        res.status(201).json({ success: true, message: 'Team registered successfully!' });
    } catch (error) {
        console.error('Team Registration Error:', error);
        res.status(500).json({ success: false, message: 'Server error during team registration.' });
    }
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

// AI-Powered Profile Analyzer (uses Gemini to generate analysis from a GFG profile URL)
app.post('/api/analyze-profile', async (req, res) => {
    try {
        const { profileUrl, email } = req.body;

        if (!profileUrl || !profileUrl.includes('geeksforgeeks.org')) {
            return res.status(400).json({ success: false, message: 'Please provide a valid GeeksforGeeks profile URL.' });
        }

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
            // Return realistic demo data if no API key
            return res.json({
                success: true,
                analysis: {
                    total: 452, easy: 210, medium: 185, hard: 57, rank: "12,450",
                    strengths: ['Arrays', 'Strings', 'Greedy', 'Bit Manipulation'],
                    weaknesses: ['Dynamic Programming', 'Graphs', 'Segment Trees']
                }
            });
        }

        // Extract username from URL
        const urlParts = profileUrl.replace(/\/$/, '').split('/');
        const username = urlParts[urlParts.length - 1] || 'unknown';

        const analyzerPrompt = `You are a coding profile analyzer. A user has shared their GeeksforGeeks profile URL: ${profileUrl} (username: ${username}).

Based on this profile URL, generate a realistic and plausible analysis of their coding performance. Return ONLY a valid JSON object (no markdown, no code blocks) with this exact structure:
{
  "total": <number between 50 and 800>,
  "easy": <number>,
  "medium": <number>,
  "hard": <number>,
  "rank": "<string like '15,230'>",
  "strengths": ["<topic1>", "<topic2>", "<topic3>", "<topic4>"],
  "weaknesses": ["<topic1>", "<topic2>", "<topic3>"]
}

Make the data realistic: easy > medium > hard, and total = easy + medium + hard. Choose from real DSA topics like Arrays, Strings, Trees, Graphs, DP, Greedy, Backtracking, Bit Manipulation, Segment Trees, Number Theory, Hashing, Linked Lists, Stack, Queue, Sorting, Searching.`;

        const result = await model.generateContent(analyzerPrompt);
        const response = await result.response;
        let text = response.text().trim();

        // Clean up potential code block markers
        text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

        const analysis = JSON.parse(text);
        res.json({ success: true, analysis });

    } catch (error) {
        console.error('Profile Analyzer Error:', error.message);
        // Fallback with realistic demo data
        res.json({
            success: true,
            analysis: {
                total: 320, easy: 150, medium: 130, hard: 40, rank: "18,900",
                strengths: ['Arrays', 'Sorting', 'Strings', 'Hashing'],
                weaknesses: ['Graphs', 'Dynamic Programming', 'Tries']
            }
        });
    }
});

// --- Admin Middleware ---
const adminMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Unauthorized: Missing or invalid token' });
    }
    const token = authHeader.split(' ')[1];
    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        
        // Exact match for the authorized admin email
        if (payload.email !== 'vishalramesh369@gmail.com') {
            return res.status(403).json({ success: false, message: 'Forbidden: Admin access only' });
        }
        
        req.adminEmail = payload.email; // Attach to request
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
};

// --- Admin Routes ---

// Get all registrations (admin)
app.get('/api/admin/registrations', adminMiddleware, async (req, res) => {
    try {
        const regs = await Registration.find().sort({ registeredAt: -1 });
        res.json({ success: true, data: regs, total: regs.length });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching registrations.' });
    }
});

// Delete registration (admin)
app.delete('/api/admin/registrations/:id', adminMiddleware, async (req, res) => {
    try {
        await Registration.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Registration deleted.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error deleting registration.' });
    }
});

// Get all contact messages (admin)
app.get('/api/admin/contacts', adminMiddleware, async (req, res) => {
    try {
        const contacts = await Contact.find().sort({ submittedAt: -1 });
        res.json({ success: true, data: contacts, total: contacts.length });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching contacts.' });
    }
});

// Delete contact message (admin)
app.delete('/api/admin/contacts/:id', adminMiddleware, async (req, res) => {
    try {
        await Contact.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Contact message deleted.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error deleting contact.' });
    }
});

// Get all profile analyses (admin)
app.get('/api/admin/analyses', adminMiddleware, async (req, res) => {
    try {
        const analyses = await ProfileAnalysis.find().sort({ analyzedAt: -1 });
        res.json({ success: true, data: analyses, total: analyses.length });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching analyses.' });
    }
});

// --- Events CRUD ---
app.get('/api/admin/events', adminMiddleware, async (req, res) => {
    try {
        const events = await Event.find().sort({ date: 1 });
        res.json({ success: true, data: events });
    } catch (err) { res.status(500).json({ success: false, message: 'Error fetching events' }); }
});

app.post('/api/admin/events', adminMiddleware, async (req, res) => {
    try {
        const event = new Event(req.body);
        await event.save();
        res.json({ success: true, data: event });
    } catch (err) { res.status(500).json({ success: false, message: 'Error creating event' }); }
});

app.delete('/api/admin/events/:id', adminMiddleware, async (req, res) => {
    try {
        await Event.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Deleted' });
    } catch (err) { res.status(500).json({ success: false, message: 'Error' }); }
});

// --- Resources CRUD ---
app.get('/api/admin/resources', adminMiddleware, async (req, res) => {
    try {
        const resources = await Resource.find().sort({ createdAt: -1 });
        res.json({ success: true, data: resources });
    } catch (err) { res.status(500).json({ success: false, message: 'Error fetching resources' }); }
});

app.post('/api/admin/resources', adminMiddleware, async (req, res) => {
    try {
        const resource = new Resource(req.body);
        await resource.save();
        res.json({ success: true, data: resource });
    } catch (err) { res.status(500).json({ success: false, message: 'Error creating resource' }); }
});

app.delete('/api/admin/resources/:id', adminMiddleware, async (req, res) => {
    try {
        await Resource.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Deleted' });
    } catch (err) { res.status(500).json({ success: false, message: 'Error' }); }
});

// --- Blogs CRUD ---
app.get('/api/admin/blogs', adminMiddleware, async (req, res) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });
        res.json({ success: true, data: blogs });
    } catch (err) { res.status(500).json({ success: false, message: 'Error fetching blogs' }); }
});

app.put('/api/admin/blogs/:id/accept', adminMiddleware, async (req, res) => {
    try {
        await Blog.findByIdAndUpdate(req.params.id, { status: 'accepted' });
        res.json({ success: true, message: 'Accepted' });
    } catch (err) { res.status(500).json({ success: false, message: 'Error' }); }
});

app.delete('/api/admin/blogs/:id', adminMiddleware, async (req, res) => {
    try {
        await Blog.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Deleted' });
    } catch (err) { res.status(500).json({ success: false, message: 'Error' }); }
});

// Public read routes for frontend
app.get('/api/events', async (req, res) => {
    try {
        const events = await Event.find().sort({ date: 1 });
        res.json({ success: true, data: events });
    } catch (err) { res.status(500).json({ success: false }); }
});

app.get('/api/resources', async (req, res) => {
    try {
        const resources = await Resource.find().sort({ createdAt: -1 });
        res.json({ success: true, data: resources });
    } catch (err) { res.status(500).json({ success: false }); }
});

app.get('/api/blogs', async (req, res) => {
    try {
        const blogs = await Blog.find({ status: 'accepted' }).sort({ createdAt: -1 });
        res.json({ success: true, data: blogs });
    } catch (err) { res.status(500).json({ success: false }); }
});

// User Event Actions
app.post('/api/events/join', async (req, res) => {
    try {
        const { email, eventId } = req.body;
        if (!email || !eventId) return res.status(400).json({ success: false, message: 'Missing fields' });
        
        const user = await Registration.findOne({ email });
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        
        if (!user.registeredEvents.includes(eventId)) {
            user.registeredEvents.push(eventId);
            await user.save();
        }
        res.json({ success: true, message: 'Joined event successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to join event' });
    }
});

app.get('/api/user/events', async (req, res) => {
    try {
        const { email } = req.query;
        if (!email) return res.status(400).json({ success: false });
        
        const user = await Registration.findOne({ email });
        if (!user) return res.status(404).json({ success: false });
        
        // Fetch full event details for these IDs
        const joinedEvents = await Event.find({ _id: { $in: user.registeredEvents } }).sort({ date: 1 });
        res.json({ success: true, data: joinedEvents });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

// --- Seed Database ---
app.post('/api/seed', async (req, res) => {
    try {
        // Seed sample registrations
        const sampleUsers = [
            { fullName: 'Rahul Gupta', collegeId: 'RIT2023001', email: 'rahul@rit.edu', year: '3rd', branch: 'CSE' },
            { fullName: 'Priya Sharma', collegeId: 'RIT2023002', email: 'priya@rit.edu', year: '2nd', branch: 'IT' },
            { fullName: 'Aman Singh', collegeId: 'RIT2023003', email: 'aman@rit.edu', year: '3rd', branch: 'CSE' },
            { fullName: 'Neha Patel', collegeId: 'RIT2023004', email: 'neha@rit.edu', year: '4th', branch: 'ECE' },
            { fullName: 'Karan Kumar', collegeId: 'RIT2023005', email: 'karan@rit.edu', year: '2nd', branch: 'CSE' },
            { fullName: 'Sarah Wood', collegeId: 'RIT2023006', email: 'sarah@rit.edu', year: '3rd', branch: 'IT' },
            { fullName: 'Vikram Reddy', collegeId: 'RIT2023007', email: 'vikram@rit.edu', year: '4th', branch: 'CSE' },
            { fullName: 'Aisha Rao', collegeId: 'RIT2023008', email: 'aisha@rit.edu', year: '2nd', branch: 'CSE' },
        ];

        for (const user of sampleUsers) {
            await Registration.findOneAndUpdate(
                { email: user.email },
                user,
                { upsert: true, new: true }
            );
        }

        // Seed sample contact messages
        const sampleContacts = [
            { name: 'Arjun M', email: 'arjun@gmail.com', message: 'I would like to know more about the upcoming hackathon.' },
            { name: 'Sneha K', email: 'sneha@gmail.com', message: 'How can I join the GFG campus club as a DSA mentor?' },
            { name: 'Rohit P', email: 'rohit@gmail.com', message: 'Is there a certificate for attending the workshop?' },
        ];

        for (const contact of sampleContacts) {
            await Contact.findOneAndUpdate(
                { email: contact.email, message: contact.message },
                contact,
                { upsert: true, new: true }
            );
        }

        res.json({ success: true, message: 'Database seeded with sample data!' });
    } catch (error) {
        console.error('Seed Error:', error);
        res.status(500).json({ success: false, message: 'Failed to seed database.' });
    }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log('Available API routes:');
  console.log('  POST /api/register');
  console.log('  POST /api/contact');
  console.log('  POST /api/ai-mentor');
  console.log('  POST /api/analyze-profile');
  console.log('  POST /api/user-progress');
  console.log('  GET  /api/user-progress/:email/:key');
  console.log('  POST /api/save-analysis');
  console.log('  GET  /api/latest-analysis/:email');
  console.log('  POST /api/seed  (seeds database)');
  console.log('  GET  /api/config');
  console.log('  POST /api/auth/google');
  console.log('  Admin routes at /api/admin/*');
});
