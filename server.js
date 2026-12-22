require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const promoRoutes = require('./routes/promoRoutes');

const app = express();
connectDB();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', service: 'CraveOptima Food Delivery Promo Simulator' });
});

app.use('/api/promo', require('./middleware/auth'), promoRoutes);

// Serve the built React app
const dist = path.join(__dirname, 'client', 'dist');
app.use(express.static(dist));
app.use((req, res) => res.sendFile(path.join(dist, 'index.html')));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));