const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const env = require('./config/env');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

// Security headers
app.use(helmet());

// CORS - only allow requests from our own frontend
app.use(cors({ origin: env.clientUrl, credentials: true }));

// For reading the JSON body
app.use(express.json());

// Logs every request to the console
if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

// All API routes under the /api prefix
app.use('/api', routes);

// Root route (just for checking)
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Matrimony backend API is running' });
});

// These two should ALWAYS come last
app.use(notFound);
app.use(errorHandler);

module.exports = app;