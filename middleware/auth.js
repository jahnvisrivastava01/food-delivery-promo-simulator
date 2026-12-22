const fs = require('fs');
const path = require('path');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

// Reads the project ID from the same config you paste for the frontend
const config = fs.readFileSync(path.join(__dirname, '../client/src/firebaseConfig.js'), 'utf-8');
const projectId = config.match(/projectId["']?\s*:\s*["']([^"']+)["']/)?.[1];
initializeApp({ projectId });

module.exports = async (req, res, next) => {
  try {
    req.user = await getAuth().verifyIdToken((req.headers.authorization || '').replace('Bearer ', ''));
    next();
  } catch {
    res.status(401).json({ message: 'Please log in.' });
  }
};
