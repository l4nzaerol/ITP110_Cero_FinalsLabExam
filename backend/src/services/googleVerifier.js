const { OAuth2Client } = require('google-auth-library');

const verifyGoogleToken = async (idToken) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new Error('GOOGLE_CLIENT_ID is not configured in environment variables');
  }

  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Invalid idToken provided');
  }

  const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

  try {
    // Verify the token with the client ID as audience
    // Note: The frontend VITE_GOOGLE_CLIENT_ID must match this GOOGLE_CLIENT_ID
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    
    if (!payload) {
      throw new Error('Invalid token payload');
    }

    if (!payload.email) {
      throw new Error('Email not provided in Google account');
    }

    if (!payload.sub) {
      throw new Error('Google ID not found in token');
    }

    return {
      email: payload.email,
      name: payload.name || payload.email.split('@')[0],
      googleId: payload.sub,
    };
  } catch (error) {
    // Provide more specific error messages
    if (error.message.includes('Token used too early')) {
      throw new Error('Token is not yet valid. Please try again.');
    }
    if (error.message.includes('Token used too late')) {
      throw new Error('Token has expired. Please sign in again.');
    }
    if (error.message.includes('Invalid token signature')) {
      throw new Error('Invalid token. Please sign in again.');
    }
    if (error.message.includes('Wrong number of segments')) {
      throw new Error('Invalid token format. Please try again.');
    }
    if (error.message.includes('Wrong recipient') || error.message.includes('audience')) {
      console.error('Client ID mismatch detected. Frontend Client ID must match Backend Client ID.');
      throw new Error('Client ID mismatch: The Google Client ID in your frontend (VITE_GOOGLE_CLIENT_ID) must match the one in your backend (GOOGLE_CLIENT_ID). Please check your environment variables.');
    }
    
    // Log the original error for debugging
    console.error('Google token verification error:', error.message);
    console.error('Backend GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? 'Set (length: ' + process.env.GOOGLE_CLIENT_ID.length + ')' : 'NOT SET');
    throw new Error(`Google authentication failed: ${error.message}`);
  }
};

module.exports = { verifyGoogleToken };

