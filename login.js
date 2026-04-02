'use strict';

const { users, sessions, hashPassword, generateToken, validateInput } = require('./auth');

function register(username, password) {
  validateInput(username, password);
  if (users[username]) {
    throw new Error('User already exists');
  }
  users[username] = hashPassword(password);
  return { success: true, message: 'Registration successful' };
}

module.exports = { register };
