# ¿Quién es mi amigo secreto? (rompecabezas)

Sitio estático (HTML + JS) publicado con GitHub Pages. La tabla de quién termina primero se guarda en Firestore (Firebase, proyecto `amigo-secreto-puzzle`).

- `config.js`: premio (`prize`), nombre de tu amigo secreto (`revealName`) y foto (`image`).
- Las reglas de Firestore solo permiten leer la tabla y crear un registro por persona; la hora la pone el servidor.
- Reiniciar la tabla: Firebase console -> Firestore -> colección `finishers` -> borrar documentos.
- Si el repositorio es público, la foto y el nombre se ven en el repo: súbelos el mismo día de la entrega.
