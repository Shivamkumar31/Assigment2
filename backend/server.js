const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const shortid = require('shortid');
const URL = require('./models/url');

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// Create short URL
app.post('/api/shorten', async (req, res) => {
    const { longUrl } = req.body;
    const shortCode = shortid.generate();

    const newUrl = new URL({ longUrl, shortCode });
    await newUrl.save();

    res.json({ shortUrl: `${process.env.BASE_URL}/${shortCode}` });
});

// Redirect to long URL
app.get('/:shortCode', async (req, res) => {
    const { shortCode } = req.params;
    const url = await URL.findOne({ shortCode });
    if (url) {
        url.clicks++;
        await url.save();
        return res.redirect(url.longUrl);
    }
    return res.status(404).json({ message: 'URL not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
