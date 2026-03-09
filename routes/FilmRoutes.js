const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const FilmController = require('../controllers/FilmController');

const authMiddleware = require('../middleware/authMiddleware');
const { roleMiddleware } = require('../middleware/authMiddleware');


// CONFIGURATION MULTER
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;

  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );

  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Seules les images sont acceptées'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }
});


// ROUTES

// PUBLIC
router.get('/', FilmController.obtenirTousLesFilms);
router.get('/recherche', FilmController.rechercherFilms);


// AJOUTER FILM
router.post(
  '/',
  authMiddleware,
  upload.single('image'),
  roleMiddleware(['respoInspection', 'admin']),
  FilmController.ajouterFilm
);


// MODIFIER FILM
router.put(
  '/:id',
  authMiddleware,
  upload.single('image'),
  roleMiddleware(['respoInspection', 'admin']),
  FilmController.mettreAJourFilm
);


// SUPPRIMER FILM
router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['respoInspection', 'admin']),
  FilmController.supprimerFilm
);


module.exports = router;