# PRIMORDIA — Documento de diseño

> **Para cualquier sesión de Claude que lea esto:** este es el documento maestro del juego. Antes de trabajar, léelo completo. Respeta lo marcado como ✅ **Decidido**. Lo marcado como 💡 **Propuesta** se puede discutir con el autor antes de construirlo. Si se toma una decisión nueva, actualiza este documento (sección 9, registro de cambios).

**Autor y director creativo:** Yeremi
**Versión del documento:** 1.2 — diciembre 2026
**Prototipo jugable (web):** carpeta `primordia/` de este repositorio · https://yeremi25.github.io/primordia/
**Motor del juego final:** Unity (URP) + Blender, en la PC del autor.

---

## 1. Visión

### En una frase
Una **aventura de acción** con cámara isométrica donde eres el **sistema de defensa de la naturaleza**: naces en una charca, ciego, y evolucionas tu cuerpo siguiendo el rastro del **Apex** que rompió las leyes del mundo. Todas sus víctimas lo describen como un monstruo… y al final, bajo la luz de un rayo, descubres que es un **humano primitivo** cuya única mejora es la más peligrosa de todas: **la inteligencia**.

### Pilares (todo lo que se haga debe servir a uno de estos)
1. **Tu cuerpo es tu historia.** Cada evolución cambia cómo te ves, cómo peleas y **a dónde puedes llegar**.
2. **Combate que se siente increíble.** Respuesta inmediata, golpes con peso, esquivas precisas (referencia de sensación: Hades).
3. **Un mundo bello que está enfermo.** Arte luminoso y pintado, con el estilo artístico de Ori. Todo es hermoso, pero algo está mal.
4. **El misterio del Apex.** Nunca lo ves. Solo escuchas cómo lo imaginan sus víctimas. La verdad es más pequeña… y más aterradora.
5. **Nada es magia, todo es evolución.** Cada habilidad existe en algún animal real, solo que exagerada.

### Género ✅ Decidido
**Aventura de acción** (no roguelike). Un viaje continuo por un continente, donde **las evoluciones abren caminos nuevos** (estilo metroidvania en vista isométrica) y el combate es en tiempo real.

> El prototipo web (`primordia/`) es un roguelike por salas. Sirvió para probar el combate, la cámara y la evolución; la estructura de salas **no** es la del juego final.

### Referencias
| Aspecto | Referencia | Qué tomamos |
|---|---|---|
| Combate y cámara | Hades | Cámara isométrica, ritmo rápido, "jugo" de los golpes |
| Arte, emoción y exploración | Ori | Luz que respira, mundo brillante, habilidades que abren caminos, emoción |
| Evolución | E.V.O.: Search for Eden, Spore | Cambiar partes del cuerpo, y que se note |

---

## 2. Historia

### 2.1 El mundo: un continente aislado ✅ Decidido
**Primordia** es un continente que quedó **aislado del resto del mundo** durante millones de años. Sin contacto con otras tierras, especies de **distintas eras prehistóricas** nunca se extinguieron y siguieron evolucionando a su manera. **Sin portales, sin magia:** es aislamiento evolutivo, como pasó en la Australia real (de donde viene el ornitorrinco).

💡 **Profundidades:** bajo el continente hay cuevas y un **mar subterráneo** donde sobreviven especies aún más antiguas (ej.: peces acorazados). Bioma avanzado del juego.

### 2.2 Las Leyes ✅ Decidido
Primordia vive en **equilibrio**: la cadena alimenticia, la caza, la población, la sequía. Cada ser **sabe su aportación al sistema**. Nadie escribió estas reglas; simplemente **son**:
- **La Ley de la Caza:** se mata para comer, nunca por más.
- **La Ley de la Población:** ninguna especie crece tanto que borre a otra.
- **La Ley del Agua (la sequía):** en la sequía se comparte y se espera; nadie acapara el agua.
- 💡 **La Ley del Fuego:** el fuego es de la tierra (volcanes, rayos). Ningún ser lo controla.

### 2.3 El Apex ✅ Decidido
Un **Apex** rompió las reglas y está desequilibrando todos los biomas. No respeta la sequía, ni la caza, ni la población. Recorre el continente destrozando.

