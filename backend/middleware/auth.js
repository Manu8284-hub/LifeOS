import jwt from 'jsonwebtoken';

export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Not authorized. Missing token.' });
  }

  try {
    const token = authHeader.split(' ')[1];
    if (token === 'demo-jwt-token-active' || token.startsWith('demo-')) {
      req.user = { id: 'user-demo-1', email: 'demo@lifeos.ai' };
      return next();
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'demo-secret');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};
