require('dotenv').config();
const express = require('express');
const app = express();
const connectDB = require('./db/connect');
const authMiddleware = require('./middleware/authMiddleware');

//security packages
const helmet = require('helmet');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');

/*const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');

const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);
module.exports = DOMPurify;
*/
// error handler
const errorHandlerMiddleware = require('./middleware/error-handler');

//routers
const authRoute = require('./routes/auth');
const jobsRoute = require('./routes/jobs');

app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));
app.use(express.json());
app.use(helmet());
app.use(cors());
// routes
app.use('/api/v1/auth', authRoute);
app.use('/api/v1/jobster', authMiddleware, jobsRoute);

app.use(errorHandlerMiddleware);

app.all('*splat', (req, res) => {
  res.status(404).json({ status: 'fail', message: 'Route not found' });
});

const port = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB(
      process.env.MONGODB_URL.replace(
        '<<Password>>',
        process.env.MONGO_PASSWORD
      )
    );
    console.log('Database connected');

    app.listen(port, () =>
      console.log(`Server is listening on port ${port}...`)
    );
  } catch (error) {
    console.log(error);
  }
};

startServer();
