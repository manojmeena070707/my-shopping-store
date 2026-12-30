import React, { useEffect, useRef, useState } from "react";

const photos = new Set(["women", "men", "electronics", "beauty", "footwear", "home", "kitchen", "accessories", "kids", "sports", "bags", "jewellery", "watches"]);

export default function StoreShowcase({ categories = [], onCategory, onViewAll }) {
  const items = categories.filter((item) => item !== "All" && !["grocery", "mobile", "mobiles", "mobile accessories", "laptop", "laptops", "laptop accessories"].includes(String(item).trim().toLowerCase()));
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const section = useRef(null);
  const track = useRef(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!section.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible || paused || reduced || items.length < 2) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % items.length), 1550);
    return () => window.clearInterval(timer);
  }, [visible, paused, reduced, items.length]);
  useEffect(() => {
    const rail = track.current;
    const tile = rail?.children[active];
    if (!rail || !tile || !visible || paused) return;
    const left = rail.scrollLeft + tile.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - tile.clientWidth) / 2;
    rail.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }, [active, visible, paused, reduced]);

  return <>
    <section ref={section} className="home-section shop-categories-section showcase-section" id="shop-categories"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)} onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false); }}
      onTouchStart={() => setPaused(true)} onTouchEnd={() => setPaused(false)}>
      <div className="section-title"><h2>Shop By Categories</h2><button className="text-link" onClick={onViewAll}>View All →</button></div>
      <div className="showcase-rail" ref={track}>
        {items.map((item, index) => {
          const key = String(item).trim().toLowerCase();
          const photo = photos.has(key) ? key : "women";
          return <button key={item} className={"showcase-tile" + (index === active ? " is-current" : "")}
            onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => onCategory(item)}>
            <img src={"/" + photo + ".jpg"} alt="" loading="lazy" />
            <span>{item}</span>
          </button>;
        })}
      </div>
    </section>
    <style>{`
      .showcase-rail { display:flex; gap:16px; align-items:center; overflow-x:auto; padding:14px 8px 20px; scrollbar-width:thin; scroll-snap-type:none; scroll-behavior:smooth; }
      .showcase-tile { flex:0 0 clamp(125px,15vw,210px); min-width:0; padding:0; overflow:hidden; border:1px solid #ead9dc; border-radius:20px; background:white; color:#281418; scroll-snap-align:center; transition:transform .32s cubic-bezier(.2,.75,.2,1), box-shadow .32s ease, border-color .32s ease; }
      .showcase-tile img { display:block; width:100%; aspect-ratio:4/3; object-fit:cover; }
      .showcase-tile span { display:block; padding:10px 5px; font-weight:800; font-size:14px; }
      .showcase-tile.is-current { transform:scale(1.065); border-color:#a51e2b; box-shadow:0 10px 22px rgba(100,18,30,.2); }
      @media(max-width:700px) { .showcase-rail { gap:12px; } .showcase-tile { flex-basis:125px; border-radius:14px; } }
      @media(prefers-reduced-motion:reduce) { .showcase-tile { transition:none; } .showcase-tile.is-current { transform:none; } }
    `}</style>
  </>;
}
