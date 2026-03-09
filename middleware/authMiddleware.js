// middleware/authMiddleware.js

const authMiddleware = (req, res, next) => {
  if (req.session && req.session.userId) {
    req.userId = req.session.userId;
    req.userRole = req.session.userRole; // ✅ Ajout essentiel
    next();
  } else {
    res.status(401).json({ message: 'Non autorisé' });
  }
};

// ✅ roleMiddleware manquait complètement
const roleMiddleware = (roles) => (req, res, next) => {
  if (!req.userRole || !roles.includes(req.userRole)) {
    return res.status(403).json({ message: 'Accès refusé - rôle insuffisant' });
  }
  next();
};

module.exports = authMiddleware;
module.exports.roleMiddleware = roleMiddleware;