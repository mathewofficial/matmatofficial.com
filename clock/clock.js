const zones = Intl.supportedValuesOf("timeZone");
const city = (zone) => zone.split("/").pop().replace(/_/g, " ");
const label = (zone) => `${city(zone)} (${zone.split("/")[0]})`;
const list = document.getElementById("clocks");
const input = document.getElementById("zone");
const error = document.getElementById("error");

for (const zone of zones) {
  const option = document.createElement("option");
  option.value = label(zone);
  document.getElementById("zones").append(option);
}

// Remember the chosen cities in this browser.
let chosen = ["Europe/Amsterdam", "Europe/London", "America/New_York", "Asia/Tokyo"];
try { chosen = JSON.parse(localStorage.getItem("clocks")) || chosen; } catch {}
const save = () => { try { localStorage.setItem("clocks", JSON.stringify(chosen)); } catch {} };

function draw() {
  list.replaceChildren(...chosen.map((zone) => {
    const li = document.createElement("li");
    li.dataset.zone = zone;
    const name = document.createElement("div");
    name.append(Object.assign(document.createElement("b"), { textContent: city(zone) }), document.createElement("span"));
    const remove = Object.assign(document.createElement("button"), { textContent: "✕" });
    remove.setAttribute("aria-label", `Remove ${city(zone)}`);
    remove.onclick = () => { chosen = chosen.filter((z) => z !== zone); save(); draw(); };
    li.append(name, document.createElement("time"), remove);
    return li;
  }));
  tick();
}

function tick() {
  const now = new Date();
  for (const li of list.children) {
    const timeZone = li.dataset.zone;
    li.querySelector("time").textContent = now.toLocaleTimeString("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" });
    li.querySelector("span").textContent = now.toLocaleDateString("en-GB", { timeZone, weekday: "long", day: "numeric", month: "short" });
  }
}

document.getElementById("add").onsubmit = (e) => {
  e.preventDefault();
  const typed = input.value.trim().toLowerCase();
  const zone = zones.find((z) => label(z).toLowerCase() === typed || city(z).toLowerCase() === typed);
  if (!zone) return (error.textContent = "City not found. Pick one from the list.");
  error.textContent = "";
  input.value = "";
  if (!chosen.includes(zone)) chosen.push(zone);
  save();
  draw();
};

draw();
setInterval(tick, 1000);
