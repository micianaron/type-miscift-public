"use strict";
const $ = (id) => document.getElementById(id),
  all = (q) => [...document.querySelectorAll(q)],
  val = (id) => $(id).value,
  num = (id) => Number(val(id)),
  on = (id, f) => $(id)?.addEventListener("click", f),
  put = (id, v) => $(id) && ($(id).textContent = v);
const clock = (s) =>
  Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function download(name, data, type = "text/plain;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function copy(s) {
  try {
    await navigator.clipboard.writeText(s);
    notice("Copied");
  } catch {
    prompt("Copy this text", s);
  }
}
function notice(s) {
  let t = document.createElement("div");
  t.setAttribute("role", "status");
  t.style =
    "position:fixed;bottom:20px;left:5%;max-width:90%;background:#17242b;color:white;padding:12px 18px;border-radius:8px;z-index:10";
  t.textContent = s;
  document.body.append(t);
  setTimeout(() => t.remove(), 3200);
}
function read(id, fn) {
  if ($(id)) $(id).onchange = async () => {
    let f = $(id).files[0];
    if (!f) return;
    $(id).value = "";
    if (f.size > 500000)
      return notice("Choose a text file smaller than 500 KB.");
    try {
      fn(await f.text());
    } catch {
      notice("Could not read the file.");
    }
  };
}
const [task,variantId] = $("tool").dataset.route.split(":");
const bank = [
  [
    "The first train left before the bakery opened. At the bend in the river, a thin cloud of flour rose from the window and drifted over the empty street. Two cyclists stopped to watch the morning light move across the station roof.",
    "We packed the telescope in a blanket and walked beyond the last street lamp. By the time our eyes adjusted, the sky looked like a map that someone had kept folded in a pocket for years.",
    "By late afternoon the tide had covered every stone on the path. A small green boat moved between the islands. From the top of the hill, we could just make out the dog asleep beside the oars.",
  ],
  [
    "the one with and on in at this we like time to from her out back where can some will new day think so now many she first right as they get over these way or most other about us by make go see take year know",
  ],
  [
    "18 204 37 905 64 231 007 98 4421 9.75 41 270 82 110 981 52 34 76 80 216 55 73 482 60 127 96 09 56 317 808",
  ],
  [
    '"Wait," said Jo. "Which box?" The label read: 3 pens, 2 clips & 1 key. We checked the blue drawer (twice), but it was empty! Can you look upstairs?',
  ],
  [
    "as sad dad fall all ask lad flask salad dash hall shall glass gas lash ash had add flag dad sad glad half",
  ],
  [
    "La luz cruzaba la plaza cuando abrimos la puerta. Una niña dejó su bicicleta junto al árbol y corrió hacia el mercado. Al fondo de la calle, el panadero preparaba café para sus vecinos.",
  ],
  [
    "Le bateau quitte le port avant midi. Sur la rive, une petite fille regarde les oiseaux tourner au-dessus du marché. Son frère ouvre un livre et commence à lire à voix haute.",
  ],
  [""],
  [""],
];
const input = $("typed"),
  pass = $("passage"),
  duration = $("duration"),
  target = $("target");
const splitter = Intl.Segmenter
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : null;
const chars = (s) =>
  splitter
    ? Array.from(splitter.segment(s.normalize()), (x) => x.segment)
    : Array.from(s.normalize());
let base,
  tokens,
  typed,
  start,
  ended,
  attempts,
  wrong,
  fixes,
  misses,
  keys,
  historyRows = [],
  timer,
  variant = 0,
  correct,
  points;
