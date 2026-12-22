const jwt = require('jsonwebtoken');
const User = require('../models/user');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'crave_promo_secret_key_change_me', { expiresIn: '30d' });

exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields are required.' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User already exists.' });
    const user = await User.create({ name, email, password });
    res.status(201).json({ _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (user && (await user.matchPassword(password))) {
      return res.json({ _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) });
    }
    res.status(401).json({ message: 'Invalid email or password.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
