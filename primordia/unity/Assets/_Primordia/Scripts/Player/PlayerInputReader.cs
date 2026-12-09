using UnityEngine;
using UnityEngine.InputSystem;

namespace Primordia
{
    /// <summary>
    /// Lee teclado+ratón y mando con el Input System (paquete com.unity.inputsystem).
    /// Las acciones se crean por código: no hace falta un asset .inputactions.
    /// PC: WASD mover · clic izq./J morder (mantener = continuo) · Espacio/Shift/clic der./K dash.
    /// Mando: stick izq. mover · botón Oeste (X/□) morder · botón Sur (A/✕) dash.
    /// </summary>
    public class PlayerInputReader : MonoBehaviour
    {
        public Vector2 Move { get; private set; }
        public bool AttackHeld { get; private set; }
        public bool UsingMouse { get; private set; }
        public Vector2 PointerScreen { get; private set; }

        bool attackPressed, dashPressed;
        InputAction move, attack, dash, point;

        void Awake()
        {
            move = new InputAction("Move", InputActionType.Value);
            move.AddCompositeBinding("2DVector")
                .With("Up", "<Keyboard>/w").With("Down", "<Keyboard>/s")
                .With("Left", "<Keyboard>/a").With("Right", "<Keyboard>/d");
            move.AddCompositeBinding("2DVector")
                .With("Up", "<Keyboard>/upArrow").With("Down", "<Keyboard>/downArrow")
                .With("Left", "<Keyboard>/leftArrow").With("Right", "<Keyboard>/rightArrow");
            move.AddBinding("<Gamepad>/leftStick");

            attack = new InputAction("Attack", InputActionType.Button);
            attack.AddBinding("<Mouse>/leftButton");
            attack.AddBinding("<Keyboard>/j");
            attack.AddBinding("<Gamepad>/buttonWest");

            dash = new InputAction("Dash", InputActionType.Button);
            dash.AddBinding("<Keyboard>/space");
            dash.AddBinding("<Keyboard>/leftShift");
            dash.AddBinding("<Keyboard>/k");
            dash.AddBinding("<Mouse>/rightButton");
            dash.AddBinding("<Gamepad>/buttonSouth");

            point = new InputAction("Point", InputActionType.Value, "<Mouse>/position");

            attack.performed += ctx =>
            {
                attackPressed = true;
                UsingMouse = ctx.control.device is Mouse;
            };
            dash.performed += _ => dashPressed = true;
        }

        void OnEnable() { move.Enable(); attack.Enable(); dash.Enable(); point.Enable(); }
        void OnDisable() { move.Disable(); attack.Disable(); dash.Disable(); point.Disable(); }

        void Update()
        {
            Move = Vector2.ClampMagnitude(move.ReadValue<Vector2>(), 1f);
            AttackHeld = attack.IsPressed();
            PointerScreen = point.ReadValue<Vector2>();

            // Si se mueve el ratón, apuntamos con él; si se usa el mando, apuntado automático.
            if (Mouse.current != null && Mouse.current.delta.ReadValue().sqrMagnitude > 4f) UsingMouse = true;
            if (Gamepad.current != null && Gamepad.current.leftStick.ReadValue().sqrMagnitude > 0.04f) UsingMouse = false;
        }

        /// <summary>Devuelve true una sola vez por pulsación.</summary>
        public bool ConsumeAttack() { bool v = attackPressed; attackPressed = false; return v; }
        public bool ConsumeDash() { bool v = dashPressed; dashPressed = false; return v; }
    }
}
