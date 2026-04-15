import { useState, useEffect } from "react";

const COLOURS_MAP = {
  navy: "#1B2B4B", cobalt: "#2563A8", blue: "#2563A8", "french blue": "#4A7CC7",
  cream: "#F5F0E8", white: "#FDFAF4", "warm white": "#FDFAF4",
  yellow: "#F2C94C", lemon: "#F2C94C", "lemon yellow": "#F2C94C", butter: "#F5DFA0",
  red: "#C0392B", tomato: "#C0392B",
  pink: "#E8C4B8", "dusty pink": "#E8C4B8",
  green: "#7A9E7E", sage: "#7A9E7E", forest: "#2D5016",
  sand: "#D4B896", caramel: "#C49A6C",
  black: "#1a1a1a", grey: "#888", gray: "#888", charcoal: "#444",
};

function getHex(name) {
  const l = name.trim().toLowerCase();
  for (const [k, v] of Object.entries(COLOURS_MAP)) {
    if (l.includes(k)) return v;
  }
  return "#C4B9A8";
}

const STATUS_STYLES = {
  pending: { bg: "rgba(232,196,184,0.3)", color: "#8a5c4a" },
  sampling: { bg: "rgba(242,201,76,0.2)", color: "#8a6d00" },
  confirmed: { bg: "rgba(122,158,126,0.2)", color: "#3d6b41" },
  hold: { bg: "rgba(107,107,107,0.15)", color: "#6b6b6b" },
};

const STATUS_DOT = {
  pending: "#E8C4B8", sampling: "#F2C94C", confirmed: "#7A9E7E", hold: "#888"
};

const EMPTY_FORM = {
  no: "", name: "", type: "", status: "pending",
  colours: "", sizes: "", supplier: "", moq: "",
  cost: "", wholesale: "", rrp: "", notes: "", img: null,
};

