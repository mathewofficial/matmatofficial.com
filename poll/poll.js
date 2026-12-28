const app = document.getElementById("app");
const form = document.getElementById("create");
const error = document.getElementById("error");
const id = new URLSearchParams(location.search).get("id");

function el(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text; // keeps other people's text harmless
  if (className) node.className = className;
  return node;
}

async function call(name, body) {
  const r = await fetch(`${DB_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: DB_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(r.status);
  const text = await r.text();
  return text ? JSON.parse(text) : null;
}

// localStorage can be blocked; voting still works without it.
const voted = () => { try { return localStorage.getItem("poll-" + id); } catch { return null; } };
const remember = () => { try { localStorage.setItem("poll-" + id, "1"); } catch {} };

async function show(done = voted()) {
  const poll = await call("get_poll", { wanted: id });
  if (!poll) return app.replaceChildren(el("h1", "Poll not found."));
  const total = poll.votes.reduce((a, b) => a + b, 0);
  const list = el("div", "", "results");
  poll.options.forEach((option, i) => {
    const percent = total ? Math.round((poll.votes[i] / total) * 100) : 0;
    const button = el("button", done ? `${option}: ${percent}% (${poll.votes[i]})` : option, "option");
    button.disabled = Boolean(done);
    if (done) button.style.setProperty("--fill", percent + "%");
    button.onclick = async () => {
      list.querySelectorAll("button").forEach((b) => (b.disabled = true));
      try {
        await call("vote", { wanted: id, choice: i });
        remember();
        await show(true);
      } catch {
        list.querySelectorAll("button").forEach((b) => (b.disabled = false));
        alert("Couldn't save your vote. Try again.");
      }
    };
    list.append(button);
  });
  const copy = el("button", "Copy link");
  copy.onclick = () =>
    navigator.clipboard.writeText(location.href).then(
      () => (copy.textContent = "Copied!"),
      () => prompt("Copy this link:", location.href)
    );
  const own = el("a", "Make your own poll");
  own.href = "./";
  app.replaceChildren(el("h1", poll.question), el("p", `${total} votes`), list, copy, own);
}

if (!DB_URL) {
  app.append(el("p", "Polls aren't switched on yet. The database still needs to be set up."));
} else if (id) {
  show().catch(() => app.replaceChildren(el("h1", "Couldn't load this poll.")));
} else {
  form.hidden = false;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const question = document.getElementById("question").value.trim();
    const options = document.getElementById("options").value.split("\n").map((s) => s.trim()).filter(Boolean);
    if (!question || options.length < 2 || options.length > 6 || options.some((o) => o.length > 80))
      return (error.textContent = "Add a question and 2 to 6 short answers.");
    form.querySelector("button").disabled = true;
    try {
      const newId = await call("create_poll", { question, options });
      location.assign("?id=" + newId);
    } catch {
      error.textContent = "Couldn't save it. Try again.";
      form.querySelector("button").disabled = false;
    }
  };
}
