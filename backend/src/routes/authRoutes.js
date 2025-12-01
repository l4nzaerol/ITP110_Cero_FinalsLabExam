const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { generateToken, attachAuthCookie, clearAuthCookie } = require('../services/tokenService');
const { verifyGoogleToken } = require('../services/googleVerifier');

const router = express.Router();

const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
};

router.post(
  '/register',
  [
    body('name').notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
  ],
  async (req, res) => {
    const validationResp = handleValidation(req, res);
    if (validationResp) return validationResp;

    const { name, email, password } = req.body;

    try {
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: 'Email already registered' });
      }

      const user = await User.create({ name, email, password, provider: 'local' });
      const token = generateToken(user);
      attachAuthCookie(res, token);
      res.status(201).json({ user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
      res.status(500).json({ message: 'Registration failed', error: err.message });
    }
  }
);

router.post(
  '/login',
  [body('email').isEmail(), body('password').isLength({ min: 6 })],
  async (req, res) => {
    const validationResp = handleValidation(req, res);
    if (validationResp) return validationResp;

    const { email, password } = req.body;

    try {
      const user = await User.findOne({ email });
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = generateToken(user);
      attachAuthCookie(res, token);
      res.json({ user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
      res.status(500).json({ message: 'Login failed', error: err.message });
    }
  }
);

router.post('/google', async (req, res) => {
  const { idToken } = req.body;
  
  if (!idToken) {
    return res.status(400).json({ 
      message: 'idToken is required',
      error: 'No authentication token provided'
    });
  }

  if (typeof idToken !== 'string') {
    return res.status(400).json({ 
      message: 'Invalid idToken format',
      error: 'Token must be a string'
    });
  }

  try {
    // Verify the Google token
    const profile = await verifyGoogleToken(idToken);
    
    if (!profile.email) {
      return res.status(400).json({ 
        message: 'Email not found in Google account',
        error: 'Unable to retrieve email from Google account'
      });
    }

    // Find or create user
    let user = await User.findOne({ email: profile.email });
    
    if (!user) {
      try {
        user = await User.create({
          name: profile.name,
          email: profile.email,
          provider: 'google',
          googleId: profile.googleId,
        });
      } catch (createError) {
        // Handle duplicate email error
        if (createError.code === 11000) {
          user = await User.findOne({ email: profile.email });
        } else {
          throw createError;
        }
      }
    } else {
      // Update existing user with Google ID if not set
      if (!user.googleId && profile.googleId) {
        user.googleId = profile.googleId;
        await user.save();
      }
    }

    // Generate token and set cookie
    const token = generateToken(user);
    attachAuthCookie(res, token);
    
    res.json({ 
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email 
      } 
    });
  } catch (err) {
    console.error('Google auth error:', err);
    
    // Provide more specific error messages
    const statusCode = err.message.includes('not configured') ? 500 : 
                       err.message.includes('Invalid') ? 400 : 500;
    
    res.status(statusCode).json({ 
      message: err.message || 'Google authentication failed',
      error: err.message || 'An unexpected error occurred during Google authentication'
    });
  }
});

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user.id).select('name email provider');
  res.json({ user });
});

router.post('/logout', auth, (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out' });
});

module.exports = router;

