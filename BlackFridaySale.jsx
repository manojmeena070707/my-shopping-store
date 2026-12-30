import React, { useEffect, useState } from "react";
import "./BlackFridaySale.css";

function SaleArtwork() {
  return <svg className="bf-art" viewBox="0 0 200 160" aria-hidden="true">
    <defs>
      <linearGradient id="bfGold" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#fff1b4"/><stop offset=".36" stopColor="#c78b31"/><stop offset=".68" stopColor="#f6d585"/><stop offset="1" stopColor="#8a5119"/>
      </linearGradient>
      <linearGradient id="bfBag" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#45403a"/><stop offset=".52" stopColor="#151311"/><stop offset="1" stopColor="#080808"/>
      </linearGradient>
      <radialGradient id="bfGlow"><stop stopColor="#e1a445" stopOpacity=".4"/><stop offset="1" stopColor="#e1a445" stopOpacity="0"/></radialGradient>
    </defs>
    <circle cx="105" cy="85" r="79" fill="url(#bfGlow)"/>
    <ellipse cx="105" cy="139" rx="72" ry="9" fill="#000" opacity=".5"/>
    <ellipse cx="102" cy="81" rx="80" ry="44" transform="rotate(-26 102 81)" fill="none" stroke="url(#bfGold)" strokeWidth="1" opacity=".65"/>
    <g transform="rotate(9 124 85)">
      <path d="M100 55 L153 55 L163 132 L94 132Z" fill="#9a6328"/>
      <path d="M104 54 L150 54 L157 128 L99 128Z" fill="url(#bfGold)"/>
      <path d="M114 60 V45 C114 29 139 29 139 45 V60" fill="none" stroke="#f5d48a" strokeWidth="4" strokeLinecap="round"/>
    </g>
    <g transform="rotate(-9 75 92)">
      <path d="M42 62 L105 62 L115 140 L32 140Z" fill="url(#bfBag)" stroke="#bc8840" strokeWidth="1.5"/>
      <path d="M56 68 V48 C56 28 91 28 91 48 V68" fill="none" stroke="url(#bfGold)" strokeWidth="4.5" strokeLinecap="round"/>
      <path d="M65 103 L74 91 L83 103 L74 115Z" fill="url(#bfGold)"/>
    </g>
    <g fill="#ffe5a0"><path d="M164 24 l2 8 8 2 -8 2 -2 8 -2 -8 -8 -2 8 -2Z"/><path d="M30 44 l1.5 5 5 1.5 -5 1.5 -1.5 5 -1.5 -5 -5 -1.5 5 -1.5Z"/></g>
  </svg>;
}

export default function BlackFridaySale({ blocked, onShop, maxDiscount, title = "Black Friday", description = "Explore selected deals." }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (blocked) return;
    let seen = false;
    try { seen = sessionStorage.getItem("bf_sale_seen") === "1"; } catch {}
    if (seen) return;
    const timer = window.setTimeout(() => {
      setOpen(true);
      try { sessionStorage.setItem("bf_sale_seen", "1"); } catch {}
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [blocked]);
  useEffect(() => {
    if (!open || blocked) return;
    const onKey = e => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, blocked]);
  if (blocked) return null;
  return <div className="bf-widget">
    {open ? <aside className="bf-panel" aria-label="Black Friday Sale">
      <button className="bf-close" aria-label="Close Black Friday Sale" onClick={() => setOpen(false)}>×</button>
      <div className="bf-visual">
        <div className="bf-visual-copy"><span>THE SALE EVENT</span><strong>{title}</strong><small>SALE</small></div>
        <SaleArtwork />
      </div>
      <div className="bf-content">
        <p className="bf-discount">{maxDiscount > 0 ? <>Up to <b>{maxDiscount}%</b> off</> : "Explore sale offers"}</p>
        <p className="bf-note">{description}</p>
        <button className="bf-shop" onClick={() => { setOpen(false); onShop(); }}>Shop sale <span aria-hidden="true">→</span></button>
      </div>
    </aside> : <button className="bf-tab" onClick={() => setOpen(true)} aria-label="Open Black Friday Sale">{title} <span>✦</span></button>}
  </div>;
}
