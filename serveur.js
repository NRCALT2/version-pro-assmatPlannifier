// 1. CHARGEMENT DES MODULES ET VARIABLES D'ENVIRONNEMENT
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); 

// Récupérer l'adresse et le port depuis le fichier .env
const mongoUri = process.env.MONGO_URI;
const port = process.env.PORT || 3000; 

// --- IMPORTS DES MODÈLES ---
const Activite = require('./models/Activite'); 

// Initialisation de l'application Express
const app = express();

// --- MIDDLEWARES ---
app.use(cors()); 
app.use(express.json());


// 2. CONNEXION À LA BASE DE DONNÉES
mongoose.connect(mongoUri)
    .then(() => {
        console.log('✅ Connecté à MongoDB Atlas !');

        // 3. Démarrer le serveur seulement après la connexion réussie
        app.listen(port, () => {
            console.log(`🚀 Serveur démarré sur le port ${port}`);
            console.log(`URL locale : http://localhost:${port}`);
        });
    })
    .catch(err => {
        console.error('❌ Erreur de connexion à MongoDB Atlas :', err);
        process.exit(1); 
    });


// 4. DÉFINITION DES ROUTES

// Route 1: POST pour créer une nouvelle activité
app.post('/api/activites', async (req, res) => {
    try {
        const nouvelleActivite = new Activite(req.body); 
        await nouvelleActivite.save(); 

        res.status(201).json({ 
            message: 'Activité publiée avec succès sur le réseau !',
            data: nouvelleActivite
        });

    } catch (error) {
        console.error("Détail de l'erreur Mongoose/Validation :", error); 
        res.status(400).json({ 
            message: 'Erreur lors de la publication',
            error: error.message 
        });
    }
});


// Route 2: GET pour récupérer toutes les activités publiées
app.get('/api/activites', async (req, res) => {
    try {
        const activites = await Activite.find().sort({ dateCreation: -1 });
        res.status(200).json(activites);

    } catch (error) {
        console.error("Erreur lors de la récupération des activités :", error);
        res.status(500).json({ 
            message: "Erreur serveur lors de la récupération des activités", 
            error: error.message 
        });
    }
});


// Route 3: PATCH pour incrémenter le compteur d'enregistrements
app.patch('/api/activites/:id/enregistrer', async (req, res) => {
    try {
        const activiteId = req.params.id;
        
        const activiteMiseAJour = await Activite.findByIdAndUpdate(
            activiteId, 
            { $inc: { enregistrements: 1 } }, 
            { new: true, runValidators: true } 
        );

        if (!activiteMiseAJour) {
            return res.status(404).json({ message: "Activité non trouvée." });
        }

        res.status(200).json(activiteMiseAJour);

    } catch (error) {
        console.error("Erreur lors de l'enregistrement de l'activité :", error);
        res.status(500).json({ 
            message: "Erreur serveur lors de la mise à jour de l'enregistrement", 
            error: error.message 
        });
    }
});

// Gérer l'erreur 404 pour les routes non définies
app.use((req, res) => {
    res.status(404).json({ message: "Route non trouvée." });
});