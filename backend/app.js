const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');

const { mongoSanitize } = require('./utils/sanitize');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { apiLimiter } = require('./middleware/rateLimiters');

const app = express();

app.disable('x-powered-by');
if (Number(process.env.TRUST_PROXY) > 0) app.set('trust proxy', Number(process.env.TRUST_PROXY));

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)),
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    exposedHeaders: ['Content-Disposition'],
  })
);
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());
app.use(mongoSanitize);
app.use('/api', apiLimiter);

app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'NextGen API is running', data: { status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' } })
);

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/enquiries', require('./routes/enquiryRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Serve React frontend in production
if (process.env.NODE_ENV === 'production') {
  const frontendPath = path.join(
    __dirname,
    '../frontend/dist'
  );

  app.use(express.static(frontendPath));

  app.get('*', (req, res, next) => {
    if (
      req.path === '/api' ||
      req.path.startsWith('/api/')
    ) {
      return next();
    }

    res.sendFile(
      path.join(frontendPath, 'index.html')
    );
  });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
