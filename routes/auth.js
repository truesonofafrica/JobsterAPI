const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { signUp, login, updateUser } = require('../controllers/auth');

const { rateLimit } = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { message: 'Too many request. Please try again later!' },
});

router.post('/signup', limiter, signUp);
router.post('/login', limiter, login);
router.patch('/updateUser', authMiddleware, updateUser);

module.exports = router;
