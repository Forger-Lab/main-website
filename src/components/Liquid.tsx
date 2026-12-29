/**
 * Brand-gradient "water" that fills its nearest `.liquid-host` ancestor from
 * the bottom when that host is hovered or keyboard-focused. The parent of
 * <Liquid /> must be position: relative (or similar) and clip its overflow;
 * styles live in globals.css under "Liquid fill".
 */
export default function Liquid() {
  return (
    <span className="liquid" aria-hidden="true">
      <span className="liquid__back" />
      <span className="liquid__front" />
    </span>
  );
}
