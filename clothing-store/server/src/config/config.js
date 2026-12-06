const crypto = require('crypto');
require('dotenv').config();

let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
    // No hardcoded fallback: a known signing key would let anyone forge tokens.
    // For local development we generate a throwaway secret (tokens are
    // invalidated on every restart). Set JWT_SECRET in server/.env for anything else.
    jwtSecret = crypto.randomBytes(48).toString('hex');
    console.warn('[config] JWT_SECRET is not set - using a temporary random secret. Sessions will reset on restart.');
}

module.exports = {
    PORT: process.env.PORT || 5002,
    JWT_SECRET: jwtSecret
};
