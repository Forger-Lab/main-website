export default function SuccessCheck({
  size = 56,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className ? `success-check ${className}` : "success-check"}
      viewBox="0 0 52 52"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <circle className="success-check-bg" cx="26" cy="26" r="24" />
      <circle className="success-check-ring" cx="26" cy="26" r="23" />
      <path className="success-check-tick" d="M15.5 26.8 L22.6 33.8 L36.8 19.2" />
    </svg>
  );
}