✅ **Llegó de afuera.** No es de Primordia: es una especie invasora. Por eso nadie lo conoce y por eso no respeta las Leyes: nunca las aprendió.
(Inspiración real: cuando los humanos llegaron a Australia, su megafauna gigante desapareció en pocos miles de años.)

💡 **No tiene olor.** En un mundo donde todos se reconocen por el olfato, el Apex se cubre con **barro, ceniza y hierbas**. Nadie lo huele venir: es un hueco negro en la percepción. Lo único que deja es un olor que nadie conoce: **humo**. Ese es el rastro que el jugador sigue.

💡 Los animales que el jugador combate **no son malvados**: están desesperados porque su mundo se rompió (sin presas, sin agua, sin territorio).

### 2.4 El jugador ✅ Decidido
Eres un **sistema de defensa que la naturaleza crea** para este tipo de situaciones (como un anticuerpo del planeta). **La naturaleza te ayuda a evolucionar**: te da las mutaciones que necesitas para alcanzar y detener al Apex.

💡 Nombre del personaje: pendiente (*Custodio*, *Vástago*, *el Anticuerpo*, o sin nombre).

### 2.5 El inicio: la charca de la evolución ✅ Decidido
1. **Pantalla negra.** Una charca que representa **la piscina de la evolución** (el caldo primordial).
2. **Cae un rayo** (o algo parecido). Algo se enciende en el agua: eres tú. No sabes qué eres ni qué haces.
3. **No ves. Hueles.** El primer sentido que desarrollas es el **olfato**: el mundo aparece como **siluetas sobre negro**, y **los colores representan olores**.
4. El juego te indica que **este genoma es esencial** para el juego.
5. **Poco después** (en los primeros minutos) desarrollas **ojos**: el mundo aparece de golpe con luz y color. Primer momento "wow" del juego.

💡 Colores del olfato: 🟢 verde = plantas, agua, vida · 🔴 rojo = peligro, depredador · 🟡 amarillo = comida · ⚪ blanco = miedo, criatura asustada · 🟤 gris oscuro = **humo, el rastro del Apex**.

✅ Después de tener ojos, **el olfato queda como sentido especial** que se activa (ver 3.3): sirve para rastrear.

### 2.6 La cacería: lo que cuentan las víctimas ✅ Decidido
Del Apex **no sabes nada** al principio. Mientras avanzas, **aprendes a comunicarte con otras especies**, todas víctimas del Apex. Cada una te cuenta una cualidad de él, **pero como ella lo imagina, no como es**. El jugador construye en su cabeza un monstruo que no existe.

| Lo que te dicen | Lo que el jugador imagina | Lo que en realidad es | Estado |
|---|---|---|---|
| "Tiene una cola larga y afilada que traspasa todo" | un monstruo con aguijón gigante | **una lanza** | ✅ |
| "Su pelaje se adapta a cualquier tipo de debilidad" | piel que cambia como camaleón | **ropa de pieles** que se pone y se quita | ✅ |
| "Sus branquias le permiten acecharte desde lo más profundo" | una bestia acuática | **una balsa** / una caña para respirar bajo el agua | ✅ |
| "Su aliento es fuego, pero no lo quema" | un dragón | **una antorcha** | 💡 |
| "Sus garras vuelan y te alcanzan de lejos" | garras que se desprenden | **lanzas o piedras arrojadas** | 💡 |
| "La tierra se lo traga y luego te devora a ti" | un ser subterráneo | **fosas con trampas** | 💡 |
| "Está en varios lugares a la vez" | varias cabezas, o muchos | **señuelos** de pieles sobre palos | 💡 |
| "Construye montañas pequeñas" | un gigante que mueve la tierra | **piedras apiladas** para marcar caminos o desviar el río | 💡 |

💡 Además de testimonios, el jugador encuentra **rastros**: animales muertos que nadie se comió (cortes limpios, no mordidas), huesos **ordenados en montones**, un río desviado con piedras puestas a mano, huellas de algo que camina **en dos patas**, y al final **pinturas en una cueva**.

