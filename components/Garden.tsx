import Flower from "./Flower";

const COLORS = ["#E5484D", "#F4A5B0", "#FFB347", "#F28B82", "#E57CA0"];
const PER_FLOWER = 3; // 每收到 3 朵小红花，花园里长出 1 朵
const MAX_SHOWN = 24;

export default function Garden({ total }: { total: number }) {
  const count = Math.floor(total / PER_FLOWER);
  const shown = Math.min(count, MAX_SHOWN);
  const next = PER_FLOWER - (total % PER_FLOWER);
  return (
    <section className="card mb-6 px-5 py-4" aria-label="我的小花园">
      <h2 className="mb-2 font-display text-xl">我的小花园</h2>
      {count === 0 ? (
        <p className="py-3 text-sm text-mute">收到 {PER_FLOWER} 朵小红花，就会长出第一朵</p>
      ) : (
        <div className="flex flex-wrap items-end gap-x-1 gap-y-0.5">
          {Array.from({ length: shown }).map((_, i) => (
            <span key={i} style={{ transform: `translateY(${(i % 3) * 3}px) rotate(${((i * 37) % 21) - 10}deg)` }}>
              <Flower size={26 + (i % 3) * 6} color={COLORS[i % COLORS.length]} />
            </span>
          ))}
          {count > MAX_SHOWN && <span className="pb-1 text-sm text-mute">+{count - MAX_SHOWN}</span>}
        </div>
      )}
      <p className="mt-2 text-xs text-mute">再收 {next} 朵，长出下一朵</p>
    </section>
  );
}
