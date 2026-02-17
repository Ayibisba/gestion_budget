\# Backend - API REST



\## Installation

```bash

npm install

cp .env.example .env

```



\## Configuration



Éditez `.env` avec vos credentials :

\- Base de données PostgreSQL

\- JWT Secret

\- Port du serveur



\## Démarrage

```bash

\# Développement

npm run dev



\# Production

npm start

```



\## API Endpoints



\### Auth

\- `POST /api/auth/register` - Inscription

\- `POST /api/auth/login` - Connexion



\### Dashboard

\- `GET /api/dashboard/:userId` - Données du dashboard



\### Transactions

\- `GET /api/transactions/:userId` - Liste transactions

\- `POST /api/transactions` - Ajouter transaction

