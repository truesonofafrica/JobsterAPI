const { required } = require('joi');
const mongoose = require('mongoose');

const JobsSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Please provide a company name'],
      maxlength: 50,
    },
    position: {
      type: String,
      required: [true, 'Please provide position'],
      maxlength: 50,
    },

    status: {
      type: String,
      enum: ['interview', 'declined', 'pending'],
      default: 'pending',
    },

    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'remote', 'internship'],
      default: 'full-time',
    },

    jobLocation: { type: String, default: 'my-city', required: true },

    createdBy: {
      type: mongoose.Types.ObjectId, // will assign a user id(one who created the instance) to every instance created
      ref: 'User',
      required: [true, 'Please provide a user'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', JobsSchema);