### 2.7 La revelación final ✅ Decidido
Es de noche. Sigues el olor a humo hasta un claro.
1. Una **sombra enorme** se acerca a ti, proyectada por la luz de un fuego. La sombra **simula todo lo que te contaron**: la garra, la cola afilada (la lanza), el pelaje (las pieles), un **tamaño** gigante.
2. **Cae un rayo** y todo se ilumina.
3. Es un **humano primitivo**. Pequeño, de dos patas, sin garras, sin alas, sin coraza. Su mejora es la más rota: **la inteligencia**. Sabe usar el entorno y los engaños.

✅ **El juego empieza y termina con un rayo:** uno te da la vida, el otro te muestra la verdad.

💡 Lo más aterrador: **sabía que vendrías**. La sombra gigante era un engaño más, usando el fuego.

💡 **Arte clave:** en un mundo donde todo lo vivo brilla (bioluminiscencia), **el humano no brilla**. Su única luz es el fuego que carga.

### 2.8 El ornitorrinco ✅ Decidido: tendrá un papel importante
El autor quiere al **ornitorrinco** como personaje central. Encaja por lo que es en la realidad: un linaje de más de 100 millones de años (fósil viviente), una mezcla imposible (pico de pato, cola de castor, pone huevos siendo mamífero, espolón **venenoso**) y **siente sin ver** (electrorrecepción).

💡 Papel propuesto (pendiente de confirmar): **el guardián anterior.** Hace muchísimo tiempo hubo otro desequilibrio y la naturaleza creó un sistema de defensa: él. Por eso es una mezcla de partes de muchas especies, como el jugador cuando evoluciona.
- Es tu **mentor**: te enseña a sentir sin ver y a **comunicarte con otras especies** (tu traductor).
- Es el único que **sospecha la verdad**, pero no te lo dice todo.
- Posible frase: *"Yo también fui como tú. Y fallé."*

Alternativas: compañero de viaje que pelea contigo, o el narrador (la voz que te habla).

### 2.9 Las víctimas: animales prehistóricos ✅ Decidido (las especies concretas, pendientes)
- ✅ Animales **del pasado**. **Nada de dinosaurios.** Nada de animales modernos (aburrido), salvo el ornitorrinco.
- ✅ Se pueden **mezclar eras** (el continente aislado lo justifica).
- ✅ **Los biomas salen de las víctimas:** cada especie que te habla vive en un lugar, y ese lugar es un bioma.

💡 Candidatos:
| Animal | Era real | Bioma posible | Testimonio posible |
|---|---|---|---|
| Mamut lanudo | Edad de Hielo | tundra helada | "su pelaje cambia según el frío" |
| Megaterio (perezoso gigante) | Edad de Hielo | bosque | "construye montañas pequeñas" |
| Gliptodonte (armadillo gigante) | Edad de Hielo | pradera | "su cola afilada atravesó mi caparazón" |
| Ave del terror (Phorusrhacos) | hace 20 M años | pampas | "sus garras vuelan" |
| Megaloceros (ciervo de astas gigantes) | Edad de Hielo | valles | "está en varios lugares a la vez" |
| Dunkleosteus (pez acorazado) | hace 380 M años | mar profundo / subterráneo | "te acecha desde lo más profundo" |
| Meganeura (libélula gigante) | hace 300 M años | pantano | "su aliento es fuego" |
| Tiktaalik (pez con patas) | hace 375 M años | la charca inicial | el primero que salió del agua, como tú |

### 2.10 Finales 💡 Propuesta
- ¿Qué pasa justo después del rayo? (pelea / huye / se comunica / el jugador elige) — **pendiente**.
- Posibles finales: **Restaurar** (lo detienes), **Aceptar** (la inteligencia también nació de la naturaleza), **Convertirte** (evolucionaste tanto que tú eres el nuevo Apex).
- Pregunta central: **¿la inteligencia es un error del sistema, o su siguiente paso?**

### 2.11 El combate contra el Apex 💡 Propuesta
No te puede ganar a golpes; por eso da miedo. Es una cacería entre dos cazadores: **trampas** (fosas, lazos, rocas), **fuego** (antorchas, pasto que arde, muros de fuego), **engaños** (señuelos, ruidos falsos), **huye y se esconde**, y **usa a otros** (estampidas).

---

## 3. Jugabilidad

