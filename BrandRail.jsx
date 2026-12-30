import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./BrandRail.css";

const featured = ["Nike","Adidas","Bata","Levi's","Puma","Reebok","Skechers","ASICS","New Balance","Woodland","Campus","Red Tape","Allen Solly","Peter England","Van Heusen","Louis Philippe","U.S. Polo Assn.","H&M","Zara","Biba","Libas","Manyavar","Titan","Fastrack","Casio","Fossil","boAt","JBL","Sony","Samsung","Philips","Lakmé","Maybelline","Nivea","Himalaya"];
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const logoSlug = name => slug(name.replace(/é/g, "e"));

export default function BrandRail({ brands = [], selected, onSelect }) {
  const rail = useRef(null);
  const pauseUntil = useRef(0);
  const focus = useRef(false);
  const [hover, setHover] = useState(false);
  const names = featured.map(name => brands.find(b => String(b).toLowerCase() === name.toLowerCase()) || name);

  useLayoutEffect(() => {
    const el = rail.current;
    if (el?.firstElementChild) el.scrollLeft = el.firstElementChild.getBoundingClientRect().width;
  }, []);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame, last = 0, pos = el.scrollLeft, visible = true;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(el);
    const tick = time => {
      const delta = last ? Math.min(50, time - last) : 0;
      last = time;
      if (reduced.matches || hover || focus.current || !visible || document.hidden || performance.now() < pauseUntil.current) {
        pos = el.scrollLeft;
      } else {
        const width = el.firstElementChild?.getBoundingClientRect().width || 0;
        if (width > 0 && el.scrollWidth > el.clientWidth) {
          pos -= delta * .018;
          if (pos <= 0) pos = ((pos % width) + width) % width;
          el.scrollLeft = pos;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [hover]);

  const pause = () => { pauseUntil.current = performance.now() + 4000; };
  return <section className="brand-rail-section" aria-label="Premium brands">
    <div className="brand-rail-title">
      <div><span>CURATED COLLECTION</span><h3>Explore Brands</h3></div>
      <button className={!selected ? "brand-all is-active" : "brand-all"} onClick={() => onSelect("")}>All brands</button>
    </div>
    <div ref={rail} className="brand-rail" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onWheel={pause} onTouchStart={pause} onTouchEnd={pause}
      onFocusCapture={() => { focus.current = true; }}
      onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) { focus.current = false; pause(); } }}>
      {[0, 1].map(copy => <div key={copy} className="brand-rail-group" aria-hidden={copy ? true : undefined}>
        {names.map((name, index) => <button key={name} tabIndex={copy ? -1 : undefined}
          aria-label={name + " products"} title={name}
          className={"brand-card" + (selected?.toLowerCase() === name.toLowerCase() ? " is-active" : "")}
          onClick={() => onSelect(name)}>
          <img src={"/brand-logo-" + logoSlug(featured[index]) + ".png"} alt="" draggable="false" />
        </button>)}
      </div>)}
    </div>
  </section>;
}
