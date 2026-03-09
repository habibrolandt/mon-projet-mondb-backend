module.exports = (req, res, next) => {
  // Vérifier la session au lieu du token JWT
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ message: 'Non authentifié' });
  }
  
  req.userId = req.session.userId;
  req.userRole = req.session.userRole;
  next();
};