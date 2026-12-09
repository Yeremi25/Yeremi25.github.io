using System.Collections;
using UnityEngine;

namespace Primordia
{
    /// <summary>
    /// "Jugo" del combate: congelamiento breve (hit-stop) y sacudida de cámara.
    /// Ponerlo en un objeto vacío de la escena llamado "GameFeel".
    /// </summary>
    public class GameFeel : MonoBehaviour
    {
        public static GameFeel Instance { get; private set; }

        /// <summary>Intensidad actual de la sacudida (la lee CameraRig).</summary>
        public float Shake { get; private set; }
        [SerializeField] float shakeDecay = 1.8f;

        float hitStopUntil;
        Coroutine hitStopRoutine;

        void Awake()
        {
            Instance = this;
            Time.timeScale = 1f;
        }

        void Update()
        {
            Shake = Mathf.Max(0f, Shake - shakeDecay * Time.unscaledDeltaTime);
        }

        public static void AddShake(float amount)
        {
            if (Instance) Instance.Shake = Mathf.Max(Instance.Shake, amount);
        }

        public static void HitStop(float seconds)
        {
            if (!Instance || seconds <= 0f) return;
            Instance.hitStopUntil = Mathf.Max(Instance.hitStopUntil, Time.unscaledTime + seconds);
            if (Instance.hitStopRoutine == null)
                Instance.hitStopRoutine = Instance.StartCoroutine(Instance.HitStopRoutine());
        }

        IEnumerator HitStopRoutine()
        {
            Time.timeScale = 0.0001f;
            while (Time.unscaledTime < hitStopUntil) yield return null;
            Time.timeScale = 1f;
            hitStopRoutine = null;
        }
    }
}
