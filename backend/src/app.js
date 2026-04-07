const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const morgan = require('morgan');

const { env } = require('./config/env');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

app.use('/storage', express.static(env.storageRoot));
app.use('/api/v1', routes);

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'API is healthy' });
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
