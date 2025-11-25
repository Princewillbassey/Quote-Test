// server.js
// Load environment variables from .env file before anything else
require('dotenv').config();

// Import required packages
const express = require('express');     // Web framework for handling routes and requests
const bodyParser = require('body-parser');   // Middleware to parse form data
const mongoose = require('mongoose');    // ODM for MongoDB to interact with database


// Load PORT from environment variables, default to 4000 if not set
const PORT = process.env.PORT;
// Initialize the Express app
const app = express();

// Middleware
app.use(express.json());   // Parse JSON data sent in request body

// Parse URL-encoded data from forms (like POST requests)
app.use(bodyParser.urlencoded({ extended: true }));   

// Set EJS as the templating engine for rendering HTML pages
app.set('view engine', 'ejs');

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)   // mongoose.connect connects to the MongoDB database using the URI from dotenv

// Returns a Promise: log success or catch errors
.then(() => console.log("Connected to MongoDB Atlas Successfully"))
.catch(err => console.error("MongoDB Connection Error:", err));

// Quote Schema & Model-------// Define the structure of a "Quote" document in MongoDB
const quoteSchema = new mongoose.Schema({
  text: String,
  author: String,
  createdAt: { type: Date, default: Date.now }   // Timestamp when quote was created });
});

const Quote = mongoose.model('Quote', quoteSchema);

// ROUTES---------------------------------------------------------------------------------
// GET '/' - Homepage // Fetch all quotes from the database and render the 'index' template

app.get('/', async (req, res) => {
  try {
   // Find all quotes, sorted with newest first
    const quotes = await Quote.find().sort({ createdAt: -1 });

    // Render 'index.ejs', passing the quotes array
    res.render('index', { quotes });
    
    // If an error occurs, send a message to the client
  } catch (err) {
    res.send('Error loading quotes');
  }
});

// Add quote page
app.get('/add', (req, res) => {
  res.render('add');
});

// Save quote
app.post('/add', async (req, res) => {
  try {
    const { text, author } = req.body;

    if (text.length > 150) {
      return res.send('Quote must be 150 characters or less');
    }

    await Quote.create({ text, author });
    res.redirect('/');
  } catch (err) {
    res.send('Error saving quote');
  }
});

// Clear all quotes
app.post('/clear', async (req, res) => {
  try {
    await Quote.deleteMany({});
    res.redirect('/');
  } catch (err) {
    res.send('Error clearing quotes');
  }
});




// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
