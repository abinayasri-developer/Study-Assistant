const jwt = require('jsonwebtoken');

const guestUser = {
  id: 1,
  username: 'Learner',
  email: 'guest@study.app',
};

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');

  if (!token) {
    req.user = guestUser;
    return next();
  }

  jwt.verify(token, process.env.JWT_SECRET || 'local_dev_secret', (err, payload) => {
    if (err) {
      req.user = guestUser;
      return next();
    }
    req.user = payload;
    next();
  });
}

module.exports = authMiddleware;
