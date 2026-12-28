// Short links need a free Supabase database (see countdown/setup.sql).
// Paste your project URL and publishable key here. Never paste the secret key.
const DB_URL = "";
const DB_KEY = "";

const app = document.getElementById("app");
const short = location.pathname.match(/^\/share\/([A-Za-z0-9]{7})\/?$/);

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text; // textContent keeps other people's titles harmless
  if (className) node.className = className;
  return node;
}

function db(path, body) {
  return fetch(`${DB_URL}/rest/v1/${path}`, {
    method: "POST",
    headers: { apikey: DB_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(body),
  }).then((r) => {
    if (!r.ok) throw new Error(r.status);
    return path.startsWith("rpc/") ? r.json() : null;
  });
}

function newId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  return Array.from(crypto.getRandomValues(new Uint32Array(7)), (n) => chars[n % chars.length]).join("");
}

// Without a database the countdown is stored inside the link itself (longer link).
const pack = (title, ends) => new URLSearchParams({ t: title, d: Date.parse(ends) }).toString();

function showCountdown(title, ends) {
  const end = new Date(ends);
  if (!title || isNaN(end)) return message("Countdown not found.");
  document.title = `${title} | Countdown`;

  const clock = el("div", "", "clock");
  const share = el("button", "Copy link");
  share.onclick = () =>
    navigator.clipboard.writeText(location.href).then(
      () => (share.textContent = "Copied!"),
      () => prompt("Copy this link:", location.href)
    );
  const another = el("a", "Make your own");
  another.href = "/countdown/";
  app.replaceChildren(el("h1", title), el("p", end.toLocaleString()), clock, share, another);

  function tick() {
    const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    if (!s) return (clock.textContent = "🎉 It's time!");
    const parts = [["days", s / 86400], ["hours", (s / 3600) % 24], ["min", (s / 60) % 60], ["sec", s % 60]];
    clock.replaceChildren(...parts.map(([name, n]) => {
      const box = el("div");
      box.append(el("b", String(Math.floor(n))), el("span", name));
      return box;
    }));
  }
  tick();
  setInterval(tick, 1000);
}

function message(text) {
  const home = el("a", "Make a countdown");
  home.href = "/countdown/";
  app.replaceChildren(el("h1", text), home);
}

function showForm() {
  const form = document.getElementById("create");
  form.hidden = false;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const title = form.elements.title.value.trim();
    const ends = new Date(form.elements.ends.value);
    const error = document.getElementById("error");
    if (!title || !(ends > Date.now())) return (error.textContent = "Add a name and a date in the future.");
    if (!DB_URL) return location.assign("/share/?" + pack(title, ends.toISOString()));
    form.querySelector("button").disabled = true;
    try {
      const id = newId();
      await db("countdowns", { id, title, ends: ends.toISOString() });
      location.assign(`/share/${id}`);
    } catch {
      error.textContent = "Couldn't save it. Try again.";
      form.querySelector("button").disabled = false;
    }
  };
}

const query = new URLSearchParams(location.search);
if (short) {
  db("rpc/get_countdown", { countdown_id: short[1] })
    .then(([c]) => showCountdown(c?.title, c?.ends))
    .catch(() => message("Couldn't load this countdown."));
} else if (query.has("d")) {
  showCountdown(query.get("t"), Number(query.get("d")));
} else if (document.getElementById("create")) {
  showForm();
} else {
  message("Page not found.");
}
