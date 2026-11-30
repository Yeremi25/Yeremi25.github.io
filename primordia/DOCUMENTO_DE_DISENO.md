# PRIMORDIA — Documento de diseño

> **Para cualquier sesión de Claude que lea esto:** este es el documento maestro del juego. Antes de trabajar, léelo completo. Respeta lo marcado como ✅ **Decidido**. Lo marcado como 💡 **Propuesta** se puede discutir con el autor antes de construirlo. Si se toma una decisión nueva, actualiza este documento.

**Autor y director creativo:** Yeremi
**Versión del documento:** 1.0 — noviembre 2026
**Prototipo jugable (web):** carpeta `primordia/` de este repositorio · https://yeremi25.github.io/primordia/

---

## 1. Visión

### En una frase
Un roguelike de acción con cámara isométrica donde eres el **sistema de defensa de la naturaleza**: evolucionas tu cuerpo para cazar al **Apex** que rompió las leyes del mundo… y al final descubres que el monstruo es un humano primitivo cuya única mejora es la más peligrosa de todas: **la inteligencia**.

### Pilares (todo lo que se haga debe servir a uno de estos)
1. **Tu cuerpo es tu historia.** Cada decisión de evolución cambia cómo te ves, cómo peleas y cómo termina el juego.
2. **Combate que se siente increíble.** Respuesta inmediata, golpes con peso, esquivas precisas (referencia de sensación: Hades).
3. **Un mundo bello que está enfermo.** Arte luminoso, pintado y emotivo (referencia de estilo: Ori). Todo es hermoso, pero algo está mal.
4. **El misterio del Apex.** El jugador imagina un monstruo durante todo el juego. La verdad es más pequeña… y más aterradora.

### Referencias
| Aspecto | Referencia | Qué tomamos |
|---|---|---|
| Combate y estructura | Hades | Cámara isométrica, salas, recompensas entre salas, ritmo rápido |
| Arte y emoción | Ori | Luz que respira, mundo nocturno brillante, partículas, emoción |
| Evolución | E.V.O.: Search for Eden, Spore | Cambiar partes del cuerpo, y que se note |

---

## 2. Historia

### 2.1 El mundo y las Leyes ✅ Decidido
Primordia es un continente vivo en **equilibrio**. Cada ser conoce su aportación al sistema: quién caza, quién es cazado, cuándo migrar, cuántos deben nacer, cuándo esperar la lluvia. Nadie las escribió; simplemente **son**. A esto se le llama **las Leyes**:

- **La Ley de la Caza:** se mata para comer, nunca por más.
- **La Ley de la Población:** ninguna especie crece tanto que borre a otra.
- **La Ley del Agua (la sequía):** en la sequía se comparte el agua y se espera; nadie la acapara.
- **La Ley del Fuego** 💡: el fuego es de la tierra (volcanes, rayos). Ningún ser lo controla.

### 2.2 El problema ✅ Decidido
Un **Apex** empezó a romper las Leyes. Recorre el continente destrozando el equilibrio: caza sin hambre, borra especies, desvía el agua. Los biomas se descompensan.

💡 **Consecuencia jugable:** los animales que el jugador combate **no son malvados**: están desesperados porque su mundo se rompió (sin presas, sin agua, sin territorio). Esto le da tristeza y sentido a cada pelea.

### 2.3 El jugador ✅ Decidido
El jugador es un **sistema de defensa que la naturaleza crea** para este tipo de situaciones, como un anticuerpo del planeta. Nace pequeño (un lagarto) y **la naturaleza lo ayuda a evolucionar**: le da las mutaciones que necesita para alcanzar y detener al Apex.

💡 Nombre del personaje (pendiente): *Custodio*, *Vástago*, *el Anticuerpo*, o que no tenga nombre y la naturaleza lo llame "pequeño".

💡 **La voz:** la naturaleza le habla al jugador con frases cortas, como susurros, al empezar, entre salas y al evolucionar. No es un personaje visible; es el mundo.

### 2.4 La cacería: seguir las pistas ✅ Decidido (las pistas concretas son 💡)
Mientras persigue al Apex, el jugador **encuentra pistas** de por dónde ha pasado. Las descripciones y las criaturas hablan de él como algo **terrorífico**. Cada pista debe hacer que el jugador imagine algo más grande y más horrible.