### 3.1 Estructura ✅ Decidido: aventura
- Un **viaje continuo** por el continente siguiendo el rastro del Apex.
- **Las evoluciones abren caminos** (alas → planear sobre abismos, garras → trepar, patas fuertes → romper rocas, etc.).
- La naturaleza te da cada evolución **cuando la necesitas** para seguir al Apex.
- 💡 Pendiente: **¿el jugador elige su línea de evolución o evoluciona en todas?** Si elige, cada obstáculo necesita varias soluciones (volar, trepar o romper) y vuelven los finales por línea.

### 3.2 Habilidades: todo sale de animales reales ✅ Decidido (lista 💡)
Regla: **ninguna magia**. Cada habilidad existe en la naturaleza, solo que exagerada (ej.: anguila eléctrica → ataques eléctricos).

| Animal real | Habilidad | En combate | Para explorar |
|---|---|---|---|
| Anguila eléctrica | descargas eléctricas | rayo que salta entre enemigos | activar cosas, aturdir |
| Luciérnaga / peces abisales | bioluminiscencia | destello que ciega | iluminar cuevas |
| Escarabajo bombardero | chorro químico hirviendo | "lanzallamas" | quemar raíces y espinas |
| Camarón pistola | chasquido sónico | onda de choque | romper cristales |
| Camarón mantis | golpe ultrarrápido | golpe devastador | romper muros |
| Cobra escupidora | escupir veneno | veneno a distancia | — |
| Puercoespín | púas | lanzar púas | — |
| Pulpo | tinta y camuflaje | cegar, invisibilidad | sigilo |
| Murciélago | ecolocalización | ver enemigos ocultos | ver en oscuridad total |
| Víbora de fosa | ver el calor | ver lo escondido | encontrar el fuego del Apex |
| Gecko | patas adhesivas | — | trepar paredes |
| Ardilla voladora | membranas | — | planear sobre abismos |
| Ornitorrinco | electrorrecepción, espolón venenoso | veneno | sentir seres bajo agua o tierra |

### 3.3 El olfato ✅ Decidido
- Al inicio es tu **única forma de percibir** (pantalla negra, siluetas, colores = olores).
- Después de desarrollar ojos, es un **sentido que activas** (como un "modo detective"): ves rastros de olor, el miedo de las víctimas, peligros escondidos y el **rastro de humo del Apex**.
- 💡 El Apex **no aparece** en el olfato (no tiene olor). Solo el humo.

### 3.4 Cámara y controles ✅ Decidido (del prototipo)
- Cámara en diagonal desde arriba (isométrica), sigue al jugador con un pequeño adelanto hacia donde apunta. Objetos entre cámara y jugador se vuelven transparentes.
- **PC:** WASD mover · clic morder (mantener = ataque continuo) · espacio / clic derecho dash · Esc pausa.
- **Mando / celular:** joystick, botón de mordida, botón de dash, apuntado automático.

### 3.5 Combate ✅ Decidido (valores iniciales del prototipo)
| Stat | Valor base |
|---|---|
| Vida | 100 |
| Velocidad | 6.2 |
| Daño de mordida | 12 |
| Alcance | 1.8 |
| Ángulo de ataque | ~100° |
| Recarga de ataque | 0.36 s |
| Crítico | 5% (×1.8) |
| Dash | 0.17 s, recarga 0.85 s, invulnerable durante el dash |

"Jugo" del combate: congelamiento breve al golpear (hit-stop), sacudida de cámara, números de daño, partículas, destello.

Regla de enemigos: **todo ataque se avisa antes** (brillo naranja, temblor, línea en el suelo). El jugador siempre puede esquivar si presta atención.

### 3.6 Evolución del prototipo (referencia)
El prototipo web tiene tres líneas con 13 mutaciones. En la aventura se reorganizarán alrededor de las habilidades de la sección 3.2, pero sirven de base.
- **🪶 Alada (velocidad):** Membranas, Alas plenas, Huesos huecos, Vendaval.
- **🦷 Depredadora (daño):** Garras, Garras de hoz, Mandíbula feroz, Frenesí.
- **🦶 Colosa (aguante):** Patas fuertes, Lomo encorvado, Coraza de espinas, Cuernos, Patas titánicas.
- **Formas:** Lagarto → Dracolino/Wyvern, Raptor/Desgarrador, Bruto/Behemot; híbridos Grifo, Quimera, Tirano, Primordial.
- Detalles y números: `primordia/js/mutations.js`.

