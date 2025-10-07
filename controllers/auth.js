const User = require('../models/User');
const CustomAPIError = require('../errors/custom-api');

const signUp = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    throw new CustomAPIError('Please provide name, email and password', 400);
  }

  const user = await User.create({ ...req.body });
  const token = user.createToken();

  res.status(201).json({ user, token });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new CustomAPIError('Please provide email and password', 400);
  }

  const user = await User.findOne({ email });

  if (!user) throw new CustomAPIError('Invalid credentials', 401);

  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    throw new CustomAPIError('Invalid credentials', 401);
  }

  const token = user.createToken();

  res.status(200).json({ user, token });
};

const updateUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user.userId, req.body, {
    new: true,
    runValidators: true,
  });

  const token = user.createToken();
  res.status(200).json({ status: 'success', user, token });
};

module.exports = {
  signUp,
  login,
  updateUser,
};
