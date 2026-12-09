using UnityEngine;

namespace Primordia
{
    /// <summary>
    /// Muñeco de prueba para sentir la mordida: recibe daño, sale empujado,
    /// parpadea y reaparece. Necesita un Collider y un Rigidbody (sin gravedad está bien).
    /// </summary>
    [RequireComponent(typeof(Rigidbody))]
    public class TrainingDummy : MonoBehaviour, IDamageable
    {
        [SerializeField] float maxHp = 60f;
        [SerializeField] float respawnTime = 2f;
        [SerializeField] Renderer body;
        [SerializeField] Color flashColor = new Color(1f, 0.85f, 0.4f);
        [SerializeField] Color critColor = new Color(1f, 0.35f, 0.2f);

        public bool IsAlive => hp > 0f;

        float hp, flashT, deadT;
        Rigidbody rb;
        Vector3 home;
        MaterialPropertyBlock mpb;
        static readonly int EmissionId = Shader.PropertyToID("_EmissionColor");
        static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
        Color baseColor = Color.white;
        Color lastFlash;

        void Awake()
        {
            rb = GetComponent<Rigidbody>();
            rb.constraints = RigidbodyConstraints.FreezeRotation | RigidbodyConstraints.FreezePositionY;
            rb.linearDamping = 6f;
            home = transform.position;
            hp = maxHp;
            mpb = new MaterialPropertyBlock();
            if (body && body.sharedMaterial && body.sharedMaterial.HasProperty(BaseColorId))
                baseColor = body.sharedMaterial.GetColor(BaseColorId);
        }

        public bool TakeDamage(float amount, Vector3 direction, float knockback, bool isCrit)
        {
            if (!IsAlive) return false;
            hp -= amount;
            rb.AddForce(direction * knockback, ForceMode.VelocityChange);
            flashT = 0.12f;
            lastFlash = isCrit ? critColor : flashColor;
            Debug.Log($"{name}: -{amount}{(isCrit ? " ¡CRÍTICO!" : "")}  (vida {Mathf.Max(0, hp)}/{maxHp})");
            if (hp <= 0f)
            {
                deadT = respawnTime;
                GameFeel.AddShake(0.18f);
                if (body) body.enabled = false;
                return true;
            }
            return false;
        }

        void Update()
        {
            if (!IsAlive)
            {
                deadT -= Time.deltaTime;
                if (deadT <= 0f)
                {
                    hp = maxHp;
                    rb.linearVelocity = Vector3.zero;
                    transform.position = home;
                    if (body) body.enabled = true;
                }
                return;
            }

            if (!body) return;
            flashT -= Time.unscaledDeltaTime;
            body.GetPropertyBlock(mpb);
            bool flashing = flashT > 0f;
            mpb.SetColor(BaseColorId, flashing ? lastFlash : baseColor);
            mpb.SetColor(EmissionId, flashing ? lastFlash * 2f : Color.black);
            body.SetPropertyBlock(mpb);
        }
    }
}