---

## 4. Dirección de arte

### 4.1 Estilo ✅ Decidido: luminoso y pintado, con el estilo artístico de Ori
- **Todo lo vivo emite luz.** ✅ Justificación sin magia: **bioluminiscencia**. En Primordia las criaturas brillan porque evolucionaron para brillar.
- **Mundo nocturno** con acentos de color saturado y brillante.
- **Atmósfera en capas:** niebla, rayos de luz, profundidad, partículas (esporas, luciérnagas, polvo de luz).
- **Formas suaves y orgánicas.** Lo único recto y duro es lo hecho por el humano.
- **Emoción:** hermoso y triste a la vez. Lo dañado pierde color y brillo.

### 4.2 Reglas visuales
- 💡 **Lo sano brilla, lo dañado se apaga.** Por donde pasó el Apex, todo está gris y oscuro.
- 💡 **El humano no brilla.** Su única luz es el fuego.
- 💡 **El jugador brilla con el color de su evolución.**
- ✅ **Vista de olfato:** fondo negro, siluetas, colores = olores (ver 2.5).
- 💡 **Los enemigos avisan con luz** (naranja = va a atacar).

### 4.3 Paletas (del prototipo, se redefinirán con los biomas nuevos)
| Bioma prototipo | Suelo | Luz principal | Luz secundaria |
|---|---|---|---|
| Pantano Esmeralda | `#1f7a63` | `#7dffb0` | `#ffd166` |
| Cavernas de Cristal | `#3c3080` | `#ff7ad9` | `#7af0ff` |
| Dunas de Ámbar | `#b86a3c` | `#ffe066` | `#ff6b4a` |
| Fosa Volcánica | `#4c2535` | `#ff5a3c` | `#ffb347` |

### 4.4 Interfaz
Títulos con serifa clásica (prototipo: *Cinzel*), textos redondeados y legibles (prototipo: *Nunito*).

---

## 5. Audio 💡 Propuesta
- **Música** ambiental y emotiva al explorar; percusión tribal que crece en combate. Instrumentos orgánicos.
- **El humano:** cuando está cerca, la música natural **se calla**. Silencio, fuego crepitando, pasos.
- **La charca inicial:** solo sonido amortiguado, como bajo el agua, hasta que llega el rayo.

---

## 6. Tecnología

### 6.1 Plataforma ✅ Decidido
- **Motor:** Unity con **URP** (luces, bloom, post-procesado).
- **Modelos:** Blender (el autor lo maneja a nivel básico/intermedio). Claude puede ayudar con scripts de Python para Blender.
- **Prototipo web** (`primordia/`, Three.js): laboratorio para probar ideas rápido.

### 6.2 La criatura modular
El prototipo construye la criatura por código desde un **genoma** (`primordia/js/creature.js`): cuerpo en cadena (la cola ondula sola), patas con **IK** y pasos procedurales, partes que aparecen según el genoma.

💡 **En Unity:** esqueleto base (Blender) + **piezas modulares** (alas, garras, cuernos, órganos eléctricos…) que se adjuntan a huesos según el genoma. Patas con IK (*Animation Rigging*).

### 6.3 Sistemas a construir en Unity
| Sistema | Qué hace |
|---|---|
| `PlayerController` | movimiento, mordida, dash, apuntado |
| `Genome` + `CreatureBuilder` | construye y actualiza el cuerpo |
| `AbilitySystem` | habilidades de combate y exploración (sección 3.2) |
| `ScentVision` | vista de olfato (post-proceso: negro + siluetas de colores) |
| `MutationDatabase` | mutaciones como ScriptableObjects |
| `StatsSystem` | stats con modificadores |
| `EnemyAI` | estados: perseguir, avisar, atacar, recuperarse |
| `DialogueSystem` | conversaciones con especies (testimonios) |
| `NarrativeManager` | historia, pistas, escenas |
| `CameraRig` | cámara isométrica, seguimiento, sacudida, transparencia de objetos |
| `SaveSystem` | guardar progreso (es aventura, no roguelike) |

