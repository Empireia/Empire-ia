#!/bin/bash

# Initialisation du dépôt Git
git init

# Ajout de l'URL GitHub (remplace TON_USER par ton nom GitHub réel)
git remote add origin https://github.com/Empireia/Empire-ia.git

# Ajout des fichiers
git add .
git commit -m "Initial commit - Empire-ia terminal powered by GhostOps"

# Push vers le dépôt GitHub
git branch -M main
git push -u origin main

