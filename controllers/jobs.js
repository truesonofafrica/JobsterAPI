const Job = require('../models/Job');
const CustomAPIError = require('../errors/custom-api');
const mongoose = require('mongoose');

const getAllJobs = async (req, res) => {
  console.log(req.user.userId);
  const { search, status, jobType, sort } = req.query;

  let queryObj = { createdBy: req.user.userId };

  if (search) queryObj.position = { $regex: search, $options: 'i' };

  if (status && status !== 'all') queryObj.status = status;

  if (jobType && jobType !== 'all') queryObj.jobType = jobType;

  let results = Job.find(queryObj);

  if (sort === 'latest') results = results.sort('-createdAt');

  if (sort === 'oldest') results = results.sort('createdAt');

  if (sort === 'a-z') results = results.sort('position');

  if (sort === 'z-a') results = results.sort('-position');

  const page = +req.query.page || 1;
  const limit = +req.query.limit || 10;
  const skip = (page - 1) * limit;
  results = results.skip(skip).limit(limit);

  const jobs = await results;

  const numOfJobs = await Job.countDocuments(queryObj);
  const numOfPages = Math.ceil(numOfJobs / limit);

  res.status(200).json({
    status: 'success',
    numOfData: jobs.length,
    data: jobs,
    numOfPages,
  });
};

const createJob = async (req, res) => {
  req.body.createdBy = req.user.userId;
  const job = await Job.create(req.body);
  res.status(201).json({ status: 'success', data: job });
};

const getJob = async (req, res) => {
  const {
    user: { userId },
    params: { id: jobId },
  } = req;

  const job = await Job.findOne({ _id: jobId, createdBy: userId });

  if (!job)
    throw new CustomAPIError(
      `No product found  for this id: ${req.params.id}`,
      404
    );

  res.status(200).json({ status: 'success', data: job });
};

const updateJob = async (req, res) => {
  const {
    body: { company, position },
    user: { userId },
    params: { id: jobId },
  } = req;

  if (!company || !position)
    throw new CustomAPIError('Company or Position fields cannot be empty', 400);

  const job = await Job.findOneAndUpdate(
    { _id: jobId, createdBy: userId },
    req.body,
    { new: true, runValidators: true }
  );

  if (!job)
    throw new CustomAPIError(
      `No product found  for this id: ${req.params.id}`,
      404
    );

  res.status(200).json({ status: 'success', data: job });
};

const deleteJob = async (req, res) => {
  const {
    user: { userId },
    params: { id: jobId },
  } = req;

  await Job.findOneAndDelete({ _id: jobId, createdBy: userId });

  res
    .status(200)
    .json({ status: 'success', message: 'Job succefully deleted' });
};

const showStats = async (req, res) => {
  let stats = await Job.aggregate([
    { $match: { createdBy: new mongoose.Types.ObjectId(req.user.userId) } },
    {
      $group: { _id: '$status', count: { $sum: 1 } },
    },
  ]);

  stats = stats.reduce((acc, curr) => {
    const { _id: title, count } = curr;
    acc[title] = count;
    return acc;
  }, {});

  const defaultStats = {
    pending: stats.pending || 0,
    interview: stats.interview || 0,
    declined: stats.declined || 0,
  };

  let monthlyApplications = await Job.aggregate([
    { $match: { createdBy: new mongoose.Types.ObjectId(req.user.userId) } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 6 },
  ]);

  monthlyApplications = monthlyApplications
    .map((item) => {
      const {
        _id: { year, month },
        count,
      } = item;

      const itemdate = new Date(year, month - 1);
      const date = new Intl.DateTimeFormat('en-US', {
        month: 'long',
        year: 'numeric',
      }).format(itemdate);

      return { date, count };
    })
    .reverse();
  console.log(monthlyApplications);
  res
    .status(200)
    .json({ status: 'success', defaultStats, monthlyApplications });
};

module.exports = {
  getAllJobs,
  createJob,
  getJob,
  updateJob,
  deleteJob,
  showStats,
};
