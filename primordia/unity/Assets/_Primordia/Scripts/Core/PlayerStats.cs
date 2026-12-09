using UnityEngine;

namespace Primordia
{
    /// <summary>
    /// Stats base de la criatura (valores del prototipo web, sección 3.5 del documento).
    /// Crear con: clic derecho en Project > Create > Primordia > Player Stats.
    /// </summary>
    [CreateAssetMenu(menuName = "Primordia/Player Stats", fileName = "PlayerStats")]
    public class PlayerStats : ScriptableObject
    {
        [Header("Vida")]
        public float maxHp = 100f;
        [Tooltip("Segundos invulnerable tras recibir daño")]
        public float hurtInvuln = 0.6f;

        [Header("Movimiento")]
        public float speed = 6.2f;
        [Tooltip("Qué tan rápido alcanza la velocidad deseada (más alto = más seco)")]
        public float acceleration = 14f;
        public float turnSpeed = 14f;
        [Range(0f, 1f), Tooltip("Velocidad mientras muerde")]
        public float attackMoveFactor = 0.45f;

        [Header("Mordida")]
        public float damage = 12f;
        public float range = 1.8f;
        [Tooltip("Ángulo total del arco de ataque, en grados")]
        public float arcDegrees = 100f;
        public float attackCooldown = 0.36f;
        [Range(0f, 1f)] public float critChance = 0.05f;
        public float critMultiplier = 1.8f;
        public float knockback = 5f;
        [Tooltip("Pequeño empujón hacia adelante al morder")]
        public float attackLunge = 3.5f;

        [Header("Dash")]
        public float dashTime = 0.17f;
        public float dashSpeed = 21f;
        public float dashCooldown = 0.85f;

        [Header("Sensación (game feel)")]
        public float hitStopOnHit = 0.05f;
        public float hitStopOnHurt = 0.06f;
        public float shakeOnHit = 0.18f;
        public float shakeOnHurt = 0.45f;
    }
}
