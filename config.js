// Ajustes de la página. Edítalos aquí y se republica.
window.CONFIG = {
  hostName: "Johan",                      // quien organiza
  kicker: "Amigo secreto · Navidad 2026",
  prize: "Premio sorpresa",               // qué se gana el primero
  revealName: "Axel",                         // nombre de tu amigo secreto (se muestra al terminar)
  revealLine: "¡Lo descubriste! Acércate por tu regalito 🎁",
  image: "p-71d0.jpg",                    // imagen con la cara tapada: es la que se arma
  revealImage: "p-4be1.jpg",              // foto real: solo se muestra al terminar
  // Firebase (Firestore). La clave web es pública por diseño; las reglas de seguridad limitan lo que se puede hacer.
  firebaseProject: "amigo-secreto-puzzle",
  firebaseKey: "AIzaSyAiTccb7XcSr3ytcMj1zSLUr2vo4fnxPag",
  tieSeconds: 2,                          // si terminan con menos de estos segundos de diferencia, hay empate y se gira la ruleta
  cols: 4,
  rows: 4
};
