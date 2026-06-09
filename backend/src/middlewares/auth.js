const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
  const bearerHeader = req.headers['authorization'];
  if (!bearerHeader) return res.status(403).json({ error: 'No token provided' });

  const token = bearerHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkey123');
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

exports.isAdmin = (req, res, next) => {
  if (req.userRole !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Require Admin Role' });
  }
  next();
};

exports.isAdminOrCashier = (req, res, next) => {
  if (req.userRole !== 'SUPER_ADMIN' && req.userRole !== 'CASHIER') {
    return res.status(403).json({ error: 'Require Admin or Cashier Role' });
  }
  next();
};
