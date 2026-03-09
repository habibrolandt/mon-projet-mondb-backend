const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const connectDB = require('./config/database');
const sessionConfig = require('./utils/sessionConfig');
const errorHandler = require('./middleware/errorHandler');
const UtilisateursRoutes = require('./routes/UtilisateursRoutes');
const messageRoutes = require('./routes/MessageFooterRoutes');
const InspRoutes = require('./routes/respo_InspectionRoutes');
const ProdRoutes = require('./routes/respo_ProductionRoutes');
const AdminRoutes = require('./routes/AdministrateurRoutes');
const FilmRoutes = require('./routes/FilmRoutes');
const planningRoutes = require('./routes/planningRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();

connectDB();

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5000', 'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:4000'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session(sessionConfig));

// ✅ Servir les images uploadées
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/users', UtilisateursRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/respos', InspRoutes);
app.use('/api/Prod', ProdRoutes);
app.use('/api/admin', AdminRoutes);
app.use('/api/films', FilmRoutes);
app.use('/api/plannings', planningRoutes);
app.use('/api/stats', statsRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Serveur en cours d'exécution sur le port ${PORT}`));