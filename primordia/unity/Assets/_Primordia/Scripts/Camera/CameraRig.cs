using UnityEngine;

namespace Primordia
{
    /// <summary>
    /// Cámara isométrica: sigue al jugador con suavidad, se adelanta un poco
    /// hacia donde apunta el ratón y tiembla con GameFeel.
    /// Ponerlo en la Main Camera. Ajustes del prototipo: offset (10.5, 16, 10.5), FOV 32.
    /// </summary>
    public class CameraRig : MonoBehaviour
    {
        [SerializeField] PlayerController target;
        [SerializeField] Vector3 offset = new Vector3(10.5f, 16f, 10.5f);
        [SerializeField] float fieldOfView = 32f;
        [SerializeField] float followSharpness = 6f;
        [Tooltip("Cuánto se adelanta hacia el punto de mira (0 = nada)")]
        [SerializeField] float leadAmount = 0.18f;
        [SerializeField] float maxLeadDistance = 6f;
        [SerializeField] float shakeStrength = 0.8f;
        [Tooltip("En pantallas verticales (celular) aleja la cámara")]
        [SerializeField] float maxPortraitZoom = 1.9f;

        Vector3 focus;
        Camera cam;

        void Awake()
        {
            cam = GetComponent<Camera>();
            if (cam) cam.fieldOfView = fieldOfView;
            if (target) focus = target.transform.position;
        }

        void LateUpdate()
        {
            if (!target) return;
            float dt = Time.unscaledDeltaTime; // la cámara sigue viva durante el hit-stop

            Vector3 lead = Vector3.zero;
            if (target.UsingMouse)
            {
                lead = target.AimPoint - target.transform.position; lead.y = 0f;
                lead = Vector3.ClampMagnitude(lead, maxLeadDistance) * leadAmount;
            }
            focus = Vector3.Lerp(focus, target.transform.position + lead, 1f - Mathf.Exp(-dt * followSharpness));

            float aspect = (float)Screen.width / Mathf.Max(1, Screen.height);
            float zoom = aspect < 1f ? Mathf.Min(maxPortraitZoom, 1f + (1f - aspect) * 1.2f) : 1f;

            float s = GameFeel.Instance ? GameFeel.Instance.Shake : 0f;
            float sh = s * s * shakeStrength;
            Vector3 shake = new Vector3(Random.value - 0.5f, Random.value - 0.5f, Random.value - 0.5f) * sh;

            transform.position = focus + offset * zoom + shake;
            transform.LookAt(focus);
        }
    }
}
