// Global error handler: maps known errors to clean JSON responses, hides stack traces.
const errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join('. ') });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `"${err.value}" is not a valid id` });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON in the request body' });
  }
  console.error('Unhandled error:', err.stack || err.message);
  res.status(500).json({ success: false, message: 'Internal server error. Please try again later.' });
};

module.exports = errorHandler;
