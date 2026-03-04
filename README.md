# 🔐 Auth App — Flask + React

Projet d'authentification avec Flask (backend) et React (frontend).

## Structure

```
auth-project/
├── app.py            # API Flask
├── App.jsx           # Frontend Login/Register (React)
├── requirements.txt  # Dependencies
└── README.md
```

## Lancement

### 0. Prérequis
- Python 3.x
- Node.js & npm
- **MongoDB** (installé et lancé localement sur `localhost:27017`)

### 1. Backend (Flask)

```powershell
# Définir la politique d'exécution (PowerShell uniquement)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process

# Créer un environnement virtuel
python -m venv venv

# Activer l'environnement (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# Installer les dépendances
pip install -r requirements.txt

# Lancer le serveur
python app.py
# → http://localhost:5000 (Le serveur attend MongoDB sur le port 27017)
```

### 2. Frontend (React)

```powershell
# Définir la politique d'exécution (si ce n'est pas déjà fait)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process

# Installer les dépendances
npm install

# Lancer le serveur de dev
npm run dev
# → http://localhost:5173
```

## Fonctionnalités

| Action | Endpoint | Méthode |
|--------|----------|---------|
| Inscription | `/api/register` | POST |
| Connexion | `/api/login` | POST |
| Invité | `/api/guest` | POST |
| Profil | `/api/me` | GET |

## Routes Frontend

- **Se connecter** → email + mot de passe → JWT token
- **S'inscrire** → username + email + mot de passe → compte créé + JWT
- **Invité** → accès immédiat sans compte (token temporaire 2h)

## Sécurité

- Mots de passe hachés (SHA-256)
- Authentification via JWT (7 jours / 2h invité)
- CORS configuré pour le dev local

> ⚠️ Pour la production : utiliser `bcrypt` pour les mots de passe et stocker la clé secrète JWT dans une variable d'environnement.