| Bioma | Ley rota | Pista que se encuentra | Lo que el jugador imagina |
|---|---|---|---|
| Pantano Esmeralda | La Caza | Animales muertos que nadie se comió. Cortes limpios, no mordidas. | "Mata por placer. Tiene garras perfectas." |
| Cavernas de Cristal | La Población | Una especie entera desapareció. Huesos **ordenados en montones**. | "Es metódico. Inteligente. Enorme." |
| Dunas de Ámbar | El Agua | El río fue desviado. **Piedras puestas una sobre otra** a propósito. | "Puede mover la tierra." |
| Fosa Volcánica | El Fuego | Un bosque quemado en círculo perfecto. **Huellas de algo que camina en dos patas**. | "Domina el fuego. Nada lo detiene." |
| Final | — | **Pinturas en una cueva**: una figura pequeña cazando a todas las criaturas del mundo. | La sospecha. |

### 2.5 La revelación ✅ Decidido
Al final, el Apex resulta ser un **humano primitivo**. Pequeño, sin garras, sin alas, sin coraza. Pero tiene la mejora más rota de todas: **la inteligencia**. Sabe **usar el entorno** y **engañar**.

💡 **Detalle de arte clave:** en un mundo donde todo lo vivo brilla, **el humano no brilla**. Su única luz es **el fuego que carga**. Es una silueta oscura con una antorcha.

### 2.6 El combate final 💡 Propuesta
El humano no puede ganarte a golpes, y por eso da miedo. El combate es una **cacería entre dos cazadores**:
- **Trampas:** fosas con estacas, lazos, rocas que caen.
- **Fuego:** antorchas, pasto que arde, muros de fuego que dividen la arena.
- **Engaños:** señuelos (pieles sobre palos), ruidos falsos, te atrae hacia otros animales.
- **Huye y se esconde:** la pelea ocurre en varias zonas; hay que rastrearlo.
- **Usa a otros:** espanta manadas en estampida hacia ti.

### 2.7 Finales 💡 Propuesta (dependen de tu línea de evolución dominante)
- **Restaurar:** lo detienes. Las Leyes vuelven. Pero el jugador sabe que vendrán otros como él.
- **Aceptar:** lo dejas vivir. La naturaleza entiende que la inteligencia también nació de ella; el mundo cambiará.
- **Convertirte:** evolucionaste tanto, rompiste tantas reglas para alcanzarlo, que ahora **tú** eres el nuevo Apex.

Pregunta central del juego: **¿la inteligencia es un error del sistema, o su siguiente paso?**

---

## 3. Jugabilidad

### 3.1 Ciclo principal ✅ Decidido (probado en el prototipo web)
1. Entras a una sala → aparecen oleadas de criaturas.
2. Las vences → sueltan **ADN**.
3. Al llenar la barra de ADN → eliges **1 de 3 mutaciones** (una por línea).
4. Tu criatura **cambia de forma** de inmediato.
5. Sala despejada → se abre el portal → siguiente sala.
6. 💡 Entre salas: pistas del Apex y frases de la naturaleza.
7. Si mueres, empiezas de nuevo (roguelike). 💡 Pendiente: qué se conserva entre partidas.

### 3.2 Cámara y controles ✅ Decidido
- Cámara en diagonal desde arriba (isométrica), sigue al jugador con un pequeño adelanto hacia donde apunta.
- Objetos entre la cámara y el jugador se vuelven transparentes.
- **PC:** WASD mover · clic / J morder (mantener = ataque continuo) · espacio / clic derecho dash · Esc pausa.
- **Celular / mando:** joystick, botón de mordida, botón de dash, apuntado automático al enemigo más cercano.

### 3.3 Combate ✅ Decidido (valores iniciales del prototipo)
| Stat | Valor base |
|---|---|
| Vida | 100 |
| Velocidad | 6.2 |
| Daño de mordida | 12 |
| Alcance | 1.8 |
| Ángulo de ataque | 1.8 rad (~100°) |
| Recarga de ataque | 0.36 s |
| Crítico | 5% (×1.8) |
| Dash | 0.17 s, recarga 0.85 s, invulnerable durante el dash |

"Jugo" del combate: congelamiento breve al golpear (hit-stop), sacudida de cámara, números de daño, partículas, destello.

### 3.4 Evolución ✅ Decidido
Tres líneas. Cada mutación cambia **el cuerpo (genoma)** y **las habilidades (stats)**. Algunas requieren otras antes.

**🪶 Línea Alada: velocidad y movilidad**
| Mutación | Cuerpo | Efecto | Requiere |
|---|---|---|---|
| Membranas | alas pequeñas | +15% velocidad, dash recarga 25% más rápido | — |
| Alas plenas | alas enormes | dash 40% más largo, +10% velocidad | Membranas |
| Huesos huecos | cuerpo más ligero | +12% velocidad, +15% vel. de ataque | Membranas |
| Vendaval | — | el dash daña (15) y empuja | Alas plenas |

