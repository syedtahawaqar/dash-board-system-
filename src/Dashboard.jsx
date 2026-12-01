import { useState, useMemo } from "react";

const NAV = [
  ["▦", "Overview"], ["◔", "Analytics"], ["☰", "Orders"], ["♟", "Customers"], ["⚙", "Settings"],
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const REV = [32, 38, 35, 46, 52, 49, 61, 68, 64, 78, 86, 94];
const SRC = [["Direct", 42, "var(--iris)"], ["Search", 31, "var(--mint)"], ["Social", 18, "var(--rose)"], ["Referral", 9, "var(--amber)"]];
const ORDERS = [
  ["#4821", "Ayesha Khan", "Pro plan", "$129.00", "Paid"],
  ["#4820", "Bilal Ahmed", "Starter plan", "$39.00", "Paid"],
  ["#4819", "Sana Malik", "Team plan", "$349.00", "Pending"],
  ["#4818", "Usman Raza", "Pro plan", "$129.00", "Refunded"],
  ["#4817", "Hina Farooq", "Starter plan", "$39.00", "Paid"],
  ["#4816", "Zain Ali", "Team plan", "$349.00", "Pending"],
];

function Area({ data }) {
  const w = 600, h = 220, p = 24;
  const max = Math.max(...data) * 1.1;
  const pts = data.map((v, i) => [p + (i * (w - p * 2)) / (data.length - 1), h - p - (v / max) * (h - p * 2)]);
  const line = pts.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" ");
  const area = `${line} L${pts.at(-1)[0]} ${h - p} L${pts[0][0]} ${h - p} Z`;
  const [hover, setHover] = useState(null);
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${w} ${h}`} onMouseLeave={() => setHover(null)} role="img" aria-label="Monthly revenue chart">
        <defs>
          <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--iris)" stopOpacity=".45" />
            <stop offset="1" stopColor="var(--iris)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={p} x2={w - p} y1={p + (i * (h - p * 2)) / 3} y2={p + (i * (h - p * 2)) / 3} className="grid" />
        ))}
        <path d={area} fill="url(#ag)" />
        <path d={line} className="stroke" />
        {pts.map((q, i) => (
          <g key={i} onMouseEnter={() => setHover(i)}>
            <rect x={q[0] - 24} y="0" width="48" height={h} fill="transparent" />
            {hover === i && <><line x1={q[0]} x2={q[0]} y1={p} y2={h - p} className="cross" /><circle cx={q[0]} cy={q[1]} r="5" className="dot" /></>}
          </g>
        ))}
        {pts.map((q, i) => (i % 2 === 0 ? <text key={i} x={q[0]} y={h - 4} className="tick">{MONTHS[i]}</text> : null))}
      </svg>
      {hover !== null && (
        <div className="tip" style={{ left: `${(pts[hover][0] / w) * 100}%` }}>
          {MONTHS[hover]}<b>${data[hover]}k</b>
        </div>
      )}
    </div>
  );
}

function Donut() {
  const r = 52, c = 2 * Math.PI * r;
  let off = 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={r} className="track" />
        {SRC.map(([n, v, col]) => {
          const len = (v / 100) * c;
          const el = <circle key={n} cx="70" cy="70" r={r} stroke={col} strokeDasharray={`${len - 3} ${c - len + 3}`} strokeDashoffset={-off} className="seg" />;
          off += len;
          return el;
        })}
        <text x="70" y="68" className="d1">12.4k</text>
        <text x="70" y="86" className="d2">visits</text>
      </svg>
      <ul>{SRC.map(([n, v, col]) => <li key={n}><i style={{ background: col }} />{n}<b>{v}%</b></li>)}</ul>
    </div>
  );
}

export default function Dashboard({ user, onLogout, theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("Overview");
  const [q, setQ] = useState("");
  const rows = useMemo(() => ORDERS.filter((r) => r.join(" ").toLowerCase().includes(q.toLowerCase())), [q]);
  const initials = user.name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
  const first = user.name.split(" ")[0];

  const stats = [
    ["Revenue", "$94,200", "+12.5%", true],
    ["Active users", "8,430", "+6.2%", true],
    ["Orders", "1,284", "+3.1%", true],
    ["Refund rate", "1.8%", "−0.4%", false],
  ];

  return (
    <div className="app">
      <aside className={`side ${open ? "open" : ""}`}>
        <div className="brand"><b>N</b>Nova</div>
        <nav>
          {NAV.map(([ic, n]) => (
            <button key={n} className={active === n ? "act" : ""} onClick={() => { setActive(n); setOpen(false); }}>
              <span>{ic}</span>{n}
            </button>
          ))}
        </nav>
        <div className="me">
          <div className="avatar">{initials}</div>
          <div><b>{user.name}</b><small>{user.email}</small></div>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn burger" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
          <input className="search" placeholder="Search orders, customers…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="icon-btn" onClick={onToggleTheme} aria-label="Switch theme">{theme === "dark" ? "☀" : "☾"}</button>
          <button className="btn ghost" onClick={onLogout}>Sign out</button>
        </header>

        <div className="content">
          <div className="hello">
            <h1>Good to see you, {first}</h1>
            <p className="muted">Here is how {active.toLowerCase()} looks for this year.</p>
          </div>

          <div className="stats">
            {stats.map(([l, v, d, up]) => (
              <article className="card stat" key={l}>
                <small>{l}</small><strong>{v}</strong>
                <span className={up ? "up" : "down"}>{d}<em> vs last month</em></span>
              </article>
            ))}
          </div>

          <div className="grid2">
            <article className="card"><h3>Revenue</h3><p className="muted sm">Monthly, in thousands of dollars</p><Area data={REV} /></article>
            <article className="card"><h3>Traffic sources</h3><p className="muted sm">Where visitors come from</p><Donut /></article>
          </div>

          <article className="card">
            <h3>Recent orders</h3>
            <div className="tw">
              <table>
                <thead><tr><th>Order</th><th>Customer</th><th>Plan</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r[0]}>
                      <td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td>
                      <td><span className={`pill ${r[4].toLowerCase()}`}>{r[4]}</span></td>
                    </tr>
                  ))}
                  {!rows.length && <tr><td colSpan="5" className="muted">No orders match “{q}”. Clear the search to see all orders.</td></tr>}
                </tbody>
              </table>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
