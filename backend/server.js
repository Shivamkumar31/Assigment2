const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const URL = require('./models/url');

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// Create short URL
app.post('/api/shorten', async (req, res) => {
    try {
        const { longUrl } = req.body;

        // dynamically import nanoid inside CommonJS
        const { nanoid } = await import('nanoid');
        const shortCode = nanoid(8);

        const newUrl = new URL({ longUrl, shortCode });
        await newUrl.save();

        res.json({ shortUrl: `${process.env.BASE_URL}/${shortCode}` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Redirect to long URL
app.get('/:shortCode', async (req, res) => {
    try {
        const { shortCode } = req.params;
        const url = await URL.findOne({ shortCode });
        if (url) {
            url.clicks++;
            await url.save();
            return res.redirect(url.longUrl);
        }
        return res.status(404).json({ message: 'URL not found' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin route: list all URLs with click count
app.get('/api/admin/urls', async (req, res) => {
    try {
        const urls = await URL.find().sort({ createdAt: -1 }); // newest first
        res.json(urls);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