**🦷 Línea Depredadora: daño**
| Mutación | Cuerpo | Efecto | Requiere |
|---|---|---|---|
| Garras | uñas en patas delanteras | +35% daño | — |
| Garras de hoz | garras curvas y largas | +25% daño, ataque más amplio | Garras |
| Mandíbula feroz | quijada grande con colmillos | +0.5 alcance, cada mordida cura 2 | — |
| Frenesí | — | +30% vel. de ataque, +15% crítico | Garras o Mandíbula |

**🦶 Línea Colosa: aguante y fuerza**
| Mutación | Cuerpo | Efecto | Requiere |
|---|---|---|---|
| Patas fuertes | patas gruesas y altas | +30 vida, más empuje | — |
| Lomo encorvado | espalda ancha, joroba | −25% daño recibido | Patas fuertes |
| Coraza de espinas | púas en el lomo | quien te golpea recibe 12 | — |
| Cuernos | cuernos en la cabeza | el dash embiste (18) | Patas fuertes |
| Patas titánicas | patas de titán | +40 vida, pisotón en área al terminar el dash | Patas fuertes + Lomo |

**🧬 Neutral:** Metabolismo (+20 vida, cura 30), repetible, aparece si una línea no tiene opciones.

**Nombres de forma** (según la línea dominante):
- Sin mutaciones: **Lagarto**
- Alado: **Dracolino** → **Wyvern**
- Depredador: **Raptor** → **Desgarrador**
- Coloso: **Bruto** → **Behemot**
- Híbridos: **Grifo** (alado + depredador), **Quimera** (alado + coloso), **Tirano** (depredador + coloso), **Primordial** (las tres)

💡 Ideas para crecer: mutaciones de nivel 3 por línea, mutaciones "prohibidas" que rompen Leyes (poder enorme pero empujan hacia el final *Convertirte*), y que la naturaleza ofrezca mutaciones según el bioma.

### 3.5 Enemigos ✅ Decidido (prototipo) / 💡 por crecer
| Enemigo | Comportamiento | Aviso para el jugador |
|---|---|---|
| Escarabajo | persigue, se prepara y embiste | brilla naranja y tiembla antes de embestir |
| Escupidor | mantiene distancia, dispara proyectiles | se hincha antes de disparar |
| Cornudo | apunta y carga en línea recta; si choca con un muro queda aturdido | línea roja en el suelo |

Regla de diseño: **todo ataque enemigo se avisa antes**. El jugador siempre debe poder esquivar si presta atención.

💡 Un jefe por bioma: una criatura enloquecida por la ley rota de ese lugar (ej.: en las Dunas, una bestia sedienta que defiende el último charco).

---

## 4. Dirección de arte

### 4.1 Estilo ✅ Decidido: **luminoso y pintado, con el estilo artístico de Ori**
- **Todo lo vivo emite luz:** plantas, hongos, criaturas, el jugador.
- **Mundo nocturno** de fondo oscuro con acentos de color saturado y brillante.
- **Atmósfera en capas:** niebla, rayos de luz, profundidad, partículas flotando (esporas, luciérnagas, polvo de luz).
- **Formas suaves y orgánicas.** Nada rígido ni cuadrado salvo lo hecho por el humano.
- **Emoción:** el mundo es hermoso y triste a la vez. Lo dañado pierde color y brillo.

### 4.2 Reglas visuales 💡 Propuesta
- **Lo sano brilla, lo dañado se apaga.** Las zonas por donde pasó el Apex están grises, sin luz.
- **El humano no brilla.** Su única luz es el fuego. Lo construido por él tiene formas rectas: piedras apiladas, estacas, líneas.
- **El jugador brilla con el color de su línea:** azul cian (Alado), rojo coral (Depredador), ámbar (Coloso), verde (sin mutaciones).
- **Los enemigos avisan con luz** (naranja = va a atacar).

### 4.3 Paletas por bioma (del prototipo)
| Bioma | Suelo | Luz principal | Luz secundaria |
|---|---|---|---|
| Pantano Esmeralda | verdes azulados `#1f7a63` | verde menta `#7dffb0` | amarillo `#ffd166` |
| Cavernas de Cristal | violetas `#3c3080` | rosa `#ff7ad9` | cian `#7af0ff` |
| Dunas de Ámbar | naranjas `#b86a3c` | amarillo `#ffe066` | coral `#ff6b4a` |
| Fosa Volcánica | rojos oscuros `#4c2535` | naranja fuego `#ff5a3c` | ámbar `#ffb347` |

### 4.4 Interfaz
Tipografía con serifa clásica para títulos (prototipo: *Cinzel*) y una redondeada y legible para textos (prototipo: *Nunito*). Cartas de mutación con el color de su línea.

---

