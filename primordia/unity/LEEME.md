# Primordia en Unity: scripts de la criatura (paso 4 del plan)

Scripts listos para copiar al proyecto Unity. Pasan a C# lo que ya se siente bien en el prototipo web: movimiento, mordida en arco, dash con invulnerabilidad, hit-stop y sacudida de cámara. Los valores son los mismos (sección 3.5 del documento de diseño).

> Todavía no se han compilado dentro de Unity. Si al pegarlos sale algún error en la consola, cópialo y lo arreglamos.

## Requisitos
- **Unity 6** con plantilla **Universal 3D (URP)**.
- Paquete **Input System**. Viene por defecto en Unity 6. Si Unity pregunta si quieres activar el backend nuevo, responde **Yes**.

## Instalación (unos 10 minutos)
1. Copia la carpeta `Assets/_Primordia/` dentro de la carpeta `Assets/` de tu proyecto.
2. **Stats:** en Project, clic derecho en `_Primordia/Data` → *Create → Primordia → Player Stats*.
3. **Escena de prueba:**
   - **Suelo:** un *Plane* con escala (5, 1, 5).
   - **Jugador:** una *Capsule* llamada `Player`. Quítale el *Capsule Collider* y agrégale `Character Controller`, `Player Input Reader` y `Player Controller`. Arrastra el asset de stats al campo *Stats*. Ponle un *Cube* pequeño de hijo, como "hocico", para ver hacia dónde mira.
   - **Muñecos:** 3 o 4 *Cylinders* con `Rigidbody` y `Training Dummy`. Arrastra su *Mesh Renderer* al campo *Body*. Crea una capa `Enemies`, asígnasela y elige esa capa en el campo *Enemy Mask* del jugador.
   - **GameFeel:** un objeto vacío llamado `GameFeel` con el script `Game Feel`.
   - **Cámara:** en *Main Camera*, agrega `Camera Rig` y arrastra el `Player` al campo *Target*.
4. Pulsa Play.

## Controles
- **PC:** WASD para moverte, clic izquierdo o J para morder (mantener = ataque continuo), Espacio, Shift, clic derecho o K para el dash.
- **Mando:** stick izquierdo para moverte, botón Oeste (X / □) para morder, botón Sur (A / ✕) para el dash. Con mando el apuntado es automático.

## Qué probar ("listo cuando… controlarlo se siente bien")
- [ ] El movimiento responde rápido pero no es robótico (`acceleration`).
- [ ] La mordida se siente con peso: congelamiento breve y temblor de cámara al acertar.
- [ ] El dash atraviesa ataques (eres invulnerable durante el dash).
- [ ] La cámara se adelanta un poco hacia el ratón sin marear.

Todo se ajusta en el asset **PlayerStats** sin tocar código, incluso en Play. Ojo: Unity no guarda los cambios hechos durante Play en componentes, pero en un asset ScriptableObject **sí se guardan**.

## Archivos
| Archivo | Qué hace |
|---|---|
| `Core/PlayerStats.cs` | Todos los números ajustables (ScriptableObject) |
| `Core/IDamageable.cs` | Interfaz común para todo lo que recibe daño |
| `Core/GameFeel.cs` | Hit-stop y sacudida de cámara |
| `Player/PlayerInputReader.cs` | Teclado, ratón y mando (Input System, sin asset) |
| `Player/PlayerController.cs` | Movimiento, mordida, dash, apuntado y daño recibido |
| `Camera/CameraRig.cs` | Cámara isométrica con adelanto y temblor |
| `Enemies/TrainingDummy.cs` | Muñeco de práctica que parpadea, sale empujado y reaparece |

## Siguiente
Cuando se sienta bien con la cápsula, pasamos al modelo del lagarto en Blender (esqueleto + IK en las patas) y a `Genome` + `CreatureBuilder`.
