using UnityEngine;

namespace Primordia
{
    /// <summary>
    /// Movimiento, mordida en arco, dash con invulnerabilidad y apuntado.
    /// Necesita: CharacterController + PlayerInputReader en el mismo objeto,
    /// y un asset PlayerStats asignado.
    /// </summary>
    [RequireComponent(typeof(CharacterController), typeof(PlayerInputReader))]
    public class PlayerController : MonoBehaviour, IDamageable
    {
        [SerializeField] PlayerStats stats;
        [Tooltip("Capas donde están los enemigos (para la mordida y el auto-apuntado)")]
        [SerializeField] LayerMask enemyMask = ~0;
        [SerializeField] float gravity = -25f;

        [Header("Opcional")]
        [Tooltip("Partículas del arco de la mordida")]
        [SerializeField] ParticleSystem biteFx;
        [Tooltip("Animator con triggers 'Bite' y 'Dash' y float 'Speed'")]
        [SerializeField] Animator animator;

        public float Hp { get; private set; }
        public float MaxHp => stats.maxHp;
        public bool IsAlive => Hp > 0f;
        public bool IsDashing => dashT > 0f;
        /// <summary>0..1, cuánto falta para poder hacer dash (para la interfaz).</summary>
        public float DashReady => stats.dashCooldown <= 0f ? 1f : Mathf.Clamp01(1f - dashCd / stats.dashCooldown);
        /// <summary>Punto al que apunta el ratón (lo usa la cámara para el adelanto).</summary>
        public Vector3 AimPoint { get; private set; }
        public bool UsingMouse => input.UsingMouse;

        CharacterController cc;
        PlayerInputReader input;
        Camera cam;

        Vector3 velocity;
        float verticalVel;
        float atkCd, dashCd, dashT, invuln, attackAnimT;
        Vector3 dashDir = Vector3.forward;
        readonly Collider[] hits = new Collider[32];

        void Awake()
        {
            cc = GetComponent<CharacterController>();
            input = GetComponent<PlayerInputReader>();
            cam = Camera.main;
            Hp = stats.maxHp;
        }

        void Update()
        {
            if (!IsAlive) return;
            float dt = Time.deltaTime;
            atkCd -= dt; dashCd -= dt; invuln -= dt; attackAnimT -= dt;

            Vector3 moveDir = CameraRelative(input.Move);
            UpdateAimPoint();

            if (input.ConsumeDash() && dashCd <= 0f && dashT <= 0f) StartDash(moveDir);

            Vector3 horizontal;
            if (dashT > 0f)
            {
                dashT -= dt;
                horizontal = dashDir * stats.dashSpeed;
                velocity = dashDir * stats.speed; // al salir del dash, conserva algo de inercia
            }
            else
            {
                float factor = attackAnimT > 0f ? stats.attackMoveFactor : 1f;
                Vector3 target = moveDir * stats.speed * factor;
                velocity = Vector3.Lerp(velocity, target, 1f - Mathf.Exp(-dt * stats.acceleration));
                horizontal = velocity;
            }

            verticalVel = cc.isGrounded ? -2f : verticalVel + gravity * dt;
            cc.Move((horizontal + Vector3.up * verticalVel) * dt);

            bool wantsAttack = input.ConsumeAttack() || input.AttackHeld;
            if (wantsAttack && atkCd <= 0f && dashT <= 0f) DoAttack(moveDir);

            // Girar hacia donde camina (no mientras muerde o hace dash)
            if (attackAnimT <= 0f && dashT <= 0f && moveDir.sqrMagnitude > 0.001f)
                FaceTowards(moveDir, stats.turnSpeed * dt);

            if (animator) animator.SetFloat("Speed", horizontal.magnitude);
        }

        // ---------- Movimiento ----------

        Vector3 CameraRelative(Vector2 v)
        {
            if (!cam) return new Vector3(v.x, 0f, v.y);
            Vector3 fwd = cam.transform.forward; fwd.y = 0f; fwd.Normalize();
            Vector3 right = cam.transform.right; right.y = 0f; right.Normalize();
            return Vector3.ClampMagnitude(fwd * v.y + right * v.x, 1f);
        }

        void FaceTowards(Vector3 dir, float t)
        {
            dir.y = 0f;
            if (dir.sqrMagnitude < 0.0001f) return;
            transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(dir), Mathf.Clamp01(t));
        }

        void UpdateAimPoint()
        {
            if (!cam) return;
            var plane = new Plane(Vector3.up, transform.position);
            Ray ray = cam.ScreenPointToRay(input.PointerScreen);
            if (plane.Raycast(ray, out float enter)) AimPoint = ray.GetPoint(enter);
        }

