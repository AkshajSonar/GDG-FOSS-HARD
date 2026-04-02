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

module.exports = { users, sessions, hashPassword, generateToken };
