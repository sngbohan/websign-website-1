/**
 * Liquid Metal Button (Shader-Metall mit 3D-Tiefe, Ripple und Druck-Zustand).
 *
 * Websign-Anpassungen gegenüber der Vorlage (alles andere ist unverändert):
 *  - `width`, `height` und `fontSize` machen die Größe wählbar (Standard wie in der Vorlage: 142 × 46, 14 px).
 *    Außenrand der Metallkante bleibt 2 px, der schwarze Kern ist entsprechend 4 px kleiner.
 *  - Bei „Bewegung reduzieren“ steht das Metall still (Geschwindigkeit 0) und reagiert nicht auf Hover.
 *  - `textColor` färbt Text und Icon passend zur Stelle (Standard: #666666 wie in der Vorlage).
 *  - `icon` ersetzt das Sparkles-Icon im Icon-Modus durch ein eigenes Element.
 *  - `target`: Sitzt der Knopf auf einem schon vorhandenen <button>/<a> der Seite, übernimmt dieser Zeiger,
 *    Fokus und Klick (Tastatur, aria-Zustände, Deaktivierung bleiben also erhalten). Die Komponente zeichnet dann nur
 *    das Metall und lauscht an `target` auf Hover, Drücken und Klick.
 *  - `onFailed` meldet, falls der Shader nicht starten kann (z. B. kein WebGL), damit die Seite ihren schlichten Knopf behält.
 *  - Touch-Geräte (iPad, Handy): Das Metall läuft weiter, aber ohne Rot-Blau-Säume (sie erschienen auf Retina-Displays
 *    als lila Linien) und ohne Hover-Tempo: Ein Tipp löst dort mouseenter ohne mouseleave aus, der Shader lief danach
 *    dauerhaft schnell. Der kurze Schub beim Antippen bleibt, danach geht es zurück aufs Grundtempo 0,6.
 */
import { liquidMetalFragmentShader, ShaderMount } from "@paper-design/shaders";
import { Sparkles } from "lucide-react";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";