try {
  historyRows = JSON.parse(localStorage.getItem("typing-history") || "[]");
  if($("store"))$("store").checked = localStorage.getItem("typing-save") === "1";
} catch {}
function historyView(){
 if(!$("scores"))return;
 const completed=historyRows.filter(r=>!r[6] && r.slice(1,4).join("|")===historyRows[0].slice(1,4).join("|"));
 put("best",completed.length?Math.max(...completed.map(r=>Number(r[4])))+" WPM · "+completed.length+" complete":"No completed scores saved.");
  const t = $("scores");
  t.replaceChildren();
  for (let row of [
    ["Date", "Passage", "Layout", "Seconds", "WPM", "Accuracy", "Status"],
    ...historyRows,
  ]) {
    let tr = t.insertRow();
    for (let v of row) tr.insertCell().textContent = v || "Complete";
  }
}
function save() {
  try {
    localStorage.setItem("typing-history", JSON.stringify(historyRows));
    if($("store"))localStorage.setItem("typing-save", $("store").checked ? "1" : "0");
  } catch {
    notice("Local score storage unavailable.");
  }
}
if($("store"))$("store").onchange = save;
on("wipe", () => {
  historyRows = [];
  save();
  historyView();
});
on("csv", () =>
  download(
    "scores.csv",
    [
      [
        "Date",
        "Passage",
        "Keyboard",
        "Duration (0 means full)",
        "WPM",
        "Accuracy",
        "Status",
      ],
      ...historyRows,
    ]
      .map((r) => r.join(","))
      .join("\n"),
    "text/csv",
  ),
);
function lock(v) {
  all(
    "#settings select,#settings button,[data-tab=custom],[data-tab=history]",
  ).forEach((b) => (b.disabled = v));
}
function draw() {
  target.replaceChildren();
  const from = Math.max(0, typed.length - 80),
    to = Math.min(tokens.length, typed.length + 450);
  for (let i = from; i < to; i++) {
    const el = document.createElement("span");
    el.textContent = tokens[i];
    el.className =
      i < typed.length
        ? tokens[i] === typed[i]
          ? "ok"
          : "bad"
        : i === typed.length
          ? "next"
          : "";
    target.append(el);
  }
  const active = target.querySelector(".next") || target.lastChild;
  if (active)
    target.scrollTop =
      active.offsetTop - target.firstChild.offsetTop - target.clientHeight / 3;
}
function reset() {
  clearInterval(timer);
  for(const b of all("[data-seconds]")) b.setAttribute("aria-pressed",String(b.dataset.seconds===duration.value));
  lock(false);
  $("new").disabled = [3, 5, 6, 7, 8].includes(pass.selectedIndex);
  ended = false;
  typed = [];
  start = 0;
  attempts = wrong = fixes = correct = 0;
  misses = new Set();
  keys = new Map();
  input.disabled = false;
  input.value = "";
  $("report").hidden = true;
  $("finish").disabled = true;
  const list = bank[pass.selectedIndex];
  base = list[variant % list.length];
  tokens = chars(base);
  put("unit", num("duration") ? "left" : "elapsed");
  put("time", clock(num("duration")));
  put("speed", 0);
  put("acc", "—");
  put("errors", 0);
  draw();
}
function score() {
  const limit = num("duration"),
    elapsed = Math.max(0.001, (performance.now() - start) / 1000),
    seconds = limit ? Math.min(limit, elapsed) : elapsed;
  points = Math.round((correct * 12) / Math.max(1, seconds));
  put("time", clock(limit ? Math.ceil(limit - seconds) : seconds));
  put("speed", points);
  put("acc", attempts ? (100 * (1 - wrong / attempts)).toFixed(1) + "%" : "—");
  put("errors", wrong);
  if (limit && elapsed >= limit && !ended) finish(false);
}
function finish(early) {
  if (ended || !start) return;
  ended = true;
  clearInterval(timer);
  score();
  lock(false);
  $("new").disabled = [3, 5, 6, 7, 8].includes(pass.selectedIndex);
  input.disabled = true;
  $("finish").disabled = true;
  $("report").hidden = false;
  put(
    "summary",
    (early ? "Early finish" : "Complete") +
      " · " +
      points +
      " WPM · " +
      correct +
      " correct characters · " +
      fixes +
      " deleted",
  );
  put(
    "miss",
    wrong
      ? "Missed keys — " +
          [...keys]
            .map(([key, n]) => (key === " " ? "Space" : key) + " × " + n)
            .join(", ")
      : "No missed keys.",
  );
  $("review").disabled = !misses.size;
  if ($("store").checked && pass.selectedIndex < 7) {
    historyRows.unshift([
      new Date().toISOString().slice(0, 10),
      val("passage"),
      val("layout"),
      val("duration"),
      points,
      $("acc").textContent,
      early ? "Early" : "",
    ]);
    historyRows = historyRows.slice(0, 100);
    save();
  }
}
function handle() {
  if (ended) return;
  if (start) {
    score();
    if (ended) return;
  }
  let next = chars(input.value);
  if (!start && !next.length) return;
  if (!start) {
    start = performance.now();
    lock(true);
    $("finish").disabled = false;
    timer = setInterval(score, 150);
  }
  if (num("duration")) {
    while (next.length + 180 >= tokens.length) tokens.push(" ", ...chars(base));
  } else if (next.length > tokens.length) {
    next.length = tokens.length;
    input.value = next.join("");
  }
  let i = 0;
  while (i < typed.length && i < next.length && typed[i] === next[i]) i++;
  fixes += typed.length - i;
  for (; i < next.length; i++) {
    attempts++;
    if (next[i] !== tokens[i]) {
      wrong++;
      keys.set(tokens[i], (keys.get(tokens[i]) || 0) + 1);
      let a = tokens[i] === " " ? Math.max(i - 1, 0) : i,
        b = a;
      while (a && tokens[a - 1] !== " ") a--;
      while (b < tokens.length && tokens[b] !== " ") b++;
      misses.add(tokens.slice(a, b).join(""));
    }
  }
  typed = next;
  correct = typed.filter((c, i) => c === tokens[i]).length;
  draw();
  score();
  if (!num("duration") && typed.length === tokens.length) finish(false);
}
if(input)input.onbeforeinput = (e) => {
  if (
    !e.isComposing &&
    (input.selectionStart !== input.value.length ||
      ![
        "insertText",
        "insertCompositionText",
        "deleteContentBackward",
      ].includes(e.inputType))
  )
    e.preventDefault();
};
if(input)input.oninput = (e) => {
  if (!e.isComposing) handle();
};
if(input)input.oncompositionend = handle;
if(input)input.onpaste = input.ondrop = (e) => e.preventDefault();
on("finish", () => finish(true));
on("reset", () => {
  reset();
  input.focus();
});
on("new", () => {
  variant++;
  let l = bank[pass.selectedIndex];
  if ([1, 2, 4].includes(pass.selectedIndex))
    l[0] = l[0]
      .split(" ")
      .sort(() => Math.random() - 0.5)
      .join(" ");
  reset();
  input.focus();
});
function special(i, s) {
  if (!s) return notice("Choose a passage first.");
  bank[i][0] = s;
  pass.options[i].disabled = false;
  pass.selectedIndex = i;
  duration.value = "0";
  input.closest("[data-panel]").hidden=false;
  reset();
  input.focus();
}
on("review", () => special(8, [...misses].join(" ")));
on("use", () => special(7, val("custom").trim().replace(/\s+/g, " ")));
on("export", () => download("practice.txt", val("custom")));
read("file", (s) => {
  if (s.length > 5000) return notice("Choose up to 5,000 characters.");
  $("custom").value = s;
});

if(task==="history"){historyView()}else{
 pass.onchange = duration.onchange = $("layout").onchange = reset;
 for (const b of all("[data-seconds]")) {
  b.onclick=()=>{duration.value=b.dataset.seconds; reset()};
 }
 if(task==="test"){
  if(variantId.startsWith("n"))pass.selectedIndex=Number(variantId.slice(1));
  else duration.value=variantId;
 }
 reset();
on("focus", () => {
  let active = document.body.classList.toggle("focused");
  put("focus", active ? "Exit focus" : "Focus view");
  input.focus();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("focused"))
    $("focus").click();
});
}
