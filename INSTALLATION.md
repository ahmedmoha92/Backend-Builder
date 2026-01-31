# Instructions d'installation - WE-API

Ce document décrit comment installer et lancer localement la plateforme WE-API, une application web de génération et gestion d'APIs alimentée par l'intelligence artificielle Google Gemini.

## Pré-requis
- Node.js (version 18+ recommandée)
- npm (inclus avec Node.js) ou yarn
- Clé API Google Gemini valide (nécessaire pour la génération de code IA)
- (Optionnel) Python 3.11+ pour les scripts auxiliaires (génération de rapports)

## Installer les dépendances
Ouvrez un terminal à la racine du projet (le dossier contenant `package.json`).

```bash
# installer les dépendances via npm
env: npm install

# ou via yarn
# yarn install
```

> Remarque: si vous utilisez PowerShell sur Windows, exécutez les mêmes commandes dans PowerShell.

## Lancer l'application en développement
Le projet utilise Vite comme serveur de développement. Après l'installation:

```bash
# démarrer le serveur de développement
npm run dev
```

Ouvrez ensuite le navigateur à l'URL fournie par Vite (généralement `http://localhost:5173`).

## Construire pour la production
Pour créer une version optimisée à déployer:

```bash
npm run build
# (optionnel) prévisualiser le build
npm run preview
```

## Scripts utiles (extraits de `package.json`)
- `npm run dev` — démarre le serveur de développement Vite
- `npm run build` — génère le bundle de production
- `npm run preview` — sert le build pour prévisualisation

## Configuration de l'API Google Gemini (OBLIGATOIRE)

**Étape cruciale**: L'application nécessite une clé API Google Gemini pour fonctionner.

### 1. Obtenir une clé API Google Gemini
1. Rendez-vous sur [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Connectez-vous avec un compte Google
3. Créez une nouvelle clé API
4. Copiez la clé générée

### 2. Configurer l'application
Vous avez deux options pour configurer la clé API :

**Option A: Via l'interface (recommandée)**
1. Lancez l'application (`npm run dev`)
2. Accédez aux paramètres (icône ⚙️)
3. Collez votre clé API Gemini dans le champ approprié
4. Sauvegardez les paramètres

**Option B: Via fichier .env.local**
Créez un fichier `.env.local` à la racine du projet :

```
VITE_GEMINI_API_KEY=votre_clé_api_gemini_ici
```

## Configuration environnementale additionnelle
D'autres variables d'environnement peuvent être configurées :

```
VITE_APP_TITLE=WE-API
VITE_APP_VERSION=1.0.0
```

## Test de l'installation

Après avoir configuré l'API Gemini, vérifiez que tout fonctionne :

1. **L'application se lance** : Vous devriez voir l'interface WE-API
2. **Création d'une fonction** : Cliquez sur "Provision New" et créez une fonction simple
3. **Génération IA** : L'application devrait générer du code automatiquement
4. **Test de fonction** : Utilisez le bouton "Run Test" pour exécuter la fonction

### Exemple de test rapide
- Créez une fonction "addition" avec deux paramètres numériques
- Vérifiez que le code JavaScript/Python est généré correctement
- Testez l'exécution avec des valeurs d'exemple

## Fonctionnalités principales à tester
- ✅ Génération de code via IA Gemini
- ✅ Exécution de fonctions JavaScript/Python
- ✅ Gestion des APIs (CRUD)
- ✅ Téléchargement de projets
- ✅ Gestion de la sécurité et tokens
- ✅ Interface responsive et animations


## Déploiement en production

### Application déployée
L'application est actuellement déployée et accessible en ligne à l'adresse :
**https://backend-builder.netlify.app/**

### Options de déploiement utilisées
- **Netlify**: Déploiement automatisé avec intégration continue
- **Build statique**: `npm run build` pour hébergement traditionnel

### Variables d'environnement en production
Configurez les variables dans votre plateforme de déploiement :
```
VITE_GEMINI_API_KEY=votre_clé_api_production
```

## Instructions d'utilisation en ligne

### Accès à l'application
1. Rendez-vous sur : https://backend-builder.netlify.app/
2. L'interface WE-API se charge automatiquement

### Configuration initiale
1. Cliquez sur l'icône ⚙️ (Paramètres) en haut à droite
2. Entrez votre clé API Google Gemini
3. Sauvegardez les paramètres

### Utilisation de base
1. **Créer une fonction** : Cliquez sur "Provision New"
2. **Décrire votre fonction** : Entrez une description naturelle (ex: "fonction qui calcule la moyenne de deux nombres")
3. **Générer le code** : L'IA Gemini crée automatiquement le code JavaScript/Python
4. **Tester** : Cliquez sur "Run Test" pour exécuter la fonction
5. **Télécharger** : Exportez votre projet avec "Export Project"

### Fonctionnalités disponibles
- ✅ **Génération IA** : Code créé automatiquement à partir de descriptions
- ✅ **Test en temps réel** : Exécution et validation immédiate
- ✅ **Multi-langages** : Support JavaScript et Python
- ✅ **Gestion CRUD** : Création, lecture, mise à jour, suppression d'APIs
- ✅ **Sécurité** : Rate limiting et gestion des tokens
- ✅ **Export** : Téléchargement des projets générés

### Exemples d'utilisation

#### Exemple 1: Calculatrice simple
```
Description: "Fonction qui additionne deux nombres et retourne le résultat"
Paramètres: nombre1 (number), nombre2 (number)
Résultat: Code JavaScript généré automatiquement
```

#### Exemple 2: Traitement de texte
```
Description: "Fonction qui compte les mots dans une phrase"
Paramètres: texte (string)
Résultat: Fonction Python avec comptage de mots
```

#### Exemple 3: Validation de données
```
Description: "Fonction qui valide si un email est correct"
Paramètres: email (string)
Résultat: Fonction avec regex de validation email
```

### Navigation dans l'interface
- **Page d'accueil** : Liste de toutes vos APIs créées
- **Créer une fonction** : Bouton "Provision New" pour accéder au générateur IA
- **Tester une fonction** : Bouton "Run Test" sur chaque API
- **Paramètres** : Icône ⚙️ pour configurer l'API Gemini
- **Sécurité** : Gestion des tokens et rate limiting
- **Paramètres CRUD** : Génération automatique d'opérations CRUD

## Dépannage rapide

### Problèmes courants
- **Erreur API Gemini**: Vérifiez que votre clé API est valide et active
- **Quota dépassé**: Les comptes Gemini ont des limites d'utilisation
- **Erreur de génération**: Essayez avec des descriptions plus simples
- **Erreur liée aux dépendances**: Supprimer `node_modules` et relancer `npm install`
- **Port occupé**: Changer le port via `vite.config.ts` ou définir `PORT`

### Messages d'erreur spécifiques
- `"API Key is missing"`: Configurez votre clé Gemini dans les paramètres
- `"Quota exceeded"`: Attendez la réinitialisation du quota ou utilisez une autre clé
- `"Invalid API key"`: Vérifiez que votre clé Gemini est correcte
