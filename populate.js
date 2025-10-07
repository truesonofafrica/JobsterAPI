require('dotenv').config();
const Jobs = require('./models/Job');
const connectDB = require('./db/connect');

const jobsData = require('./mock-data.json');

const start = async () => {
  try {
    await connectDB(
      process.env.MONGODB_URL.replace(
        '<<Password>>',
        process.env.MONGO_PASSWORD
      )
    );

    await Jobs.deleteMany();
    await Jobs.create(jobsData);
    console.log('Data persisted');
    process.exit(0);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};
start();
