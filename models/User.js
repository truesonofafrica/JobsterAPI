const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide name'],
    trim: true,
    maxlength: 25,
    minlength: 3,
  },

  lastName: {
    type: String,
    trim: true,
    maxlength: 25,
    minlength: 3,
    default: 'lastname',
  },

  location: {
    type: String,
    trim: true,
    maxlength: 25,
    default: 'location',
  },

  email: {
    type: String,
    required: [true, 'Please provide email'],
    match: [
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      'Please provide valid email',
    ],
    unique: true,
  },

  password: {
    type: String,
    required: [true, 'Please provide password'],
  },
});

UserSchema.pre('save', async function () {
  // console.log(this.modifiedPaths());
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.createToken = function () {
  return jwt.sign(
    { userId: this._id, name: this.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRESIN }
  );
};

UserSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};
module.exports = mongoose.model('User', UserSchema);
