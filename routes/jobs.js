const express = require('express');
const router = express.Router();

const {
  getAllJobs,
  createJob,
  getJob,
  updateJob,
  deleteJob,
  showStats,
} = require('../controllers/jobs');

router.route('/').get(getAllJobs).post(createJob);
router.route('/stats').get(showStats);
router.route('/:id').get(getJob).patch(updateJob).delete(deleteJob);

module.exports = router;
