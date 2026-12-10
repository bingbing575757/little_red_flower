export default function Flower({ size = 24, className = "", color = "#E5484D" }: { size?: number; className?: string; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden>
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="50" cy="26" rx="17" ry="25" fill={color} transform={`rotate(${r} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="15" fill="#FFC857" />
      <circle cx="46" cy="46" r="4" fill="#FFE29A" />
    </svg>
  );
}
