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

function login(username, password) {
  validateInput(username, password);
  if (!users[username]) {
    throw new Error('User not found');
  }
  if (users[username] !== hashPassword(password)) {
    throw new Error('Invalid password');
  }
  const token = generateToken(username);
  sessions[username] = token;
  return { success: true, token };
}

function logout(username) {
  if (!sessions[username]) {
    throw new Error('User is not logged in');
  }
  delete sessions[username];
  return { success: true, message: 'Logout successful' };
}

module.exports = { register, login, logout };
