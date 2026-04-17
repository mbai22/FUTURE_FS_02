# Guide de Configuration GitHub

## Créer le Repository GitHub

### Étape 1 : Créer le repo sur GitHub
1. Allez sur https://github.com/new
2. Nom du repository : `FUTURE_FS_02`
3. Description : `Mini CRM - Système de Gestion de Clients`
4. Choisissez **Public** ou **Private**
5. Cochez **Add a README file** (optionnel)
6. Cliquez sur **Create repository**

### Étape 2 : Initialiser le repo local
Ouvrez PowerShell dans le dossier du projet et exécutez :

```powershell
# Aller dans le dossier du projet
cd "c:\Users\peakc\OneDrive\Desktop\Future Interns - PROGRAMME DE STAGE\FUTURE_FS_02"

# Initialiser Git
git init

# Configurer votre identité Git
git config user.email "votre.email@exemple.com"
git config user.name "Votre Nom"

# Ajouter tous les fichiers
git add .

# Créer le premier commit
git commit -m "Initial commit: Mini CRM Dashboard avec statistiques, graphiques et responsive design"

# Connecter au repo GitHub
git remote add origin https://github.com/mbai22/FUTURE_FS_02.git

# Pousser vers GitHub
git branch -M main
git push -u origin main
```

### Étape 3 : Vérifier le déploiement
Allez sur https://github.com/mbai22/FUTURE_FS_02 pour voir votre code en ligne !

## Commandes Git Utiles

```powershell
# Voir le statut
git status

# Ajouter des fichiers spécifiques
git add nom-du-fichier

# Commit avec message
git commit -m "Description du changement"

# Pousser vers GitHub
git push

# Récupérer les dernières modifications
git pull
```

## Dépannage

### Si le push échoue
```powershell
# Forcer le push (attention : écrase l'historique distant)
git push -f origin main
```

### Si vous avez des erreurs d'authentification
Configurez vos credentials Git :
```powershell
git config --global user.name "mbai22"
git config --global user.email "votre-email@example.com"
```

Ou utilisez GitHub CLI :
```powershell
gh auth login
```
