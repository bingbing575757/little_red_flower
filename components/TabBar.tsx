"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "首页", icon: "🌸" },
  { href: "/gifts", label: "礼物库", icon: "🎁" },
  { href: "/records", label: "记录", icon: "📒" },
  { href: "/me", label: "我的", icon: "🙂" },
];

export default function TabBar() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[#F3E3D3] bg-paper/95 backdrop-blur">
      <ul className="mx-auto flex max-w-md pb-[env(safe-area-inset-bottom)]">
        {tabs.map((t) => {
          const on = t.href === "/" ? path === "/" : path.startsWith(t.href);
          return (
            <li key={t.href} className="flex-1">
              <Link href={t.href} className={`flex flex-col items-center gap-0.5 py-2.5 text-xs ${on ? "font-bold text-bloom" : "text-mute"}`}>
                <span className={`text-xl ${on ? "" : "grayscale"}`}>{t.icon}</span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