## 5. Audio 💡 Propuesta
- **Música:** ambiental y emotiva en exploración; percusión tribal que crece en combate. Instrumentos orgánicos (madera, cuerdas, voces sin palabras).
- **El humano:** cuando está cerca, la música natural **se calla**. Silencio, fuego crepitando, pasos.
- **Efectos:** el prototipo los genera con código; en Unity, usar sonidos reales o de bibliotecas libres.

---

## 6. Tecnología

### 6.1 Plataforma ✅ Decidido
- **Motor:** Unity, con **URP** (Universal Render Pipeline) para luces, brillo (bloom) y post-procesado.
- **Modelos:** Blender (el autor lo maneja a nivel básico/intermedio). Claude puede ayudar con scripts de Python para Blender.
- **El prototipo web** (`primordia/` en este repo, Three.js) se queda como **laboratorio** para probar ideas rápido.

### 6.2 La criatura modular (lo más importante técnicamente)
El prototipo construye la criatura por código a partir de un **genoma** (ver `primordia/js/creature.js`):
- Cuerpo en cadena: cada segmento sigue al anterior y la cola ondula sola.
- Patas con **cinemática inversa (IK)** y pasos procedurales que se apoyan en el suelo.
- Partes que aparecen según el genoma: alas, garras, colmillos, cuernos, púas, joroba.

💡 **En Unity:** un esqueleto base del lagarto (Blender) y **piezas modulares** (alas, garras, cuernos…) que se adjuntan a huesos según el genoma. Las patas usan IK (paquete *Animation Rigging* de Unity) para que los pasos se adapten al tamaño de la criatura.

### 6.3 Sistemas a construir en Unity
| Sistema | Qué hace |
|---|---|
| `PlayerController` | movimiento, mordida, dash, apuntado |
| `Genome` + `CreatureBuilder` | construye y actualiza el cuerpo |
| `MutationDatabase` | mutaciones como ScriptableObjects (fáciles de editar) |
| `StatsSystem` | stats con modificadores |
| `EnemyAI` | estados: perseguir, avisar, atacar, recuperarse |
| `RoomManager` | oleadas, portal, transición entre salas |
| `DNA / Evolution UI` | barra de ADN, cartas de mutación |
| `NarrativeManager` | voz de la naturaleza, pistas, escenas |
| `CameraRig` | cámara isométrica, seguimiento, sacudida, transparencia de objetos |

### 6.4 Estructura de carpetas sugerida (Unity)
```
Assets/
  _Primordia/
    Art/        (Models, Textures, Materials, Shaders, VFX)
    Audio/
    Prefabs/    (Creature, Enemies, Rooms)
    Scenes/
    Scripts/    (Player, Creature, Enemies, Rooms, Evolution, Narrative, UI, Core)
    Data/       (Mutations, Enemies, Biomes — ScriptableObjects)
```

---

## 7. Plan de trabajo

| Paso | Dónde | Qué | Listo cuando… |
|---|---|---|---|
| 1 | Aquí | Documento de diseño | ✅ este archivo |
| 2 | PC | Proyecto Unity "Primordia" (URP) + Claude Code en esa carpeta | El proyecto abre y tiene la estructura de carpetas |
| 3 | PC | **Prueba de estilo:** una escena del Pantano con niebla, brillo, partículas y luz | El autor la ve y dice "esto es Primordia" |
| 4 | PC + Blender | **La criatura:** lagarto modelado con esqueleto, movimiento, mordida, dash | Controlarlo se siente bien |
| 5 | PC | **Vertical slice del Pantano:** 2–3 salas, 1 enemigo, 3 mutaciones, la primera pista, la voz de la naturaleza | 10–15 minutos jugables con la calidad final |
| 6+ | PC | Repetir por bioma: enemigos, jefes, pistas, mutaciones. Luego el Apex y los finales | — |

**Regla de oro:** no avanzar al siguiente paso hasta que el anterior se vea y se sienta bien.

---

## 8. Decisiones pendientes
- [ ] Nombre del personaje jugable.
- [ ] Qué se conserva entre partidas al morir (progreso permanente).
- [ ] ¿Hay jefes por bioma? ¿Quiénes son?
- [ ] ¿Cómo se presenta la historia? (voz, textos, escenas cortas, pinturas en cuevas…)
- [ ] Final(es) definitivo(s).
- [ ] ¿El humano aparece antes del final? (¿se le ve de lejos, como una sombra?)
- [ ] Plataforma de lanzamiento (PC/Steam, consolas, celular).

---

## 9. Registro de cambios
- **1.0 (nov 2026):** primera versión. Historia del Apex humano, Leyes, sistema de defensa, evolución del prototipo web, dirección de arte luminosa, plan para Unity.