### 6.4 Carpetas sugeridas (Unity)
```
Assets/
  _Primordia/
    Art/        (Models, Textures, Materials, Shaders, VFX)
    Audio/
    Prefabs/    (Creature, Enemies, Props)
    Scenes/
    Scripts/    (Player, Creature, Abilities, Enemies, Dialogue, Narrative, UI, Core)
    Data/       (Mutations, Abilities, Species, Dialogues — ScriptableObjects)
```

---

## 7. Plan de trabajo

| Paso | Dónde | Qué | Listo cuando… |
|---|---|---|---|
| 1 | — | Documento de diseño | ✅ este archivo |
| 2 | PC | Proyecto Unity "Primordia" (URP) + Claude Code abierto en esa carpeta | Abre y tiene la estructura de carpetas |
| 3 | PC | **Prueba de estilo:** una escena con niebla, brillo, partículas y bioluminiscencia | El autor dice "esto es Primordia" |
| 4 | PC + Blender | **La criatura:** lagarto con esqueleto; movimiento, mordida, dash | Controlarlo se siente bien |
| 5 | PC | **El inicio (vertical slice):** la charca, el rayo, la vista de olfato, los ojos, el primer encuentro con el ornitorrinco y la primera víctima | 10–15 minutos jugables con la calidad final |
| 6+ | PC | Biomas uno por uno: especie víctima, testimonio, habilidad nueva, enemigos. Luego el final | — |

**Regla de oro:** no avanzar al siguiente paso hasta que el anterior se vea y se sienta bien.

---

## 8. Decisiones pendientes
- [ ] Especies víctimas definitivas y, con ellas, los biomas (cuántos: se sugieren 4–6).
- [ ] Papel exacto del ornitorrinco (mentor/guardián anterior, compañero o narrador).
- [ ] ¿El jugador elige una línea de evolución o evoluciona en todas?
- [ ] Qué pasa justo después del rayo final, y el/los final(es).
- [ ] Nombre del personaje jugable.
- [ ] ¿Se ve al Apex de lejos antes del final (una sombra con fuego)?
- [ ] Plataforma de lanzamiento (PC/Steam, consolas, celular).

---

## 10. Jefes

> Las fichas completas de cada jefe viven en el proyecto Unity (`ArteFuente/Criaturas/<zona>/Jefe_*/FICHA.md`). Aquí solo está el resumen y lo diseñado en sesiones desde el celular.

**Regla de los jefes:** todo ataque se avisa antes. La pelea se gana en las **ventanas de daño**, no a golpes seguidos. El jugador usa el **escenario** y las **habilidades de zonas anteriores**.

### 10.1 Pantano de Commentry: Orthacanthus eléctrico ✅ Decidido (ya en Unity)
- Tiburón de agua dulce de cuerpo larguísimo, celeste, con silueta luminosa en la superficie.
- Estados: Acecho, Cargando, Atacando, Descargado, Varado, Tormenta, Final, Comido.
- Ataques: Anillo eléctrico, Cerco, Embestida, Asalto a la isla. Sus ataques dejan un rastro por el que corre una chispa.
- Solo la **cabeza** recibe daño, y solo en las ventanas (descargado y varado). Cada golpe lo hace nadar un 5 % más rápido.
- Recompensa: **Mordida eléctrica** y **Chispazo**.
- Pendiente: pulir el combate (siguiente tarea en Unity).

### 10.2 Remanso de Lagoa Santa: Toxodon 💡 Propuesta (diseñado en dic 2026)
Fauna nativa documentada en las cuevas de Lagoa Santa (Lund): *Smilodon populator*, *Arctotherium brasiliense*, *Protocyon*, *Eremotherium*, *Notiomastodon*, *Toxodon*, *Macrauchenia/Xenorhinotherium*, *Glossotherium*, glyptodontes (*Hoplophorus*, *Panochthus*), *Holmesina/Pampatherium*, caballos (*Hippidion*), llamas (*Palaeolama*), capibaras. Descartados por no ser de la zona: Doedicurus (Argentina), Entelodonte, Uintatherium, Elasmotherium.

