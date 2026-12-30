import React, { useEffect, useState } from "react";

export default function BlackFridayAdmin({ apiFetch, adminHeaders, products, notify }) {
  const [sale, setSale] = useState(null);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    apiFetch("/api/admin/black-friday", {headers:adminHeaders()})
      .then(data => { if (alive) setSale(data.sale); })
      .catch(err => { if (alive) setError(err.message || "Unable to load sale settings."); });
    return () => { alive = false; };
  }, []);
  const selected = new Set((sale?.product_ids || []).map(String));
  const visible = products.filter(p => p.active !== false && [p.name,p.sku,p.category].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
  function toggle(id) {
    const next = new Set(selected);
    if (next.has(String(id))) next.delete(String(id)); else next.add(String(id));
    setSale(s => ({...s, product_ids:[...next]}));
  }
  async function save(event) {
    event.preventDefault();
    setSaving(true); setError("");
    try {
      const data = await apiFetch("/api/admin/black-friday", {method:"PUT",headers:adminHeaders(),body:JSON.stringify(sale)});
      setSale(data.sale); notify("Black Friday settings saved.");
    } catch (err) { setError(err.message || "Unable to save sale."); }
    finally { setSaving(false); }
  }
  return <section>
    <div className="admin-card">
      <h2>Black Friday Sale</h2>
      <p>Select exactly which products appear in the sale. Product prices and discounts come from the product editor.</p>
      {error && <p role="alert">{error}</p>}
      {!sale ? <p>Loading sale settings…</p> : <form onSubmit={save}>
        <label><input type="checkbox" checked={!!sale.enabled} onChange={e => setSale({...sale,enabled:e.target.checked})}/> Enable Black Friday popup and collection</label>
        <div className="form-grid" style={{marginTop:16}}>
          <div className="field"><label>Sale title</label><input maxLength={80} value={sale.title || ""} onChange={e => setSale({...sale,title:e.target.value})} required /></div>
          <div className="field"><label>Popup description</label><input maxLength={240} value={sale.description || ""} onChange={e => setSale({...sale,description:e.target.value})} /></div>
        </div>
        <h3>Sale products · {selected.size} selected</h3>
        <input placeholder="Search products or SKU" value={query} onChange={e => setQuery(e.target.value)} />
        <div style={{maxHeight:360,overflowY:"auto",margin:"12px 0"}}>
          {visible.map(p => <label key={p.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid #eee"}}>
            <input type="checkbox" checked={selected.has(String(p.id))} onChange={() => toggle(p.id)} />
            <span>{p.name} · {p.sku || p.id} · ₹{Number(p.price || 0).toLocaleString("en-IN")} {Number(p.discount)>0 ? `· ${p.discount}% off` : ""}</span>
          </label>)}
          {!visible.length && <p>No matching products.</p>}
        </div>
        <button className="primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save Black Friday settings"}</button>
      </form>}
    </div>
  </section>;
}