        Vector3 AimDirection(Vector3 moveDir)
        {
            if (input.UsingMouse)
            {
                Vector3 d = AimPoint - transform.position; d.y = 0f;
                if (d.sqrMagnitude > 0.01f) return d.normalized;
            }
            // Apuntado automático: el enemigo vivo más cercano dentro de 2.5x el alcance
            Transform best = null; float bestD = stats.range * 2.5f;
            int n = Physics.OverlapSphereNonAlloc(transform.position, bestD, hits, enemyMask);
            for (int i = 0; i < n; i++)
            {
                if (!hits[i].TryGetComponent(out IDamageable e) || !e.IsAlive || ReferenceEquals(e, this)) continue;
                float d = Vector3.Distance(transform.position, hits[i].transform.position);
                if (d < bestD) { bestD = d; best = hits[i].transform; }
            }
            if (best)
            {
                Vector3 d = best.position - transform.position; d.y = 0f;
                return d.normalized;
            }
            return moveDir.sqrMagnitude > 0.01f ? moveDir.normalized : transform.forward;
        }

        // ---------- Mordida ----------

        void DoAttack(Vector3 moveDir)
        {
            atkCd = stats.attackCooldown;
            attackAnimT = Mathf.Min(0.22f, stats.attackCooldown * 0.7f);

            Vector3 aim = AimDirection(moveDir);
            transform.rotation = Quaternion.LookRotation(aim);
            velocity += aim * stats.attackLunge;

            if (animator) animator.SetTrigger("Bite");
            if (biteFx) biteFx.Play();

            int hitCount = 0;
            float halfArc = stats.arcDegrees * 0.5f;
            int n = Physics.OverlapSphereNonAlloc(transform.position, stats.range + 1.5f, hits, enemyMask);
            for (int i = 0; i < n; i++)
            {
                if (!hits[i].TryGetComponent(out IDamageable e) || !e.IsAlive || ReferenceEquals(e, this)) continue;

                // Distancia al borde del collider, no al centro (los enemigos grandes se alcanzan antes)
                Vector3 closest = hits[i].ClosestPoint(transform.position);
                Vector3 to = closest - transform.position; to.y = 0f;
                float dist = to.magnitude;
                if (dist > stats.range) continue;
                if (dist > 0.5f && Vector3.Angle(aim, to) > halfArc) continue;

                bool crit = Random.value < stats.critChance;
                float dmg = Mathf.Round(stats.damage * (crit ? stats.critMultiplier : 1f));
                Vector3 dir = hits[i].transform.position - transform.position; dir.y = 0f;
                e.TakeDamage(dmg, dir.normalized, stats.knockback, crit);
                hitCount++;
            }

            if (hitCount > 0)
            {
                GameFeel.HitStop(stats.hitStopOnHit);
                GameFeel.AddShake(stats.shakeOnHit);
            }
        }

        // ---------- Dash ----------

        void StartDash(Vector3 moveDir)
        {
            dashDir = moveDir.sqrMagnitude > 0.01f ? moveDir.normalized : transform.forward;
            dashT = stats.dashTime;
            dashCd = stats.dashCooldown;
            invuln = Mathf.Max(invuln, stats.dashTime + 0.08f);
            transform.rotation = Quaternion.LookRotation(dashDir);
            if (animator) animator.SetTrigger("Dash");
        }

        // ---------- Recibir daño ----------

        public bool TakeDamage(float amount, Vector3 direction, float knockback, bool isCrit)
        {
            if (!IsAlive || invuln > 0f) return false;
            Hp -= Mathf.Max(1f, Mathf.Round(amount));
            invuln = stats.hurtInvuln;
            velocity += direction * knockback;
            GameFeel.HitStop(stats.hitStopOnHurt);
            GameFeel.AddShake(stats.shakeOnHurt);
            if (Hp <= 0f) { Hp = 0f; return true; }
            return false;
        }

        void OnDrawGizmosSelected()
        {
            if (!stats) return;
            Gizmos.color = new Color(1f, 0.6f, 0.2f, 0.6f);
            Vector3 p = transform.position;
            float half = stats.arcDegrees * 0.5f;
            Vector3 a = Quaternion.Euler(0, -half, 0) * transform.forward * stats.range;
            Vector3 b = Quaternion.Euler(0, half, 0) * transform.forward * stats.range;
            Gizmos.DrawLine(p, p + a);
            Gizmos.DrawLine(p, p + b);
            Gizmos.DrawWireSphere(p, stats.range);
        }
    }
}
