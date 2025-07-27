const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  // Check if authorization header exists and starts with 'Bearer '
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token, authorization denied.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Add user info to req object
    req.user = {
      id: decoded.id,
      role: decoded.role
    };

    next(); // proceed to next middleware or route
  } catch (err) {
    return res.status(401).json({ message: 'Token is not valid.' });
  }
}

module.exports = authMiddleware;
