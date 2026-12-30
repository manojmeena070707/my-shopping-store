import React, { useEffect, useRef, useState } from "react";

const photoCategories = new Set(["women", "men", "electronics", "beauty", "footwear", "home", "kitchen", "accessories", "kids", "sports", "bags", "jewellery", "watches"]);

function categoryPhotos(name) {
  const key = String(name).trim().toLowerCase();
  if (!photoCategories.has(key)) return [];
  return ["/" + key + ".jpg", ...[1, 2, 3].map(n => "/category-" + key + "-" + n + ".jpg")];
}

export default function StoreShowcase({ categories = [], onCategory, onViewAll }) {
  const items = categories.filter(item => item !== "All" && !["grocery", "mobile", "mobiles", "mobile accessories", "laptop", "laptops", "laptop accessories"].includes(String(item).trim().toLowerCase()));
  const [active, setActive] = useState(0);
  const [frame, setFrame] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const section = useRef(null);
  const track = useRef(null);
  const resumeTimer = useRef(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!section.current || !window.IntersectionObserver) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible || reduced) return;
    const timer = window.setInterval(() => setFrame(f => (f + 1) % 4), 3800);
    return () => window.clearInterval(timer);
  }, [visible, reduced]);
  useEffect(() => {
    if (!visible || paused || reduced || items.length < 2) return;
    const timer = window.setInterval(() => setActive(i => (i + 1) % items.length), 2600);
    return () => window.clearInterval(timer);
  }, [visible, paused, reduced, items.length]);
  useEffect(() => {
    const rail = track.current;
    const tile = rail?.children[active];
    if (!rail || !tile || !visible || paused || reduced) return;
    const left = rail.scrollLeft + tile.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - tile.clientWidth) / 2;
    rail.scrollTo({ left, behavior: active === 0 ? "instant" : "smooth" });
  }, [active, visible, paused, reduced]);
  useEffect(() => () => window.clearTimeout(resumeTimer.current), []);

  function pause() {
    window.clearTimeout(resumeTimer.current);
    setPaused(true);
  }
  function resume() {
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), 3500);
  }

  return <>
    <section ref={section} className="home-section shop-categories-section showcase-section" id="shop-categories"
      onMouseEnter={pause} onMouseLeave={resume}
      onFocusCapture={pause} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) resume(); }}>
      <div className="section-title"><h2>Shop By Categories</h2><button className="text-link" onClick={onViewAll}>View All →</button></div>
      <div className="showcase-rail" ref={track} onTouchStart={pause} onTouchEnd={resume} onTouchCancel={resume} onWheel={() => { pause(); resume(); }}>
        {items.map((item, index) => {
          const photos = categoryPhotos(item);
          const current = (frame + index % 4) % 4;
          return <button key={item} className={"showcase-tile" + (index === active ? " is-current" : "")}
            onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => onCategory(item)}>
            <div className="showcase-photo">
              {photos.map((src, n) => <img key={src} src={src} alt="" loading="lazy" decoding="async"
                className={n === current ? "photo-current" : ""} />)}
            </div>
            <span>{item}</span>
          </button>;
        })}
      </div>
    </section>
    <style>{`
      .showcase-rail { display:flex; gap:16px; align-items:center; overflow-x:auto; padding:14px 8px 20px; scrollbar-width:none !important; scroll-snap-type:none; scroll-behavior:auto; }
      .showcase-rail::-webkit-scrollbar { display:none !important; }
      .showcase-tile { flex:0 0 clamp(125px,15vw,210px); min-width:0; padding:0; overflow:hidden; border:1px solid #ead9dc; border-radius:20px; background:white; color:#281418; transition:transform .32s cubic-bezier(.2,.75,.2,1), box-shadow .32s ease, border-color .32s ease; }
      .showcase-photo { position:relative; width:100%; aspect-ratio:4/3; overflow:hidden; background:#f5e9e5; }
      .showcase-photo img { position:absolute; inset:0; display:block; width:100%; height:100%; object-fit:cover; opacity:0; transition:opacity .7s ease; }
      .showcase-photo img:first-child { opacity:1; }
      .showcase-photo img.photo-current { opacity:1; }
      .showcase-photo img:first-child:not(.photo-current) { opacity:0; }
      .showcase-tile span { display:block; padding:10px 5px; font-weight:800; font-size:14px; }
      .showcase-tile.is-current { transform:scale(1.065); border-color:#a51e2b; box-shadow:0 10px 22px rgba(100,18,30,.2); }
      @media(max-width:700px) { .showcase-rail { gap:12px; } .showcase-tile { flex-basis:125px; border-radius:14px; } }
      @media(prefers-reduced-motion:reduce) { .showcase-tile,.showcase-photo img { transition:none; } .showcase-tile.is-current { transform:none; } }
    `}</style>
  </>;
}
