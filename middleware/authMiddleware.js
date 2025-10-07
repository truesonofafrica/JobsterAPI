const User = require('../models/User');
const jwt = require('jsonwebtoken');
const CustomAPIError = require('../errors/custom-api');
//get token from req.headers
//verify token

const auth = async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer '))
    token = authHeader.split(' ')[1];

  if (!token)
    throw new CustomAPIError(
      'You are not logged in. Please login to get access',
      401
    );

  try {
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { userId: decode.userId, name: decode.name };
    next();
  } catch (error) {
    throw new CustomAPIError(
      'You are not logged in. Please login to get access',
      401
    );
  }
};

module.exports = auth;
