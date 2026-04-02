'use strict';

const crypto = require('crypto');

const users = {};
const sessions = {};

function hashPassword(password) {
  return crypto.createHash('sha256').update(password + 'gdg_salt').digest('hex');
}

function generateToken(username) {
  return crypto.randomBytes(16).toString('hex') + '.' + username;
}

function validateInput(username, password) {
  if (!username || username.trim().length < 3) {
    throw new Error('Username must be at least 3 characters long');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters long');
  }
}

module.exports = { users, sessions, hashPassword, generateToken, validateInput };
