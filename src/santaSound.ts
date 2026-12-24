// Son joué quand on touche le Père Noël, par-dessus la musique de l'étoile.
// Dépose ton fichier dans public/sons/ et mets son nom ci-dessous.
const FICHIER = 'sons/papa-noel.mp3'

const audio = new Audio(import.meta.env.BASE_URL + FICHIER)
audio.preload = 'auto'

export function playSanta() {
  audio.currentTime = 0
  audio.play().catch(error => console.warn(`Impossible de lire public/${FICHIER}`, error))
}

export function stopSanta() {
  audio.pause()
}
