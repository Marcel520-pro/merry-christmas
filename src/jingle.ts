// Musique jouée en boucle quand l'étoile est allumée.
// Dépose ton fichier dans public/sons/ et mets son nom ci-dessous.
const FICHIER = 'sons/noel.mp3'

const audio = new Audio(import.meta.env.BASE_URL + FICHIER)
audio.loop = true
audio.preload = 'auto'

export function playJingle() {
  audio.play().catch(error => console.warn(`Impossible de lire public/${FICHIER}`, error))
}

export function stopJingle() {
  audio.pause()
  audio.currentTime = 0
}
