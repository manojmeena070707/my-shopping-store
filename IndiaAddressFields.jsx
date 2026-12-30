import React, { useEffect, useId, useMemo, useState } from "react";
import { gunzipSync, strFromU8 } from "fflate";
import postalDataUrl from "./node_modules/india-pincode/data/pincodes.json.gz?url";

let indexPromise;
const key = (s) => String(s || "").trim().toUpperCase();
const title = (s) => String(s || "").toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
const officeName = (s) => title(String(s || "").replace(/\s+(?:B\.?O|S\.?O|H\.?O|G\.?P\.?O|H\.?P\.?O)\.?$/i, "").trim());
function loadIndex() {
  if (!indexPromise) indexPromise = fetch(postalDataUrl).then(r => {
    if (!r.ok) throw new Error("Address data unavailable");
    return r.arrayBuffer();
  }).then(bytes => {
    const rows = JSON.parse(strFromU8(gunzipSync(new Uint8Array(bytes))));
    const states = new Map(), pins = new Map();
    for (const row of rows) {
      const state = key(row.s), district = key(row.i), pin = String(row.p || "");
      const area = officeName(row.o);
      if (!state || !district || !/^\d{6}$/.test(pin)) continue;
      if (!states.has(state)) states.set(state, new Map());
      const districts = states.get(state);
      if (!districts.has(district)) districts.set(district, new Set());
      if (area) districts.get(district).add(area);
      if (!pins.has(pin)) pins.set(pin, []);
      pins.get(pin).push({ state: title(state), district: title(district), city: area, delivery: !!row.d });
    }
    return { states, pins };
  }).catch(error => { indexPromise = null; throw error; });
  return indexPromise;
}
function Suggestion({ label, value = "", options, onChange, onSelect, disabled = false }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const matches = useMemo(() => {
    const q = key(value);
    const exact = options.some(o => key(o) === q);
    return (exact ? options : options.filter(o => key(o).startsWith(q))).slice(0, 80);
  }, [options, value]);
  function pick(option) { onSelect(option); setOpen(false); setActive(-1); }
  return <div className="field address-suggestion" style={{position:"relative"}}>
    <label htmlFor={id}>{label}</label>
    <input id={id} value={value} required autoComplete="off" role="combobox" aria-expanded={open && !!matches.length}
      aria-controls={id+"-list"} disabled={disabled} placeholder={"Select or type " + label.toLowerCase()}
      onFocus={() => { setOpen(true); setActive(-1); }} onClick={() => setOpen(true)}
      onBlur={() => { setOpen(false); setActive(-1); }}
      onChange={e => { onChange(e.target.value); setOpen(true); setActive(-1); }}
      onKeyDown={e => {
        if (e.key === "Escape") { setOpen(false); return; }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault(); setOpen(true);
          setActive(i => Math.max(0, Math.min(matches.length-1, i + (e.key === "ArrowDown" ? 1 : -1))));
        }
        if (e.key === "Enter" && open && active >= 0 && matches[active]) { e.preventDefault(); pick(matches[active]); }
      }} />
    {open && !!matches.length && <div id={id+"-list"} role="listbox" style={{position:"absolute",top:"100%",left:0,right:0,zIndex:30,maxHeight:220,overflowY:"auto",background:"#fff",color:"#211719",border:"1px solid #e4cbd0",borderRadius:10,boxShadow:"0 8px 24px #33101824"}}>
      {matches.map((o,i) => <button key={o} type="button" role="option" aria-selected={i===active}
        onMouseDown={e => e.preventDefault()} onClick={() => pick(o)}
        style={{display:"block",width:"100%",textAlign:"left",padding:"9px 12px",border:0,background:i===active?"#f8e8ea":"white",color:"inherit"}}>{o}</button>)}
    </div>}
  </div>;
}
export default function IndiaAddressFields({ value, onChange }) {
  const [index, setIndex] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { let live = true; loadIndex().then(i => { if(live) setIndex(i); }).catch(() => { if(live) setFailed(true); }); return () => { live = false; }; }, []);
  const states = useMemo(() => index ? Array.from(index.states.keys()).map(title).sort() : [], [index]);
  const districts = useMemo(() => Array.from(index?.states.get(key(value.state))?.keys() || []).map(title).sort(), [index, value.state]);
  const cities = useMemo(() => Array.from(index?.states.get(key(value.state))?.get(key(value.district)) || []).sort(), [index, value.state, value.district]);
  function changePin(raw) {
    const pincode = raw.replace(/\D/g,"").slice(0,6);
    if (pincode.length === 6 && index) {
      const records = index.pins.get(pincode);
      if (records?.length) {
        const record = records.find(r => key(r.state) === key(value.state) && key(r.district) === key(value.district))
          || records.find(r => r.delivery && key(r.city) === key(r.district))
          || records.find(r => r.delivery) || records[0];
        onChange({ pincode, state:record.state, district:record.district, city:record.city || record.district });
        return;
      }
    }
    onChange({pincode});
  }
  const changeState = state => onChange({state, district:"", city:"", pincode:""});
  const changeDistrict = district => onChange({district, city:"", pincode:""});
  return <>
    <div className="field"><label>PIN Code</label><input inputMode="numeric" autoComplete="postal-code" required maxLength={6}
      value={value.pincode || ""} placeholder="6-digit PIN code" onChange={e => changePin(e.target.value)} /></div>
    {failed && <small>Address suggestions are unavailable. You can enter your address manually.</small>}
    <Suggestion label="State" value={value.state} options={states} onChange={changeState} onSelect={changeState} />
    <Suggestion label="District" value={value.district} options={districts} onChange={changeDistrict} onSelect={changeDistrict} />
    <Suggestion label="City / Locality" value={value.city} options={cities}
      onChange={city => onChange({city})} onSelect={city => onChange({city})} />
    {value.pincode?.length === 6 && index && !index.pins.has(value.pincode) && <small>PIN not found in the directory. Please check it.</small>}
  </>;
}
