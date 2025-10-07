const errorHandlerMiddleware = (err, req, res, next) => {
  console.log(err);
  let message = err.message || 'Something went wrong! Please try again later';
  let statusCode = err.statusCode || 500;

  if (err.name === 'CastError') {
    message = `No item found for the id: ${err.value}`;
    statusCode = 400;
  }

  if (err.code && err.code === 11000) {
    message = `Duplicate value entered for ${Object.keys(
      err.keyValue
    )} field. Please use a different ${Object.keys(err.keyValue)}`;
    statusCode = 400;
  }

  return res.status(statusCode).json({ message: message });
};

module.exports = errorHandlerMiddleware;