export interface LiquidMetalButtonProps {
  label?: string;
  onClick?: () => void;
  viewMode?: "text" | "icon";
  /** Breite in px. Standard: 142 (Text) bzw. 46 (Icon). */
  width?: number;
  /** Höhe in px. Standard: 46. */
  height?: number;
  /** Schriftgröße in px. Standard: 14. */
  fontSize?: number;
  /** Farbe für Text und Icon. Standard: #666666. */
  textColor?: string;
  /** Leuchten um Text und Icon, als "r, g, b" (z. B. "150, 185, 255"). Ohne Angabe: nur der dunkle Schatten der Vorlage. */
  textGlow?: string;
  /** Eigenes Icon für viewMode="icon" (Standard: Sparkles). */
  icon?: React.ReactNode;
  /** Vorhandenes Element, das die Eingaben übernimmt; dann rendert die Komponente selbst keinen <button>. */
  target?: HTMLElement | null;
  /** Verlauf des Kerns, oben und unten. Standard: #202020 → #000000. */
  coreFrom?: string;
  coreTo?: string;
  /** Wird aufgerufen, wenn der Shader nicht gestartet werden konnte. */
  onFailed?: () => void;
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const touchDevice = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(hover: none), (pointer: coarse)").matches;
/** Kein Hover-Tempo: bei „Bewegung reduzieren“ (Metall steht ohnehin) und auf Touch-Geräten (kein echtes Hover) */
const noHoverSpeed = () => reducedMotion() || touchDevice();

/**
 * Gibt einen ShaderMount frei: Animationsschleife, Beobachter, GPU-Ressourcen und den WebGL-Kontext.
 * Die Vorlage rief hier `destroy()` auf. Das gibt es in @paper-design/shaders nicht (die Methode heißt `dispose()`),
 * der Aufruf lief also nie, und jeder ausgehängte Knopf behielt seinen WebGL-Kontext samt Schleife. Beim Hoch- und
 * Runterscrollen häuften sich die Kontexte, bis der Browser die ältesten kappte (auch die von Hero-Logo, 3D-Logo, Karussell).
 */
const releaseShader = (mount: { dispose?: () => void; destroy?: () => void } | null) => {
  if (!mount) return;
  try {
    (mount.dispose ?? mount.destroy)?.call(mount);
  } catch {
    /* schon freigegeben */
  }
};

export function LiquidMetalButton({
  label = "Get Started",
  onClick,
  viewMode = "text",
  width,
  height = 46,
  fontSize = 14,
  textColor = "#666666",
  textGlow,
  coreFrom = "#202020",
  coreTo = "#000000",
  icon,
  target,
  onFailed,
}: LiquidMetalButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<
    Array<{ x: number; y: number; id: number }>
  >([]);
  const shaderRef = useRef<HTMLDivElement>(null);
  // biome-ignore lint/suspicious/noExplicitAny: External library without types
  const shaderMount = useRef<any>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rippleId = useRef(0);
  const hoveredRef = useRef(false);
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;

  const dimensions = useMemo(() => {
    const w = viewMode === "icon" ? height : (width ?? 142);
    return {
      width: w,
      height,
      innerWidth: w - 4,
      innerHeight: height - 4,
      shaderWidth: w,
      shaderHeight: height,
    };
  }, [viewMode, width, height]);

  useEffect(() => {
    const styleId = "shader-canvas-style-exploded";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        .shader-container-exploded canvas {
          width: 100% !important;
          height: 100% !important;
          display: block !important;
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          border-radius: 100px !important;
        }
        @keyframes ripple-animation {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 0.6;
          }
          100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

    try {
      if (shaderRef.current) {
        releaseShader(shaderMount.current);

        shaderMount.current = new ShaderMount(
          shaderRef.current,
          liquidMetalFragmentShader,
          {
            u_repetition: 4,
            u_softness: 0.5,
            u_shiftRed: touchDevice() ? 0 : 0.3,
            u_shiftBlue: touchDevice() ? 0 : 0.3,
            u_distortion: 0,
            u_contour: 0,
            u_angle: 45,
            u_scale: 8,
            u_shape: 1,
            u_offsetX: 0.1,
            u_offsetY: -0.1,
          },
          undefined,
          reducedMotion() ? 0 : 0.6,
        );
      }
    } catch (error) {
      console.error("[Websign Metall-Button] Shader konnte nicht starten:", error);
      onFailed?.();
    }

    return () => {
      releaseShader(shaderMount.current);
      shaderMount.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleMouseEnter = () => {
    hoveredRef.current = true;
    setIsHovered(true);
    if (!noHoverSpeed()) shaderMount.current?.setSpeed?.(1);
  };

  const handleMouseLeave = () => {
    hoveredRef.current = false;
    setIsHovered(false);
    setIsPressed(false);
    if (!noHoverSpeed()) shaderMount.current?.setSpeed?.(0.6);
  };

  const handleClick = (e: { clientX: number; clientY: number; detail: number }) => {
    if (shaderMount.current?.setSpeed && !reducedMotion()) {
      shaderMount.current.setSpeed(2.4);
      setTimeout(() => {
        if (hoveredRef.current && !touchDevice()) {
          shaderMount.current?.setSpeed?.(1);
        } else {
          shaderMount.current?.setSpeed?.(0.6);
        }
      }, 300);
    }

    const rippleHost = target ?? buttonRef.current;
    if (rippleHost && !reducedMotion()) {
      const rect = rippleHost.getBoundingClientRect();
      // Tastatur-Klicks haben keine Zeigerposition: dann von der Mitte aus.
      const x = e.detail === 0 ? rect.width / 2 : e.clientX - rect.left;
      const y = e.detail === 0 ? rect.height / 2 : e.clientY - rect.top;
      const ripple = { x, y, id: rippleId.current++ };

      setRipples((prev) => [...prev, ripple]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
      }, 600);
    }

    onClickRef.current?.();
  };

  // Mit `target`: Zeiger- und Klick-Ereignisse kommen vom vorhandenen Element.
  const handlersRef = useRef({ handleMouseEnter, handleMouseLeave, handleClick });
  handlersRef.current = { handleMouseEnter, handleMouseLeave, handleClick };
  useEffect(() => {
    if (!target) return;
    const enter = () => handlersRef.current.handleMouseEnter();
    const leave = () => handlersRef.current.handleMouseLeave();
    const down = () => setIsPressed(true);
    const up = () => setIsPressed(false);
    const click = (e: MouseEvent) => handlersRef.current.handleClick(e);
    target.addEventListener("mouseenter", enter);
    target.addEventListener("mouseleave", leave);
    target.addEventListener("mousedown", down);
    target.addEventListener("mouseup", up);
    target.addEventListener("click", click);
    return () => {
      target.removeEventListener("mouseenter", enter);
      target.removeEventListener("mouseleave", leave);
      target.removeEventListener("mousedown", down);
      target.removeEventListener("mouseup", up);
      target.removeEventListener("click", click);
    };
  }, [target]);

  return (
    <div className="relative inline-block">
      <div
        style={{
          perspective: "1000px",
          perspectiveOrigin: "50% 50%",
        }}
      >
        <div
          style={{
            position: "relative",
            width: `${dimensions.width}px`,
            height: `${dimensions.height}px`,
            transformStyle: "preserve-3d",
            transition:
              "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",
            transform: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              transformStyle: "preserve-3d",
              transition:
                "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, gap 0.4s ease",
              transform: "translateZ(20px)",
              zIndex: 30,
              pointerEvents: "none",
            }}
          >
            {viewMode === "icon" && (
              (icon ?? <Sparkles
                size={16}
                style={{
                  color: textColor,
                  filter: textGlow ? `drop-shadow(0 0 3px rgba(${textGlow}, 0.9)) drop-shadow(0 0 9px rgba(${textGlow}, 0.55))` : "drop-shadow(0px 1px 2px rgba(0, 0, 0, 0.5))",
                  transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  transform: "scale(1)",
                }}
              />)
            )}
            {viewMode === "text" && (
              <span
                style={{
                  fontSize: `${fontSize}px`,
                  color: textColor,
                  fontWeight: 400,
                  textShadow: textGlow ? `0 0 6px rgba(${textGlow}, 0.8), 0 0 16px rgba(${textGlow}, 0.5), 0 0 30px rgba(${textGlow}, 0.25)` : "0px 1px 2px rgba(0, 0, 0, 0.5)",
                  transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  transform: "scale(1)",
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </span>
            )}
          </div>

          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transformStyle: "preserve-3d",
              transition:
                "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",
              transform: `translateZ(10px) ${isPressed ? "translateY(1px) scale(0.98)" : "translateY(0) scale(1)"}`,
              zIndex: 20,
            }}
          >
            <div
              style={{
                width: `${dimensions.innerWidth}px`,
                height: `${dimensions.innerHeight}px`,
                margin: "2px",
                borderRadius: "100px",
                background: `linear-gradient(180deg, ${coreFrom} 0%, ${coreTo} 100%)`,
                boxShadow: isPressed
                  ? "inset 0px 2px 4px rgba(0, 0, 0, 0.4), inset 0px 1px 2px rgba(0, 0, 0, 0.3)"
                  : "none",
                transition:
                  "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          </div>

          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transformStyle: "preserve-3d",
              transition:
                "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",
              transform: `translateZ(0px) ${isPressed ? "translateY(1px) scale(0.98)" : "translateY(0) scale(1)"}`,
              zIndex: 10,
            }}
          >
            <div
              style={{
                height: `${dimensions.height}px`,
                width: `${dimensions.width}px`,
                borderRadius: "100px",
                boxShadow: isPressed
                  ? "0px 0px 0px 1px rgba(0, 0, 0, 0.5), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)"
                  : isHovered
                    ? "0px 0px 0px 1px rgba(0, 0, 0, 0.4), 0px 12px 6px 0px rgba(0, 0, 0, 0.05), 0px 8px 5px 0px rgba(0, 0, 0, 0.1), 0px 4px 4px 0px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.2)"
                    : "0px 0px 0px 1px rgba(0, 0, 0, 0.3), 0px 36px 14px 0px rgba(0, 0, 0, 0.02), 0px 20px 12px 0px rgba(0, 0, 0, 0.08), 0px 9px 9px 0px rgba(0, 0, 0, 0.12), 0px 2px 5px 0px rgba(0, 0, 0, 0.15)",
                transition:
                  "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                background: "rgb(0 0 0 / 0)",
              }}
            >
              <div
                ref={shaderRef}
                className="shader-container-exploded"
                style={{
                  borderRadius: "100px",
                  overflow: "hidden",
                  position: "relative",
                  width: `${dimensions.shaderWidth}px`,
                  maxWidth: `${dimensions.shaderWidth}px`,
                  height: `${dimensions.shaderHeight}px`,
                  transition: "width 0.4s ease, height 0.4s ease",
                }}
              />
            </div>
          </div>

          {target ? (
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: `${dimensions.width}px`,
                height: `${dimensions.height}px`,
                zIndex: 40,
                pointerEvents: "none",
                overflow: "hidden",
                borderRadius: "100px",
                transform: "translateZ(25px)",
              }}
            >
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                style={{
                  position: "absolute",
                  left: `${ripple.x}px`,
                  top: `${ripple.y}px`,
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 70%)",
                  pointerEvents: "none",
                  animation: "ripple-animation 0.6s ease-out",
                }}
              />
            ))}
            </div>
          ) : (
          <button
            ref={buttonRef}
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDown={() => setIsPressed(true)}
            onMouseUp={() => setIsPressed(false)}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              background: "transparent",
              border: "none",
              cursor: "pointer",
              outline: "none",
              zIndex: 40,
              transformStyle: "preserve-3d",
              transform: "translateZ(25px)",
              transition:
                "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",
              overflow: "hidden",
              borderRadius: "100px",
            }}
            aria-label={label}
          >
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                style={{
                  position: "absolute",
                  left: `${ripple.x}px`,
                  top: `${ripple.y}px`,
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 70%)",
                  pointerEvents: "none",
                  animation: "ripple-animation 0.6s ease-out",
                }}
              />
            ))}
          </button>
          )}
        </div>
      </div>
    </div>
  );
}
