const Film = require('../models/Film');
const path = require('path');
const fs = require('fs');

// ✅ S'assurer que le dossier uploads existe
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// GET /api/films — public, aucune auth requise
exports.obtenirTousLesFilms = async (req, res) => {
  try {
    const films = await Film.find().sort({ dateCreation: -1 });
    res.json(films);
  } catch (error) {
    console.error('Erreur obtenirTousLesFilms:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des films'
    });
  }
};

// POST /api/films — protégé respoInspection
exports.ajouterFilm = async (req, res) => {
  try {
    console.log('=== AJOUT FILM ===');
    console.log('body:', req.body);
    console.log('file:', req.file);
    console.log('userId:', req.userId);
    console.log('userRole:', req.userRole);
    const { titre, description, realisateur, producteur } = req.body;

    if (!titre || !description || !realisateur || !producteur) {
      return res.status(400).json({
        success: false,
        message: 'Tous les champs sont requis (titre, description, realisateur, producteur)'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Une image est requise'
      });
    }

    // ✅ Chemin de l'image relatif (ex: uploads/image.jpg)
    const imagePath = `uploads/${req.file.filename}`;

    const film = new Film({
      titre,
      description,
      realisateur,
      producteur,
      image: imagePath,
      // ✅ creePar depuis le token JWT si disponible
      creePar: req.userId || req.user?.id || undefined,
      dateCreation: new Date()
    });

    await film.save();

    console.log('✅ Film ajouté:', film.titre);

    res.status(201).json({
      success: true,
      message: 'Film ajouté avec succès',
      film
    });

  } catch (error) {
    console.error('❌ Erreur ajouterFilm:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'ajout du film: ' + error.message
    });
  }
};

// PUT /api/films/:id — protégé respoInspection
exports.mettreAJourFilm = async (req, res) => {
  try {
    const { id } = req.params;
    const { titre, description, realisateur, producteur } = req.body;

    const updateData = { titre, description, realisateur, producteur };

    // Si une nouvelle image est uploadée
    if (req.file) {
      updateData.image = `uploads/${req.file.filename}`;
    }

    const film = await Film.findByIdAndUpdate(id, updateData, { new: true });

    if (!film) {
      return res.status(404).json({
        success: false,
        message: 'Film non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Film mis à jour',
      film
    });

  } catch (error) {
    console.error('Erreur mettreAJourFilm:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour'
    });
  }
};

// DELETE /api/films/:id — protégé respoInspection
exports.supprimerFilm = async (req, res) => {
  try {
    const { id } = req.params;

    const film = await Film.findByIdAndDelete(id);

    if (!film) {
      return res.status(404).json({
        success: false,
        message: 'Film non trouvé'
      });
    }

    // Supprimer l'image du disque si elle existe
    if (film.image) {
      const imagePath = path.join(__dirname, '..', film.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res.json({
      success: true,
      message: 'Film supprimé'
    });

  } catch (error) {
    console.error('Erreur supprimerFilm:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression'
    });
  }
};

// GET /api/films/recherche?q=titre — public
exports.rechercherFilms = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Paramètre de recherche requis'
      });
    }

    const films = await Film.find({
      $or: [
        { titre: { $regex: q, $options: 'i' } },
        { realisateur: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ]
    });

    res.json(films);

  } catch (error) {
    console.error('Erreur rechercherFilms:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la recherche'
    });
  }
};