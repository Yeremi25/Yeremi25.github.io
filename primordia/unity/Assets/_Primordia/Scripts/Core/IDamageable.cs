using UnityEngine;

namespace Primordia
{
    /// <summary>Todo lo que puede recibir daño (enemigos, el jugador, objetos rompibles).</summary>
    public interface IDamageable
    {
        bool IsAlive { get; }
        /// <summary>Devuelve true si el golpe lo mató.</summary>
        bool TakeDamage(float amount, Vector3 direction, float knockback, bool isCrit);
        Transform transform { get; }
    }
}