**Contexto:** el Apex **desvió el río con piedras**: la presa es la primera pista clara de que algo construye. El Toxodon defiende la última agua; no es malvado. La arena es un **cauce seco y lodoso**, con una presa de piedras al fondo, peces muertos y huesos ordenados en montones.

**Mecánica central: guiar la embestida.** Siempre carga contra donde estabas. El jugador esquiva para que termine en algo que lo castigue:
| Dónde termina la embestida | Resultado |
|---|---|
| Lodo hondo | **Atascado** ~4 s (ventana grande) |
| Roca de la presa | Se estrella y queda **aturdido** ~2.5 s; la roca se rompe |
| Charco + Chispazo | **Paralizado** ~2 s |
| Terreno firme vacío | Se recupera rápido, no pasa nada |

**Terreno:**
- Barro firme: normal. Lodo hondo: **-40 % de velocidad** al jugador y dash a la mitad; también acorta y frena la carga del jefe. Charcos: conducen el Chispazo.
- Las pezuñas del jefe **remueven** el terreno firme y lo convierten en lodo.

**Reglas:** aviso de ~0.9 s (pata que raspa, cabeza baja, línea en el suelo). Frente dura: los golpes de frente rebotan, solo recibe daño por costados y cola, y todo el cuerpo cuando está atascado o aturdido. Esquivar con dash justo al llegar da cámara lenta y deja la espalda abierta.

**Ataques:** Embestida simple · Triple embestida (cada vez más rápida) · Falsa (frena y barre con la cabeza) · Pisotón (anillos de lodo, se esquivan con dash).

**Fases (el río se seca):**
1. **Lodazal (100–60 %):** mucho lodo, más lento. Embestida simple y pisotón.
2. **Se seca (60–30 %):** menos lodo, más rápido. Aparece la triple embestida.
3. **Cauce seco (30–0 %):** casi todo firme; dependen de las rocas de la presa. Aparece la falsa.

**Final:** el jugador lo coloca entre él y la presa; su última embestida **rompe la presa**, el agua vuelve, los capibaras regresan y el Toxodon se retira.
**Recompensa:** 🪨 **Embestida pesada** (rompe muros) y camino a la siguiente zona.

**A probar en Unity (valores iniciales, no definitivos):** carga ~11 m/s contra 6.2 del jugador; duración de las ventanas; si 3 fases son demasiadas.

### 10.3 Ideas guardadas para otros jefes 💡
- **Smilodon populator:** emboscadas desde cuevas y pastos altos; rápido y frágil.
- **Eremotherium:** perezoso gigante que barre con garras y arranca árboles. Recompensa: garras para trepar.
- **Notiomastodon:** jefe "montaña", lento, con temblores que avisan; pisotón con onda de choque.
- **Vampiro gigante (Desmodus draculae):** cueva a oscuras, colonia con reina. Recompensa: ecolocalización. (Falta confirmar que viviera en Lagoa Santa.)
- Jefe emblemático por zona: el jugador quiere que cada jefe tenga una silueta reconocible (como el Orthacanthus).

### 10.4 Mapa de zonas (según carpetas del proyecto Unity) ⚠️ Por confirmar
Charca de Fram · Ciénaga de Commentry · Remanso de Lagoa Santa (centro) · Bosque de Luján · Pampa de Santa Cruz · Valle de Doggerland · Tundra de Beringia · Mar bajo tierra de Gogo · Costa de Sahul. Solo Commentry tiene su ficha completa; las demás se deducen de los nombres.

---

## 9. Registro de cambios
- **1.1 (dic 2026):** cambio de género a **aventura de acción**. Inicio en la charca con el rayo, vista de olfato y ojos tempranos. Víctimas que describen al Apex como lo imaginan. Revelación final con sombra y rayo. Continente aislado (sin portales ni magia). El Apex llegó de afuera. Habilidades basadas en animales reales. El ornitorrinco como personaje importante. Víctimas prehistóricas sin dinosaurios.
- **1.0 (nov 2026):** primera versión.
- **1.2 (dic 2026):** nueva sección 10 (Jefes): resumen del Orthacanthus, diseño del Toxodon del Remanso con su mecánica de embestida guiada y lodo, fauna nativa de Lagoa Santa, ideas de otros jefes y mapa de zonas del proyecto Unity.
