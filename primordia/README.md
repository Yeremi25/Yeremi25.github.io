# Primordia

Roguelike de acción con cámara isométrica donde tu criatura **evoluciona** según la línea que elijas.

Jugar: abre `primordia/index.html` desde GitHub Pages (`https://yeremi25.github.io/primordia/`).

## Controles
- **WASD**: moverse
- **Clic / J**: morder (mantén para atacar seguido)
- **Espacio / Clic derecho**: dash
- **Esc**: pausa

## Cómo está organizado
| Archivo | Qué hace |
|---|---|
| `js/main.js` | Bucle del juego, cámara, combate, oleadas, ADN, cartas, HUD |
| `js/creature.js` | Criatura procedural: cuerpo en cadena, patas con IK, alas, garras, cuernos… todo sale del **genoma** |
| `js/mutations.js` | Árbol de evolución (líneas Alado, Depredador, Coloso), nombres de forma y colores |
| `js/enemies.js` | Escarabajo, Escupidor y Cornudo |
| `js/world.js` | Salas / biomas, pilares, portal |
| `js/audio.js` | Efectos de sonido generados por código |

Para agregar una mutación nueva: añade una entrada en `MUTATIONS` (`js/mutations.js`) y, si cambia el cuerpo, dibuja la parte nueva en `Creature.build()` (`js/creature.js`).