export default function JNRStyleFile() {
  const [styles, setStyles] = useState([]);
  const [view, setView] = useState("gallery");
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editIdx, setEditIdx] = useState(-1);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("jnr-styles-v2");
    if (saved) setStyles(JSON.parse(saved));
  }, []);

  const persist = (data) => {
    setStyles(data);
    localStorage.setItem("jnr-styles-v2", JSON.stringify(data));
  };

  const filtered = filter === "all" ? styles : styles.filter(s => s.type === filter);

  const stats = {
    total: styles.length,
    confirmed: styles.filter(s => s.status === "confirmed").length,
    sampling: styles.filter(s => s.status === "sampling").length,
    margin: (() => {
      const m = styles.filter(s => s.cost && s.rrp).map(s => ((s.rrp - s.cost) / s.rrp * 100));
      return m.length ? Math.round(m.reduce((a, b) => a + b, 0) / m.length) + "%" : "—";
    })(),
  };

  const openAdd = () => { setForm({ ...EMPTY_FORM, no: `HP-${String(styles.length + 1).padStart(3, "0")}` }); setEditIdx(-1); setModalOpen(true); };
  const openEdit = (idx) => { setForm({ ...styles[idx] }); setEditIdx(idx); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); };

  const handleImg = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setForm(f => ({ ...f, img: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const margin = form.cost && form.rrp
    ? Math.round((parseFloat(form.rrp) - parseFloat(form.cost)) / parseFloat(form.rrp) * 100) + "%"
    : "";

  const save = () => {
    setSaving(true);
    const s = { ...form, margin };
    const updated = editIdx >= 0
      ? styles.map((x, i) => i === editIdx ? s : x)
      : [...styles, s];
    persist(updated);
    setTimeout(() => { setSaving(false); closeModal(); }, 300);
  };

  const deleteStyle = () => {
    if (!window.confirm("Delete this style?")) return;
    persist(styles.filter((_, i) => i !== editIdx));
    closeModal();
  };

  const f = (val) => val ? `$${parseFloat(val).toFixed(2)}` : "—";

  return (
    <div style={{ background: "#F5F0E8", minHeight: "100vh", fontFamily: "'DM Mono', 'Courier New', monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,400&family=DM+Mono:wght@300;400;500&family=Instrument+Serif:ital@0;1&display=swap');
        * { box-sizing: border-box; }
        input, select, textarea { font-family: 'DM Mono', monospace; }
        .card:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(27,43,75,0.13); }
        .card { transition: transform 0.18s, box-shadow 0.18s; }
        .add-btn:hover { background: #e0b800 !important; }
        .save-btn:hover { background: #2563A8 !important; }
        tr:hover td { background: rgba(242,201,76,0.07) !important; cursor: pointer; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #F5F0E8; }
        ::-webkit-scrollbar-thumb { background: #D4CDB8; border-radius: 2px; }
      `}</style>

      {/* HEADER */}
      <div style={{ background: "#1B2B4B", padding: "24px 20px 18px", borderBottom: "4px solid #F2C94C" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, color: "#FDFAF4", lineHeight: 1, letterSpacing: -0.5 }}>
              JNR. <span style={{ color: "#F2C94C", fontStyle: "italic" }}>Style File</span>
            </div>
            <div style={{ fontSize: 9, color: "#E8C4B8", letterSpacing: 3, textTransform: "uppercase", marginTop: 5 }}>Season 01 — Range Documentation</div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["Happy Place", "Happy Hearts", "Stardust"].map((r, i) => (
              <div key={r} style={{
                padding: "4px 10px", borderRadius: 2, fontSize: 8, letterSpacing: 2, textTransform: "uppercase", fontWeight: 500,
                background: i === 0 ? "#F2C94C" : "transparent",
                color: i === 0 ? "#1B2B4B" : "rgba(255,255,255,0.3)",
                border: i === 0 ? "none" : "1px solid rgba(255,255,255,0.15)"
              }}>{r}</div>
            ))}
          </div>
        </div>
      </div>

      {/* TOOLBAR */}
      <div style={{ background: "#FDFAF4", borderBottom: "1px solid #D4CDB8", padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 3 }}>
            {["gallery", "table"].map(v => (
              <button key={v} onClick={() => setView(v)} style={{
                background: view === v ? "#1B2B4B" : "none", color: view === v ? "#FDFAF4" : "#6b6b6b",
                border: "1px solid", borderColor: view === v ? "#1B2B4B" : "#D4CDB8",
                padding: "5px 12px", fontFamily: "inherit", fontSize: 9, letterSpacing: 1,
                textTransform: "uppercase", cursor: "pointer", borderRadius: 2
              }}>{v}</button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 5, alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ fontSize: 8, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b" }}>Filter:</span>
            {["all", "Tee", "Sweater", "Cap", "Shorts", "Other"].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                background: filter === f ? "rgba(37,99,168,0.08)" : "none",
                color: filter === f ? "#2563A8" : "#6b6b6b",
                border: "1px solid", borderColor: filter === f ? "#2563A8" : "#D4CDB8",
                padding: "3px 9px", fontFamily: "inherit", fontSize: 8, letterSpacing: 1,
                textTransform: "uppercase", cursor: "pointer", borderRadius: 2
              }}>{f}</button>
            ))}
          </div>
        </div>
        <button className="add-btn" onClick={openAdd} style={{
          background: "#F2C94C", border: "none", padding: "8px 16px",
          fontFamily: "inherit", fontSize: 9, fontWeight: 500, letterSpacing: 1,
          textTransform: "uppercase", cursor: "pointer", color: "#1B2B4B", borderRadius: 2
        }}>+ Add Style</button>
      </div>

      {/* STATS */}
      <div style={{ padding: "10px 20px", display: "flex", gap: 24, borderBottom: "1px solid #D4CDB8", background: "#F5F0E8" }}>
        {[["total", "Total Styles"], ["confirmed", "Confirmed"], ["sampling", "Sampling"], ["margin", "Avg Margin"]].map(([k, label]) => (
          <div key={k}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: "#1B2B4B" }}>{stats[k]}</div>
            <div style={{ fontSize: 7, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b" }}>{label}</div>
          </div>
        ))}
      </div>

      {/* MAIN */}
      <div style={{ padding: "24px 20px" }}>
        <div style={{ fontSize: 8, letterSpacing: 3, textTransform: "uppercase", color: "#6b6b6b", marginBottom: 14, display: "flex", alignItems: "center", gap: 10 }}>
          Happy Place — Style Cards
          <div style={{ flex: 1, height: 1, background: "#D4CDB8" }} />
        </div>

        {/* GALLERY */}
        {view === "gallery" && (
          filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 40, color: "#D4CDB8", fontStyle: "italic", marginBottom: 10 }}>My Happy Place</div>
              <div style={{ fontSize: 10, color: "#6b6b6b", letterSpacing: 1, marginBottom: 20 }}>No styles added yet. Start building your range.</div>
              <button className="add-btn" onClick={openAdd} style={{ background: "#F2C94C", border: "none", padding: "10px 20px", fontFamily: "inherit", fontSize: 10, fontWeight: 500, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", color: "#1B2B4B", borderRadius: 2 }}>+ Add First Style</button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
              {filtered.map((s, i) => {
                const realIdx = styles.indexOf(s);
                const cols = (s.colours || "").split(",").filter(Boolean).slice(0, 5);
                return (
                  <div key={i} className="card" onClick={() => openEdit(realIdx)} style={{ background: "#FDFAF4", border: "1px solid #D4CDB8", borderRadius: 3, overflow: "hidden", cursor: "pointer" }}>
                    <div style={{ width: "100%", height: 190, background: "#F5F0E8", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", borderBottom: "1px solid #D4CDB8" }}>
                      {s.img
                        ? <img src={s.img} alt={s.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        : <div style={{ textAlign: "center", color: "#C4B9A8" }}>
                            <div style={{ fontSize: 28, marginBottom: 6 }}>＋</div>
                            <div style={{ fontSize: 8, letterSpacing: 2, textTransform: "uppercase" }}>No image</div>
                          </div>
                      }
                      <div style={{ position: "absolute", top: 10, right: 10, width: 8, height: 8, borderRadius: "50%", background: STATUS_DOT[s.status] || "#C4B9A8", border: "2px solid white" }} />
                    </div>
                    <div style={{ padding: 14 }}>
                      <div style={{ fontSize: 8, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b", marginBottom: 3 }}>{s.no}</div>
                      <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 16, color: "#1B2B4B", marginBottom: 2, lineHeight: 1.2 }}>{s.name}</div>
                      <div style={{ fontSize: 9, color: "#6b6b6b", marginBottom: 10 }}>{s.type || "Type TBC"} · {s.sizes || "Sizes TBC"}</div>
                      <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
                        {cols.length > 0 ? cols.map((c, ci) => (
                          <div key={ci} style={{ width: 15, height: 15, borderRadius: "50%", background: getHex(c), border: "1.5px solid #D4CDB8" }} title={c.trim()} />
                        )) : <span style={{ fontSize: 8, color: "#D4CDB8" }}>No colours added</span>}
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, paddingTop: 10, borderTop: "1px solid #D4CDB8" }}>
                        {[["Cost", f(s.cost), "#C0392B"], ["Wholesale", f(s.wholesale), "#2563A8"], ["RRP", f(s.rrp), "#7A9E7E"]].map(([label, val, color]) => (
                          <div key={label}>
                            <div style={{ fontSize: 7, letterSpacing: 1.5, textTransform: "uppercase", color: "#6b6b6b" }}>{label}</div>
                            <div style={{ fontSize: 12, fontWeight: 500, color }}>{val}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {/* TABLE */}
        {view === "table" && (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}>
              <thead>
                <tr>
                  {["Image","Style No.","Name","Type","Colours","Sizes","Supplier","MOQ","Cost","Wholesale","RRP","Margin","Status","Notes"].map(h => (
                    <th key={h} style={{ background: "#1B2B4B", color: "#FDFAF4", padding: "8px 10px", textAlign: "left", fontSize: 7, letterSpacing: 2, textTransform: "uppercase", fontWeight: 400, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => {
                  const realIdx = styles.indexOf(s);
                  const cols = (s.colours || "").split(",").filter(Boolean).slice(0, 5);
                  return (
                    <tr key={i} onClick={() => openEdit(realIdx)}>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4" }}>
                        <div style={{ width: 40, height: 40, background: "#F5F0E8", border: "1px solid #D4CDB8", borderRadius: 2, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 7, color: "#D4CDB8" }}>
                          {s.img ? <img src={s.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : "IMG"}
                        </div>
                      </td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4", whiteSpace: "nowrap" }}>{s.no}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4", fontFamily: "'Instrument Serif', serif", fontSize: 13 }}>{s.name}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4" }}>{s.type || "—"}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4" }}>
                        <div style={{ display: "flex", gap: 3 }}>
                          {cols.length > 0 ? cols.map((c, ci) => <div key={ci} style={{ width: 12, height: 12, borderRadius: "50%", background: getHex(c), border: "1.5px solid #D4CDB8" }} />) : "—"}
                        </div>
                      </td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4", whiteSpace: "nowrap" }}>{s.sizes || "—"}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4" }}>{s.supplier || "—"}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4" }}>{s.moq || "—"}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4", color: "#C0392B" }}>{f(s.cost)}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4", color: "#2563A8" }}>{f(s.wholesale)}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4", color: "#7A9E7E" }}>{f(s.rrp)}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4" }}>{s.margin || "—"}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4" }}>
                        <span style={{ padding: "2px 7px", borderRadius: 2, fontSize: 7, letterSpacing: 1, textTransform: "uppercase", ...STATUS_STYLES[s.status] }}>{s.status}</span>
                      </td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #D4CDB8", background: "#FDFAF4", maxWidth: 140, fontSize: 9, color: "#6b6b6b" }}>{s.notes || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL */}
      {modalOpen && (
        <div onClick={(e) => e.target === e.currentTarget && closeModal()} style={{ position: "fixed", inset: 0, background: "rgba(27,43,75,0.65)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, backdropFilter: "blur(4px)" }}>
          <div style={{ background: "#FDFAF4", borderRadius: 4, width: "100%", maxWidth: 620, maxHeight: "92vh", overflowY: "auto", boxShadow: "0 40px 80px rgba(27,43,75,0.35)" }}>
            <div style={{ background: "#1B2B4B", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontFamily: "'Playfair Display', serif", color: "#FDFAF4", fontSize: 18 }}>{editIdx >= 0 ? "Edit Style" : "Add New Style"}</div>
              <button onClick={closeModal} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.5)", fontSize: 18, cursor: "pointer" }}>✕</button>
            </div>

            <div style={{ padding: 20 }}>
              {/* Image upload */}
              <div onClick={() => document.getElementById("img-input").click()} style={{ border: "2px dashed #D4CDB8", borderRadius: 3, padding: 24, textAlign: "center", cursor: "pointer", marginBottom: 16, background: "#F5F0E8" }}>
                {form.img
                  ? <img src={form.img} alt="" style={{ maxHeight: 160, maxWidth: "100%", objectFit: "contain", borderRadius: 2 }} />
                  : <>
                      <div style={{ fontSize: 24, color: "#D4CDB8", marginBottom: 6 }}>＋</div>
                      <div style={{ fontSize: 9, letterSpacing: 1, textTransform: "uppercase", color: "#6b6b6b" }}>Tap to upload product image</div>
                    </>
                }
              </div>
              <input type="file" id="img-input" accept="image/*" style={{ display: "none" }} onChange={handleImg} />

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[["Style Number", "no", "HP-001"], ["Style Name", "name", "e.g. The Local Tee"]].map(([label, key, ph]) => (
                  <div key={key}>
                    <div style={{ fontSize: 7, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b", marginBottom: 4 }}>{label}</div>
                    <input value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} placeholder={ph}
                      style={{ width: "100%", border: "1px solid #D4CDB8", borderRadius: 2, padding: "8px 10px", fontSize: 11, background: "#F5F0E8", outline: "none" }} />
                  </div>
                ))}

                <div>
                  <div style={{ fontSize: 7, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b", marginBottom: 4 }}>Product Type</div>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                    style={{ width: "100%", border: "1px solid #D4CDB8", borderRadius: 2, padding: "8px 10px", fontSize: 11, background: "#F5F0E8", outline: "none" }}>
                    <option value="">Select...</option>
                    {["Tee","Sweater","Cap","Shorts","Jacket","Other"].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>

                <div>
                  <div style={{ fontSize: 7, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b", marginBottom: 4 }}>Status</div>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                    style={{ width: "100%", border: "1px solid #D4CDB8", borderRadius: 2, padding: "8px 10px", fontSize: 11, background: "#F5F0E8", outline: "none" }}>
                    {["pending","sampling","confirmed","hold"].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                  </select>
                </div>

                <div style={{ gridColumn: "1/-1" }}>
                  <div style={{ fontSize: 7, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b", marginBottom: 4 }}>Colourways (comma separated)</div>
                  <input value={form.colours} onChange={e => setForm(f => ({ ...f, colours: e.target.value }))} placeholder="e.g. Navy, Cream, Lemon Yellow, Red"
                    style={{ width: "100%", border: "1px solid #D4CDB8", borderRadius: 2, padding: "8px 10px", fontSize: 11, background: "#F5F0E8", outline: "none" }} />
                </div>

                <div style={{ gridColumn: "1/-1" }}>
                  <div style={{ fontSize: 7, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b", marginBottom: 4 }}>Sizes Available</div>
                  <input value={form.sizes} onChange={e => setForm(f => ({ ...f, sizes: e.target.value }))} placeholder="e.g. 1, 2, 3, 4, 5, 6, 7, 8"
                    style={{ width: "100%", border: "1px solid #D4CDB8", borderRadius: 2, padding: "8px 10px", fontSize: 11, background: "#F5F0E8", outline: "none" }} />
                </div>

                {[["Supplier / Source","supplier","e.g. Alibaba — Store Name"],["MOQ","moq","e.g. 50 units"]].map(([label,key,ph]) => (
                  <div key={key}>
                    <div style={{ fontSize: 7, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b", marginBottom: 4 }}>{label}</div>
                    <input value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} placeholder={ph}
                      style={{ width: "100%", border: "1px solid #D4CDB8", borderRadius: 2, padding: "8px 10px", fontSize: 11, background: "#F5F0E8", outline: "none" }} />
                  </div>
                ))}

                {[["Cost Price (AUD $)","cost","#C0392B"],["Wholesale Price (AUD $)","wholesale","#2563A8"],["RRP (AUD $)","rrp","#7A9E7E"]].map(([label,key,color]) => (
                  <div key={key}>
                    <div style={{ fontSize: 7, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b", marginBottom: 4 }}>{label}</div>
                    <input type="number" step="0.01" value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} placeholder="0.00"
                      style={{ width: "100%", border: "1px solid #D4CDB8", borderRadius: 2, padding: "8px 10px", fontSize: 11, background: "#F5F0E8", outline: "none", color }} />
                  </div>
                ))}

                <div>
                  <div style={{ fontSize: 7, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b", marginBottom: 4 }}>Retail Margin (auto)</div>
                  <input readOnly value={margin} placeholder="Auto-calculated"
                    style={{ width: "100%", border: "1px solid #D4CDB8", borderRadius: 2, padding: "8px 10px", fontSize: 11, background: "#ede9df", color: "#6b6b6b", outline: "none" }} />
                </div>

                <div style={{ gridColumn: "1/-1" }}>
                  <div style={{ fontSize: 7, letterSpacing: 2, textTransform: "uppercase", color: "#6b6b6b", marginBottom: 4 }}>Notes</div>
                  <input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="e.g. Hemp-cotton blend, patch detail TBC, confirm trim colour"
                    style={{ width: "100%", border: "1px solid #D4CDB8", borderRadius: 2, padding: "8px 10px", fontSize: 11, background: "#F5F0E8", outline: "none" }} />
                </div>
              </div>
            </div>

            <div style={{ padding: "12px 20px", borderTop: "1px solid #D4CDB8", display: "flex", justifyContent: "flex-end", gap: 8 }}>
              {editIdx >= 0 && (
                <button onClick={deleteStyle} style={{ background: "none", border: "1px solid rgba(192,57,43,0.3)", padding: "7px 14px", fontFamily: "inherit", fontSize: 9, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", color: "#C0392B", borderRadius: 2, marginRight: "auto" }}>Delete</button>
              )}
              <button onClick={closeModal} style={{ background: "none", border: "1px solid #D4CDB8", padding: "7px 16px", fontFamily: "inherit", fontSize: 9, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", color: "#6b6b6b", borderRadius: 2 }}>Cancel</button>
              <button className="save-btn" onClick={save} style={{ background: "#1B2B4B", border: "none", padding: "7px 20px", fontFamily: "inherit", fontSize: 9, fontWeight: 500, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", color: "#FDFAF4", borderRadius: 2 }}>
                {saving ? "Saving..." : "Save Style"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
