"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  SunMoon,
  Bookmark,
  Menu,
  X,
} from "lucide-react";
import { useState, useRef } from "react";

const items = [
  ["/", "Radar"],
  ["/dashboard", "Dashboard"],
  ["/compare", "Compare"],
  ["/careers", "Best Career"],
  ["/watchlist", "Watchlist"],
] as const;

const discovery = [
  ["/ideas", "Project ideas"],
  ["/explore", "Learning resources"],
  ["/map", "World Map"],
  ["/charts", "Charts"],
] as const;

function isActive(path: string, href: string) {
  if (href === "/") return path === "/" || path === "/radar";
  return path === href || path.startsWith(`${href}/`);
}

function DiscoverMenu({ path, close }: { path: string; close: () => void }) {
  const current = discovery.find(([href]) => isActive(path, href));
  const menu = useRef<HTMLDetailsElement>(null);
  return (
    <details
      ref={menu}
      className="discover"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && e.currentTarget.open) {
          e.stopPropagation();
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary data-current={!!current}>
        Discover <ChevronDown size={14} />
      </summary>
      <div className="discover-links">
        {discovery.map(([href, name]) => (
          <Link
            key={href}
            href={href}
            aria-current={current?.[0] === href ? "page" : undefined}
            onClick={() => {
              if (menu.current) menu.current.open = false;
              close();
            }}
          >
            {name}
          </Link>
        ))}
      </div>
    </details>
  );
}

export default function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header
      className="mast"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.currentTarget.querySelector<HTMLButtonElement>(".mobile")?.focus();
          setOpen(false);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      {open && <button className="veil" onClick={() => setOpen(false)} aria-label="Close menu" />}
      <div className="navinner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <Image src="/pulse.svg" alt="" width={32} height={32} />
          TechPulse
        </Link>
        <nav className={open ? "opened" : ""} aria-label="Primary">
          {items.map(([href, name]) => (
            <Link
              key={href}
              onClick={() => setOpen(false)}
              aria-current={isActive(path, href) ? "page" : undefined}
              href={href}
            >
              {href === "/watchlist" && <Bookmark size={15} />}
              {name}
            </Link>
          ))}
          <DiscoverMenu path={path} close={() => setOpen(false)} />
        </nav>
        <div className="navtools">
          <button
            className="appearance-trigger"
            popoverTarget="appearance"
            aria-label="Appearance"
            title="Appearance"
          >
            <SunMoon size={19} />
          </button>
          <button
            className="mobile"
            aria-label="Navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
