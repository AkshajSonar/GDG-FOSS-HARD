'use strict';

const crypto = require('crypto');

const users = {};
const sessions = {};

function generateToken(username) {
  return crypto.randomBytes(16).toString('hex') + '.' + username;
}

module.exports = { users, sessions, generateToken };
