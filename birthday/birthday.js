// The card is stored inside the link, so no database is needed.
const app = document.getElementById("app");
const form = document.getElementById("create");
const data = new URLSearchParams(location.search);

function el(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function confetti() {
  const colors = ["#6c8cff", "#ff6b9a", "#ffd35a", "#5fd068"];
  for (let i = 0; i < 90; i++) {
    const bit = el("i", "", "confetti");
    bit.style.left = Math.random() * 100 + "vw";
    bit.style.background = colors[i % colors.length];
    bit.style.animationDuration = 2 + Math.random() * 3 + "s";
    bit.style.animationDelay = Math.random() + "s";
    bit.onanimationend = () => bit.remove();
    document.body.append(bit);
  }
}

if (data.get("n")) {
  const card = el("div", "", "card-box");
  card.append(el("div", "🎂", "cake"), el("h1", `Happy birthday, ${data.get("n")}!`));
  if (data.get("m")) card.append(el("p", data.get("m")));
  if (data.get("f")) card.append(el("p", `From ${data.get("f")}`));
  const copy = el("button", "Copy link");
  copy.onclick = () =>
    navigator.clipboard.writeText(location.href).then(
      () => (copy.textContent = "Copied!"),
      () => prompt("Copy this link:", location.href)
    );
  const more = el("button", "More confetti");
  more.onclick = confetti;
  const own = el("a", "Make your own card");
  own.href = "./";
  app.replaceChildren(card, copy, " ", more, own);
  confetti();
} else {
  form.hidden = false;
  form.onsubmit = (e) => {
    e.preventDefault();
    const value = (id) => document.getElementById(id).value.trim();
    if (!value("name")) return;
    location.assign("?" + new URLSearchParams({ n: value("name"), m: value("msg"), f: value("from") }));
  };
}
