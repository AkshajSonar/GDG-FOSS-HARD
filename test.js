'use strict';

// Reset module cache before each logical group so state is fresh
function freshRequire(mod) {
  delete require.cache[require.resolve(mod)];
  return require(mod);
}

const crypto = require('crypto');

let passed = 0;
let failed = 0;

function test(name, fn) {
  // Reload modules so each test starts with empty users/sessions
  try {
    delete require.cache[require.resolve('./auth')];
    delete require.cache[require.resolve('./login')];
    fn();
    console.log('PASS: ' + name);
    passed++;
  } catch (e) {
    console.log('FAIL: ' + name + ' -- ' + e.message);
    failed++;
  }
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg || 'Assertion failed');
}

// ── 1. hashPassword uses salt ────────────────────────────────────────────────
test('hashPassword produces the correct salted SHA-256 hash', function () {
  const { hashPassword } = require('./auth');
  const expected = crypto
    .createHash('sha256')
    .update('hunter2' + 'gdg_salt')
    .digest('hex');
  assert(hashPassword('hunter2') === expected,
    'hashPassword must SHA-256 hash the password concatenated with "gdg_salt"');
});

// ── 2. validateInput rejects bad input ───────────────────────────────────────
test('validateInput throws on username shorter than 3 chars', function () {
  const { validateInput } = require('./auth');
  let threw = false;
  try { validateInput('ab', 'password123'); } catch (_) { threw = true; }
  assert(threw, 'Expected error for short username');
});

test('validateInput throws on password shorter than 6 chars', function () {
  const { validateInput } = require('./auth');
  let threw = false;
  try { validateInput('alice', '123'); } catch (_) { threw = true; }
  assert(threw, 'Expected error for short password');
});

test('validateInput accepts valid username and password', function () {
  const { validateInput } = require('./auth');
  // Should not throw
  validateInput('alice', 'password123');
});

// ── 3. register ──────────────────────────────────────────────────────────────
test('register stores a new user with a hashed password', function () {
  const { register } = require('./login');
  const { users } = require('./auth');
  const result = register('alice', 'password123');
  assert(result.success, 'Expected success: true');
  assert(users['alice'], 'Expected user to be stored in users object');
  assert(users['alice'] !== 'password123', 'Password must not be stored as plaintext');
});

test('register throws when username already exists', function () {
  const { register } = require('./login');
  register('alice', 'password123');
  let threw = false;
  try { register('alice', 'password456'); } catch (_) { threw = true; }
  assert(threw, 'Expected error for duplicate username');
});

test('register validates input before storing', function () {
  const { register } = require('./login');
  let threw = false;
  try { register('ab', 'password123'); } catch (_) { threw = true; }
  assert(threw, 'Expected error for short username in register');
});

// ── 4. login ─────────────────────────────────────────────────────────────────
test('login returns a token for valid credentials', function () {
  const { register, login } = require('./login');
  const { sessions } = require('./auth');
  register('alice', 'password123');
  const result = login('alice', 'password123');
  assert(result.success, 'Expected success: true');
  assert(result.token, 'Expected a token to be returned');
  assert(sessions['alice'], 'Expected session to be created');
});

test('login throws for wrong password', function () {
  const { register, login } = require('./login');
  register('alice', 'password123');
  let threw = false;
  try { login('alice', 'wrongpassword'); } catch (_) { threw = true; }
  assert(threw, 'Expected error for wrong password');
});

test('login throws for non-existent user', function () {
  const { login } = require('./login');
  let threw = false;
  try { login('ghost', 'password123'); } catch (_) { threw = true; }
  assert(threw, 'Expected error for non-existent user');
});

test('login validates input', function () {
  const { login } = require('./login');
  let threw = false;
  try { login('ab', 'password123'); } catch (_) { threw = true; }
  assert(threw, 'Expected error for short username in login');
});

// ── 5. logout ────────────────────────────────────────────────────────────────
test('logout removes the session for a logged-in user', function () {
  const { register, login, logout } = require('./login');
  const { sessions } = require('./auth');
  register('alice', 'password123');
  login('alice', 'password123');
  const result = logout('alice');
  assert(result.success, 'Expected success: true');
  assert(!sessions['alice'], 'Expected session to be removed');
});

test('logout throws if user is not logged in', function () {
  const { register, logout } = require('./login');
  register('alice', 'password123');
  let threw = false;
  try { logout('alice'); } catch (_) { threw = true; }
  assert(threw, 'Expected error when logging out a user who is not logged in');
});

// ── Summary ──────────────────────────────────────────────────────────────────
console.log('\n' + (passed + failed) + ' tests: ' + passed + ' passed, ' + failed + ' failed');
if (failed > 0) process.exit(1);
