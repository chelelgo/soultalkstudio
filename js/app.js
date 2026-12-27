const $ = (s) => document.querySelector(s),
  KES = (n) => (n ? "KES " + n.toLocaleString() : "Free");
const store = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
};
const ALBUM = "https://photos.app.goo.gl/DmurLvNDVY9uDTBD6",
  IG = "https://www.instagram.com/studiosoultalk";
const PH = [
  "assets/images/photo-01.jpg",
  "assets/images/photo-02.jpg",
  "assets/images/photo-03.jpg",
  "assets/images/photo-04.jpg",
  "assets/images/photo-05.jpg",
  "assets/images/photo-06.jpg",
  "assets/images/photo-07.jpg",
  "assets/images/photo-08.jpg",
  "assets/images/photo-09.jpg",
  "assets/images/photo-10.jpg",
  "assets/images/photo-11.jpg",
  "assets/images/photo-12.jpg",
  "assets/images/photo-13.jpg",
  "assets/images/photo-14.jpg",
  "assets/images/photo-15.jpg",
  "assets/images/photo-16.jpg",
  "assets/images/photo-17.jpg",
  "assets/images/photo-18.jpg",
  "assets/images/photo-19.jpg",
  "assets/images/photo-20.jpg",
];
const IMG = {
  hero1: PH[7],
  hero2: PH[14],
  hero3: PH[4],
  ev3: PH[15],
  ev2: PH[7],
  b0: PH[18],
  b2: PH[16],
  b3: PH[13],
  arena: PH[19],
  g20: PH[4],
  g21: PH[10],
  g22: PH[15],
  g23: PH[5],
  g24: PH[13],
  g25: PH[14],
  g26: PH[16],
  g27: PH[17],
  g28: PH[11],
  g29: PH[6],
  g210: PH[12],
  g211: PH[3],
};
const PH2 = [
  "assets/images/photo-21.jpg",
  "assets/images/photo-22.jpg",
  "assets/images/photo-23.jpg",
  "assets/images/photo-24.jpg",
  "assets/images/photo-25.jpg",
  "assets/images/photo-26.jpg",
  "assets/images/photo-27.jpg",
  "assets/images/photo-28.jpg",
  "assets/images/photo-29.jpg",
  "assets/images/photo-30.jpg",
  "assets/images/photo-31.jpg",
  "assets/images/photo-32.jpg",
  "assets/images/photo-33.jpg",
  "assets/images/photo-34.jpg",
  "assets/images/photo-35.jpg",
  "assets/images/photo-36.jpg",
  "assets/images/photo-37.jpg",
  "assets/images/photo-38.jpg",
  "assets/images/photo-39.jpg",
];
Object.assign(IMG, {
  about: PH2[1],
  ev1: PH2[12],
  b1: PH2[14],
  g10: PH2[3],
  g11: PH2[4],
  g12: PH2[2],
  g13: PH2[16],
  g14: PH2[6],
  g15: PH2[17],
  g16: PH2[8],
  g17: PH2[9],
  g18: PH2[7],
  g19: PH2[10],
  g110: PH2[11],
  g111: PH2[5],
});
Object.assign(IMG, {
  m0: "assets/images/merch-tee.jpg",
  m1: "assets/images/merch-hoodie.jpg",
  m2: "assets/images/merch-tote.jpg",
  m3: "assets/images/merch-trucker-cap.jpg",
});
const ph = (k, l, c = "") =>
  IMG[k]
    ? `<img src="${IMG[k]}" alt="${l}" class="${c} w-full h-full object-cover" style="object-position:center 30%" loading="lazy">`
    : `<div class="ph ${c} w-full h-full">${l}</div>`;
let tickets = store.get("st_tix", []),
  cart = [],
  co = null,
  PC = null;
const EV = [
  {
    id: 3,
    up: 1,
    title: "Soul Talk Edition 04: Healing Out Loud",
    date: "2027-02-12T15:00",
    venue: "Nairobi, Kenya",
    cap: 130,
    booked: 31,
    price: 500,
    desc: "Our next ticketed gathering: honest conversations, peer circles and community. Date and venue are placeholders until confirmed.",
  },
  {
    id: 2,
    title: "Edition 03 — Suicide Prevention Among Us",
    date: "2026-10-03T14:00",
    venue: "Mamba Village, Nairobi",
    desc: "A deeply moving community gathering centred on open conversation, hope, solidarity and breaking the silence around suicide prevention.",
  },
  {
    id: 4,
    title: "Edition 02 — Soul Talk at Multimedia University",
    date: "2026-05-25T09:00",
    when: "25 – 29 May 2026",
    venue: "Multimedia University of Kenya",
    desc: "Soul Talk went to campus for five days of conversation and connection with students at Multimedia University of Kenya.",
  },
  {
    id: 1,
    title: "Edition 01 — Soul Talk Potluck Picnic",
    date: "2026-05-23T14:00",
    venue: "Uhuru Park, Nairobi",
    desc: "More than a picnic: a beautiful day of connection, conversations, laughter, and creating a space where everyone could simply be themselves.",
  },
];
const ACT = [
  ["🎲", "Games"],
  ["🎁", "Gifts"],
  ["🤝", "Networking"],
  ["🎤", "Soul Arena"],
  ["🍽️", "Eating & Refreshments"],
  ["🎨", "Color Fest"],
  ["🎶", "Karaoke"],
];
const bk = store.get("st_bk", {});
EV.forEach((e) => {
  if (bk[e.id] != null) e.booked = bk[e.id];
});
const ev = (id) => EV.find((e) => e.id == id),
  left = (e) => Math.max(0, e.cap - e.booked);
const fmt = (d) => new Date(d).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
const fmtT = (d) => fmt(d) + " · " + new Date(d).toLocaleTimeString("en-KE", { hour: "numeric", minute: "2-digit" });
function toast(m) {
  const t = $("#toast");
  t.textContent = m;
  t.classList.remove("hidden");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.add("hidden"), 2500);
}
function closeM() {
  $("#modal").innerHTML = "";
}
function modal(h) {
  $("#modal").innerHTML =
    `<div class="ov" onclick="if(event.target===this)closeM()"><div class="sheet" role="dialog" aria-modal="true">${h}</div></div>`;
}
const X = `<button class="btn bo !px-3" onclick="closeM()" aria-label="Close">✕</button>`;
const hd = (t, s = "") =>
  `<div class="flex justify-between items-start gap-3"><div><h3 class="text-xl">${t}</h3>${s ? `<p class="text-sm mut mt-1">${s}</p>` : ""}</div>${X}</div>`;
/* nav */
const NAV = [
    ["home", "Home"],
    ["about", "About Us"],
    ["events", "Events"],
    ["programs", "Our Programs"],
    ["blog", "Blog"],
    ["gi", "Get Involved"],
    ["contact", "Contact"],
  ],
  GI = [
    ["sponsor", "Sponsor an Event"],
    ["donate", "Donate"],
    ["merch", "Buy Merchandise"],
  ];
function drawNav(p) {
  const gi = GI.some((g) => g[0] == p);
  $("#nav").innerHTML = NAV.map(([k, l]) =>
    k == "gi"
      ? `<div class="gi relative"><span class="nl ${gi ? "on" : ""}" onclick="this.parentNode.classList.toggle('open')">${l} ▾</span><div class="dd">${GI.map((g) => `<a href="#${g[0]}" onclick="this.closest('.gi').classList.remove('open')">${g[1]}</a>`).join("")}</div></div>`
      : `<a class="nl ${p == k ? "on" : ""}" href="#${k}">${l}</a>`,
  ).join("");
  $("#mm").innerHTML =
    [...NAV.filter((n) => n[0] != "gi"), ...GI]
      .map(
        ([k, l]) =>
          `<a class="py-3 font-semibold ${p == k ? "text-pink-600" : ""}" href="#${k}" onclick="mm(1)">${l}</a>`,
      )
      .join("") +
    `<a id="mmt" class="py-3 font-semibold" href="#" onclick="mm(1);wallet();return false">My Tickets${tickets.length ? " (" + tickets.length + ")" : ""}</a>`;
}
function mm(c) {
  const m = $("#mm");
  c ? m.classList.add("hidden") : m.classList.toggle("hidden");
}
function badge() {
  const m = $("#mmt");
  if (m) m.textContent = "My Tickets" + (tickets.length ? " (" + tickets.length + ")" : "");
  const b = $("#bd");
  b.textContent = tickets.length;
  b.classList.toggle("hidden", !tickets.length);
  b.classList.toggle("inline-flex", !!tickets.length);
}
/* helpers */
const S = (dark, h) =>
  `<section class="${dark ? "dark" : "bg-white"} py-16 sm:py-20"><div class="wrap">${h}</div></section>`;
const T = (t, s, d) =>
  `<h2 class="text-3xl sm:text-5xl">${t}</h2>${s ? `<p class="${d ? "" : "mut"} mt-3 max-w-2xl">${s}</p>` : ""}`;
const F = (id, fs, btn) =>
  `<form id="${id}" class="grid gap-3" novalidate>${fs
    .map(([n, l, t]) =>
      t.includes("|")
        ? `<select name="${n}" class="inp">${t
            .split("|")
            .map((o) => `<option>${o}</option>`)
            .join("")}</select>`
        : t == "area"
          ? `<textarea name="${n}" rows="3" class="inp" placeholder="${l}"></textarea>`
          : `<input name="${n}" type="${t}" class="inp" placeholder="${l}" ${t == "tel" ? 'value="+254"' : ""}>`,
    )
    .join(
      "",
    )}<input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0"><button class="btn bp">${btn}</button><p class="text-xs mut">By sending this form you agree to Soul Talk contacting you about your request. We never sell your data.</p><p class="err"></p></form>`;
async function send(type, d, extra) {
  const body = {
    form_type: type,
    name: d.name || "",
    email: d.email || "",
    phone: d.phone || "",
    website: d.website || "",
    details: { ...extra },
  };
  for (const k in d) if (!["name", "email", "phone", "website"].includes(k)) body.details[k] = d[k];
  const r = await fetch("/api/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error(j.error || "Something went wrong");
  return j;
}
function bind(id, ok, type, extra) {
  const f = $("#" + id);
  f.onsubmit = async (e) => {
    e.preventDefault();
    const d = {},
      er = [];
    for (const el of f.elements) {
      if (!el.name) continue;
      d[el.name] = el.value.trim();
      if (el.name == "website" || el.tagName == "TEXTAREA" || el.tagName == "SELECT" || el.tagName == "BUTTON")
        continue;
      if (!d[el.name]) er.push("Please fill in all fields.");
      else if (el.type == "email" && !/^\S+@\S+\.\S+$/.test(d[el.name])) er.push("Enter a valid email.");
      else if (el.type == "tel" && d[el.name].replace(/\D/g, "").length < 12) er.push("Enter a valid +254 number.");
    }
    const err = f.querySelector(".err"),
      btn = f.querySelector("button.bp");
    if (er.length) {
      err.textContent = er[0];
      return;
    }
    err.textContent = "";
    btn.disabled = true;
    const label = btn.textContent;
    btn.textContent = "Sending…";
    try {
      await send(type, d, extra);
      f.outerHTML = `<div class="text-center p-6"><div class="text-4xl">✅</div><p class="mt-2 font-bold">${ok}</p><p class="text-sm mut mt-2">Check your inbox (and spam folder) for a confirmation email.</p></div>`;
    } catch (x) {
      err.textContent = "We couldn’t send this right now. Please try again, or WhatsApp us on +254 748 432360.";
      btn.disabled = false;
      btn.textContent = label;
    }
  };
}
const PROGS = [
  "Peer Support Circles",
  "The Soul Arena",
  "Campus & Youth Outreach",
  "Crisis Awareness & First-Responder Education",
];
function fm(title, sub, fs, btn, ok, type, extra) {
  modal(hd(title, sub) + '<div class="mt-4">' + F("mf", fs, btn) + "</div>");
  bind("mf", ok, type, extra);
}
const accHTML = () =>
  [
    ["Confidentiality", "What is shared here stays here. Take the lessons, leave the stories."],
    ["Speak From the “I”", "Share your own experience instead of advising others."],
    ["Active Listening", "Listen to understand, not to reply. Silence is welcome."],
    ["Come As You Are", "No performance needed. Pass, pause or step out any time."],
  ]
    .map(
      (a) =>
        `<div class="rounded-2xl border border-neutral-700"><button class="w-full min-h-[44px] flex justify-between px-5 py-3 font-bold text-left" onclick="const p=this.nextElementSibling;p.classList.toggle('hidden');this.lastChild.textContent=p.classList.contains('hidden')?'+':'–'">${a[0]}<span style="color:var(--pk)">+</span></button><p class="hidden px-5 pb-4 text-sm mut">${a[1]}</p></div>`,
    )
    .join("");
const evCard = (e) =>
  `<article class="card p-4 flex flex-col"><div class="zm rounded-2xl h-44">${ph("ev" + e.id, e.up ? "Edition 04 · Tickets open" : e.venue)}</div><div class="flex gap-2 mt-4"><span class="pill ${e.up ? "" : "k"}">${e.up ? "Upcoming" : "Past edition"}</span><span class="pill">${e.when || fmt(e.date)}</span></div><h3 class="text-lg mt-3 leading-snug">${e.title}</h3><p class="text-sm mut mt-1">📍 ${e.venue}</p><p class="text-sm mut mt-2 flex-1">${e.desc}</p><div class="flex gap-2 mt-4"><button class="btn bo flex-1" onclick="detail(${e.id})">${e.up ? "Event Details" : "View Recap"}</button>${e.up ? `<button class="btn bp flex-1" onclick="checkout(${e.id})">Get Tickets</button>` : ""}</div>${e.up ? `<a class="btn bo w-full mt-2" href="${polepole(e.title)}" target="_blank" rel="noopener">Lipa Polepole</a>` : ""}</article>`;
/* pages */

/* Home page sections that link to the other pages */
const polepole = (title) =>
  "https://wa.me/254748432360?text=" +
  encodeURIComponent("Hi Soul Talk, I would like to pay for " + title + " through Lipa Polepole.");
function homeBlog() {
  return S(
    0,
    `<div class="flex flex-wrap items-end justify-between gap-4"><div>${T("From the blog", "Stories, recaps and mental health conversations.")}</div><a href="#blog" class="btn bo">All articles</a></div><div class="grid md:grid-cols-3 gap-5 mt-8">${ART.slice(
      0,
      3,
    )
      .map(
        (a, i) =>
          `<a href="#post-${i}" class="card p-4 block"><div class="rounded-2xl overflow-hidden zm h-44">${ph("b" + i, a[1])}</div><span class="pill mt-4">${a[0]}</span><h3 class="text-lg mt-3 leading-snug">${a[1]}</h3><p class="text-sm font-bold mt-3" style="color:var(--pk)">Read more →</p></a>`,
      )
      .join("")}</div>`,
  );
}
function homeAbout() {
  return `<section class="py-16 sm:py-20" style="background:#FAFAFA"><div class="wrap grid lg:grid-cols-2 gap-10 items-center"><div class="rounded-3xl overflow-hidden zm h-72 sm:h-96">${ph("about", "Soul Talk community")}</div><div><span class="pill">About us</span><h2 class="text-3xl sm:text-5xl mt-4">Why Soul Talk exists</h2><p class="mut mt-4 text-lg">Soul Talk began with a simple belief: people open up when they don’t have to pretend. From potluck picnics to campus gatherings, we meet in real places, share honestly and listen without judging. You don’t need the right words or a polished story. Come as you are.</p><div class="flex flex-wrap gap-3 mt-7"><a href="#about" class="btn bp">Read our story</a><a href="#programs" class="btn bo">Our programs</a></div></div></div></section>`;
}
function homeInvolved() {
  return S(
    1,
    T("Get involved", "Help us keep safe spaces open to everyone.", 1) +
      `<div class="grid md:grid-cols-2 gap-5 mt-8"><div class="dk p-7"><div class="rounded-2xl overflow-hidden h-44">${ph("g21", "Soul Talk gathering")}</div><h3 class="text-2xl mt-4">Sponsor an event</h3><p class="mut mt-2">Put your brand behind real conversations and help fund free community seats.</p><a href="#sponsor" class="btn bp mt-6">Sponsor an Event</a></div><div class="dk p-7"><div class="rounded-2xl overflow-hidden h-44">${ph("g12", "Soul Talk community")}</div><h3 class="text-2xl mt-4">Donate</h3><p class="mut mt-2">Every gift funds free seats, safe-space materials and mental health outreach.</p><a href="#donate" class="btn bw mt-6">Donate</a></div></div>`,
  );
}
function homeMerch() {
  const items = [
    ["Soul Talk Studio Tee", "KES 1,200"],
    ["Soul Talk Studio Hoodie", "KES 2,500"],
    ["Soul Talk Studio Tote", "KES 700"],
    ["Soul Talk Trucker Cap", "KES 800"],
  ];
  return S(
    0,
    `<div class="flex flex-wrap items-end justify-between gap-4"><div>${T("Buy merchandise", "Wear the conversation.")}</div><a href="#merch" class="btn bp">Shop merchandise</a></div><div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-8">${items
      .map(
        (p, i) =>
          `<a href="#merch" class="card p-3 block"><div class="rounded-2xl overflow-hidden zm" style="aspect-ratio:4/5;background:#eee">${ph("m" + i, p[0])}</div><div class="mt-3 text-sm font-bold leading-snug">${p[0]}</div><div class="text-sm mut">${p[1]}</div></a>`,
      )
      .join("")}</div>`,
  );
}
const P = {
  home: () =>
    `<section class="wrap py-14 grid lg:grid-cols-2 gap-10 items-center"><div><h1 class="text-[clamp(1.55rem,7.6vw,2.2rem)] sm:text-6xl lg:text-7xl leading-[1.04]">Creating safe spaces for <span style="color:var(--pk)">meaningful</span> conversations.</h1><p class="mut text-lg mt-5 max-w-lg">Honest dialogue, peer support, and unforgettable community gatherings across Kenya—where everyone can simply be themselves.</p><div class="flex flex-wrap gap-3 mt-7"><a href="#events" class="btn bp">Explore Events</a><a href="#sponsor" class="btn bo">Get Involved</a></div></div>
<div class="relative grid grid-cols-6 grid-rows-2 gap-3 h-[300px] sm:h-[380px] mb-10 lg:mb-0"><div class="col-span-4 row-span-2 rounded-3xl overflow-hidden zm">${ph("hero1", "Soul Arena · Mamba Village")}</div><div class="col-span-2 rounded-3xl overflow-hidden zm">${ph("hero2", "Uhuru Park Picnic")}</div><div class="col-span-2 rounded-3xl overflow-hidden zm">${ph("hero3", "Karaoke & Color Fest")}</div>
<div class="absolute -bottom-6 left-3 right-3 sm:left-8 sm:right-auto sm:w-72 dark rounded-2xl p-4 shadow-xl"><div class="text-[11px] font-bold tracking-widest" style="color:var(--pk)">NEXT EDITION</div><div class="font-bold mt-1">Healing Out Loud</div><div class="text-xs mut">${fmt(ev(3).date)} · Nairobi</div><button class="btn bp w-full mt-3" onclick="checkout(3)">Reserve Seat</button></div></div></section>` +
    S(
      1,
      `<div class="grid sm:grid-cols-3 gap-6 text-center">${[
        ["3+", "Milestone Editions in Nairobi"],
        ["Safe", "Peer-Led Spaces"],
        ["100%", "Judgment-Free Community"],
      ]
        .map(
          (s) =>
            `<div><div class="dsp text-6xl" style="color:var(--pk)">${s[0]}</div><div class="mut mt-1">${s[1]}</div></div>`,
        )
        .join("")}</div>`,
    ) +
    homeAbout() +
    S(
      0,
      T("Editions", "Recaps from where we’ve been, and where we’re headed.") +
        `<div class="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">${EV.map(evCard).join("")}</div>`,
    ) +
    homeInvolved() +
    homeMerch() +
    homeBlog() +
    S(
      1,
      `<div class="grid lg:grid-cols-2 gap-10"><div>${T("Community agreements", "So you feel safe before you arrive.", 1)}<div class="grid gap-3 mt-6">${accHTML()}</div></div><div>${T("Voices", "", 1)}<div class="grid gap-4 mt-6">${["“I said ‘I’m not okay’ out loud and nobody flinched.” — Brian", "“I came for the picnic. I stayed for the people.” — Wanjiru", "“Soul Arena made me feel less alone.” — Anonymous"].map((q) => `<div class="dk p-5 text-sm">${q}</div>`).join("")}</div></div></div>`,
    ),
  member: () =>
    `<section class="relative dark overflow-hidden"><div class="absolute inset-0">${ph("ev3", "Soul Talk community")}</div><div class="absolute inset-0" style="background:linear-gradient(90deg,rgba(10,10,10,.92),rgba(10,10,10,.6) 60%,rgba(10,10,10,.35))"></div><div class="wrap relative py-24 sm:py-32"><span class="pill">Membership</span><h1 class="text-4xl sm:text-6xl mt-4 max-w-3xl">Be a member of Soul Talk</h1><p class="mt-5 max-w-2xl text-lg text-neutral-200">Become part of a community that listens. Members get closer access to our gatherings, our circles and the people behind them.</p><button class="btn bp mt-7" onclick="joinM()">Become a Member</button></div></section>` +
    S(
      0,
      T("Benefits &amp; perks", "Everything that comes with being part of the Soul Talk family.") +
        `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">${[
          ["🎟️", "Early access to tickets", "Get first access to every edition before tickets open to the public."],
          ["💸", "Member perks", "Special member offers on events and Soul Talk merchandise."],
          ["🤝", "Members-only circles", "Join smaller, moderated peer support circles and check-ins."],
          ["💬", "Private community", "A members’ WhatsApp community to stay connected between events."],
          ["🎤", "Priority at Soul Arena", "First pick of open-mic and storytelling slots at our editions."],
          ["🌱", "Help shape Soul Talk", "Suggest themes, vote on topics and volunteer at our gatherings."],
        ]
          .map(
            (p, i) =>
              `<div class="${i % 4 == 0 ? "dark rounded-3xl" : "card"} p-6"><div class="text-3xl">${p[0]}</div><h3 class="text-xl mt-4">${p[1]}</h3><p class="mt-2 text-sm mut">${p[2]}</p></div>`,
          )
          .join("")}</div>`,
    ) +
    S(
      1,
      `<div class="grid md:grid-cols-3 gap-6 text-center">${[
        ["1", "Sign up", "Tell us who you are and how you’d like to be involved."],
        ["2", "Get welcomed", "We’ll reach out with your member details and next steps."],
        ["3", "Show up", "Enjoy early access, members-only circles and a community that has your back."],
      ]
        .map(
          (x) =>
            `<div><div class="dsp text-5xl" style="color:var(--pk)">${x[0]}</div><h3 class="text-xl mt-2">${x[1]}</h3><p class="mut text-sm mt-2">${x[2]}</p></div>`,
        )
        .join(
          "",
        )}</div><div class="text-center mt-12"><h2 class="text-3xl sm:text-4xl">Ready to belong?</h2><p class="mut mt-3">Join Soul Talk today and be part of the conversation.</p><button class="btn bp mt-6" onclick="joinM()">Become a Member</button></div>`,
    ),
  about: () =>
    `<section class="relative dark overflow-hidden"><div class="absolute inset-0">${ph("about", "Soul Talk community")}</div><div class="absolute inset-0" style="background:linear-gradient(90deg,rgba(10,10,10,.92),rgba(10,10,10,.6) 60%,rgba(10,10,10,.35))"></div><div class="wrap relative py-24 sm:py-36"><span class="pill">About us</span><h1 class="text-4xl sm:text-6xl mt-4 max-w-3xl">Why Soul Talk exists</h1><p class="mt-5 max-w-2xl text-lg text-neutral-200">Mental health stigma keeps too many Kenyans silent. Soul Talk breaks it with warmth, peer connection and real-life community, not sterile clinical settings. We create spaces where talking about how you really feel is normal, welcome and even joyful.</p></div></section>` +
    S(
      1,
      T("Our pillars", "", 1) +
        `<div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">${[
          ["🧠", "Mental Health Awareness"],
          ["🤝", "Peer Support"],
          ["🏡", "Safe Community Spaces"],
          ["🎤", "Impactful Live Events"],
        ]
          .map(
            (p, i) =>
              `<div class="${i % 2 ? "bp" : "dk"} rounded-3xl p-6 min-h-[170px]"><div class="text-3xl">${p[0]}</div><h3 class="text-xl mt-6">${p[1]}</h3></div>`,
          )
          .join("")}</div>`,
    ) +
    S(
      0,
      T("The Safe Space Code") +
        `<div class="grid md:grid-cols-3 gap-5 mt-8">${[
          ["Confidentiality", "What’s shared stays in the room."],
          ["Active Listening", "Hear to understand, not to fix."],
          ["Come As You Are", "No masks, no performance."],
        ]
          .map(
            (c) =>
              `<div class="card p-6"><h3 class="text-xl">${c[0]}</h3><p class="mut mt-2 text-sm">${c[1]}</p></div>`,
          )
          .join("")}</div>`,
    ),
  events: () =>
    S(
      0,
      T("Events", "Past milestones and upcoming ticketed gatherings.") +
        `<div id="tabs" class="flex gap-2 overflow-x-auto py-6">${["All Events", "Upcoming (Get Tickets)", "Past Editions"].map((t, i) => `<button class="btn whitespace-nowrap ${i ? "bo" : "bp"}" onclick="flt(${i},this)">${t}</button>`).join("")}</div><div id="eg" class="grid md:grid-cols-2 lg:grid-cols-3 gap-5">${EV.map(evCard).join("")}</div>`,
    ),
  programs: () =>
    S(
      0,
      T("Our programs", "Ongoing initiatives beyond single events.") +
        `<div class="grid md:grid-cols-2 gap-5 mt-8">${[
          ["Peer Support Circles", "Small, moderated check-in groups in Nairobi."],
          ["The Soul Arena", "Open-floor storytelling, spoken word and raw Q&A."],
          ["Campus & Youth Outreach", "Taking the conversation to universities and young adults."],
          [
            "Crisis Awareness & First-Responder Education",
            "Equipping friends to spot warning signs and support loved ones.",
          ],
        ]
          .map(
            (p, i) =>
              `<div class="${i % 3 ? "card" : "dark rounded-3xl"} p-7 flex flex-col"><h3 class="text-2xl">${p[0]}</h3><p class="${i % 3 ? "mut" : "mut"} mt-2 flex-1">${p[1]}</p><button class="btn ${i % 3 ? "bk" : "bp"} mt-5 self-start" onclick="prog(${i})">Join Program / Register Interest</button></div>`,
          )
          .join("")}</div>`,
    ),
  blog: () =>
    S(
      0,
      T("Blog", "Stories, recaps and practical care.") +
        `<div class="flex gap-2 overflow-x-auto py-6">${["All Articles", "Event Recaps", "Mental Health", "Peer Stories"].map((t, i) => `<button class="btn whitespace-nowrap ${i ? "bo" : "bp"}" onclick="bf('${t}',this)">${t}</button>`).join("")}</div><div id="bg" class="grid md:grid-cols-2 gap-5"></div>`,
    ),
  sponsor: () =>
    S(
      0,
      T("Sponsor an Event", "Partner with us to put your brand behind real conversations and free community seats.") +
        `<div class="grid md:grid-cols-3 gap-5 mt-8">${[
          ["Community Ally", "KES 5,000", "Logo on event page & socials; 5 free community seats funded."],
          ["Soul Arena Sponsor", "KES 15,000", "Naming of the Soul Arena segment; stage mentions; 20 seats funded."],
          [
            "Headline Edition Partner",
            "KES 30,000",
            "Headline billing, activation space, impact report; 50 seats funded.",
          ],
        ]
          .map(
            (t, i) =>
              `<div class="${i == 2 ? "dark" : "card"} rounded-3xl p-6"><h3 class="text-xl">${t[0]}</h3><div class="dsp text-3xl mt-2" style="color:var(--pk)">${t[1]}</div><p class="text-sm ${i == 2 ? "mut" : "mut"} mt-3">${t[2]}</p></div>`,
          )
          .join(
            "",
          )}</div><p class="text-xs mut mt-3">Tier prices are illustrative; adjust to your sponsorship deck.</p><div class="card p-6 mt-8 max-w-xl"><h3 class="text-xl mb-3">Request Sponsorship Deck / Partner With Us</h3>${F(
          "sp",
          [
            ["name", "Contact name", "text"],
            ["org", "Organisation", "text"],
            ["email", "Work email", "email"],
            ["tier", "", "Community Ally|Soul Arena Sponsor|Headline Edition Partner"],
            ["msg", "Tell us about your goals", "area"],
          ],
          "Request deck",
        )}</div>`,
    ),
  donate: () =>
    S(
      0,
      `<div class="grid lg:grid-cols-2 gap-10"><div>${T("Donate", "Your gift funds free community seats, safe-space materials and mental health outreach.")}</div><div class="card p-6"><div id="am" class="grid grid-cols-2 gap-2">${[500, 1000, 2500, 5000].map((a) => `<button class="btn bo" onclick="pick(${a},this)">KES ${a.toLocaleString()}</button>`).join("")}<button class="btn bo col-span-2" onclick="pick(0,this)">Custom Amount</button></div><input id="ca" type="number" min="50" class="inp mt-3 hidden" placeholder="Enter amount in KES"><p id="de" class="err mt-2"></p><button class="btn bp w-full mt-4" onclick="donate()">Donate with M-Pesa</button></div></div>`,
    ),
  merch: () =>
    S(
      0,
      T("Merchandise", "Wear the conversation.") +
        `<button class="btn bk mt-4" onclick="cartView()">🛍 Cart (<span id="cc">0</span>)</button><div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">${[
          ["“Soul Talk Studio” Heavyweight Oversized Tee (Black / White)", 1200, "👕", 1],
          ["“Soul Talk Studio” Embroidered Hoodie (Black, Pink Puff Print)", 2500, "🧥", 1],
          ["“Soul Talk Studio” Canvas Tote Bag", 700, "👜", 0],
          ["Soul Talk Trucker Cap (Black, One Size)", 800, "🧢", 0],
        ]
          .map(
            (p, i) =>
              `<div class="card p-4 flex flex-col"><div class="rounded-2xl overflow-hidden zm" style="aspect-ratio:4/5;background:#eee">${IMG["m" + i] ? `<img src="${IMG["m" + i]}" alt="${p[0].replace(/"/g, "")}" class="w-full h-full object-cover" loading="lazy">` : `<div class="ph h-full text-5xl">${p[2]}</div>`}</div><h3 class="text-sm mt-3 flex-1 leading-snug">${p[0]}</h3><div class="font-bold mt-2">${KES(p[1])}</div>${p[3] ? `<div class="flex gap-1 mt-3" id="sz${i}">${["S", "M", "L", "XL"].map((s) => `<button class="btn bo !min-h-[40px] !px-0 flex-1 ${s == "M" ? "!bg-black !text-white" : ""}" onclick="sz(${i},this)">${s}</button>`).join("")}</div>` : ""}<button class="btn bp mt-3" onclick="addC(${i},'${p[0].replace(/'/g, "’").replace(/"/g, "")}',${p[1]},${p[3]})">Add to Cart</button></div>`,
          )
          .join("")}</div>`,
    ),
  contact: () =>
    `<section class="grid lg:grid-cols-2"><div class="p-6 sm:p-14 bg-white"><h2 class="text-4xl">Get in touch</h2><div class="mt-6">${F(
      "ct",
      [
        ["name", "Name", "text"],
        ["email", "Email", "email"],
        ["phone", "Phone", "tel"],
        ["type", "", "General|Event Ticketing|Media/Press|Volunteer"],
        ["msg", "Message", "area"],
      ],
      "Send message",
    )}</div></div><div class="dark p-6 sm:p-14"><h3 class="text-2xl">Find us</h3><a class="block mt-3 underline" href="${IG}" target="_blank" rel="noopener">@studiosoultalk on Instagram</a><a class="block mt-3 underline" href="tel:+254748432360">📞 +254 748 432360</a><p class="mut mt-1">📍 Nairobi, Kenya</p><div class="dk p-5 mt-8"><h3 class="text-lg" style="color:var(--pk)">Immediate Mental Health Crisis Helplines in Kenya</h3><div class="grid gap-2 mt-3 text-sm"><a href="tel:+254722178177" class="btn bw justify-between flex-wrap !py-3 text-left">Befrienders Kenya <b>+254 722 178 177</b></a><a href="tel:1199" class="btn bw justify-between flex-wrap !py-3 text-left">Kenya Red Cross <b>1199</b></a><a href="tel:080022000" class="btn bw justify-between flex-wrap !py-3 text-left">Chiromo Hospital Group 24/7 <b>0800 22 000</b></a></div></div></div></section>`,
};
const ART = [
  [
    "Event Recaps",
    "Inside Mamba Village: What October 3rd Taught Us About Suicide Prevention Among Us",
    "On 3 October, Mamba Village became a place where silence broke. Through Soul Arena conversations, games, karaoke and quiet moments, we learned that prevention starts with presence: noticing, asking and staying.\n\nIf someone you love is struggling, ask directly, listen without fixing, and connect them to help. In Kenya, Befrienders Kenya (+254 722 178 177) is there.",
  ],
  [
    "Event Recaps",
    "More Than a Picnic: Reflecting on Our First Gathering at Uhuru Park",
    "On 23 May we laid blankets on the grass at Uhuru Park and simply talked. It was more than a picnic: a day of connection, laughter and a space where everyone could be themselves.\n\nThat first circle proved the idea: people open up when they feel safe, and safety is built with small, kind choices.",
  ],
  [
    "Mental Health",
    "How to Check In on a Strong Friend (And Really Mean It)",
    "Strong friends often say “I’m fine” fastest. Try a specific, low-pressure check-in: “You’ve seemed quiet lately; how are you really?” Then wait. Silence is an invitation.\n\nDon’t rush to fix. Say “thank you for telling me,” ask what would help, and follow up in a few days. Consistency says more than any speech.",
  ],
  [
    "Peer Stories",
    "Why Safe Spaces Matter: The Power of Peer Support in Kenya",
    "Peer support works because shared experience dissolves shame. When someone says “me too,” isolation loosens.\n\nSafe spaces need agreements: confidentiality, speaking from the “I”, and active listening. They are not a replacement for professional care, but they are often the first door people are brave enough to open.",
  ],
];
function bf(c, b) {
  [...b.parentNode.children].forEach((x) => (x.className = "btn whitespace-nowrap bo"));
  b.className = "btn whitespace-nowrap bp";
  $("#bg").innerHTML = ART.map((a, i) => [a, i])
    .filter(([a]) => c == "All Articles" || a[0] == c)
    .map(
      ([a, i]) =>
        `<article class="card p-4 cursor-pointer" onclick="location.hash='post-${i}'"><div class="zm rounded-2xl h-40">${ph("b" + i, a[0])}</div><span class="pill mt-4">${a[0]}</span><h3 class="text-lg mt-2 leading-snug">${a[1]}</h3><p class="text-sm font-bold mt-3" style="color:var(--pk)">Read article →</p></article>`,
    )
    .join("");
}
function art(i) {
  const a = ART[i];
  modal(
    hd(a[1], a[0]) +
      a[2]
        .split("\n\n")
        .map((p) => `<p class="mt-4 mut">${p}</p>`)
        .join("") +
      `<button class="btn bp w-full mt-6" onclick="closeM()">Close</button>`,
  );
}
function flt(i, b) {
  [...b.parentNode.children].forEach((x) => (x.className = "btn whitespace-nowrap bo"));
  b.className = "btn whitespace-nowrap bp";
  $("#eg").innerHTML = EV.filter((e) => i == 0 || (i == 1) == !!e.up)
    .map(evCard)
    .join("");
}
function detail(id) {
  const e = ev(id);
  if (e.up)
    return modal(
      hd(e.title, fmtT(e.date) + " · " + e.venue) +
        `<p class="mut mt-4">${e.desc}</p><p class="text-sm mt-3"><b>${left(e)}</b> of ${e.cap} spots left</p><div class="grid gap-2 mt-4 text-sm">${["3:30 PM Doors & welcome", "4:00 PM Opening circle", "5:00 PM Soul Arena", "6:30 PM Networking & refreshments"].map((s) => `<div class="rounded-xl bg-neutral-100 px-3 py-2">${s}</div>`).join("")}</div><p class="text-xs mut mt-3">Schedule shown is a draft.</p><button class="btn bp w-full mt-5" onclick="checkout(3)">Get Tickets</button>`,
    );
  modal(
    hd(e.title, (e.when || fmt(e.date)) + " · " + e.venue) +
      `<p class="mut mt-4">${e.desc}</p>` +
      (id == 2
        ? `<h4 class="font-bold mt-5">Activities of the day</h4><div class="flex flex-wrap gap-2 mt-2">${ACT.map((a) => `<span class="pill ${a[1] == "Soul Arena" ? "" : "k"}">${a[0]} ${a[1]}</span>`).join("")}</div><div class="dark rounded-2xl mt-4 overflow-hidden grid grid-cols-2"><div class="h-40">${ph("arena", "Soul Arena")}</div><div class="p-4"><div class="text-xs font-bold tracking-widest" style="color:var(--pk)">SPOTLIGHT</div><div class="text-lg font-bold">🎤 Soul Arena</div><p class="text-sm mut">The open-mic, deep-conversation heart of the day.</p></div></div>`
        : "") +
      (IMG["g" + id + "0"] ? `<h4 class="font-bold mt-5">Gallery</h4><div class="grid grid-cols-3 gap-2 mt-2">${Array.from(
        { length: 12 },
        () => ["📸", ""],
      )
        .slice(0, 12)
        .map((a, i) => `<div class="rounded-xl overflow-hidden h-24">${ph("g" + id + i, a[0] + " " + a[1])}</div>`)
        .join(
          "",
        )}</div>${id == 2 ? `<a class="btn bk w-full mt-4" href="${ALBUM}" target="_blank" rel="noopener">View full photo album ↗</a>` : ""}` : ""),
  );
}
function prog(i) {
  fm(
    "Join Program / Register Interest",
    "We’ll reach out with next steps.",
    [
      ["name", "Full name", "text"],
      ["email", "Email", "email"],
      ["phone", "Phone", "tel"],
    ],
    "Register interest",
    "Thank you! We’ll be in touch soon.",
    "program",
    { program: PROGS[i] },
  );
}
function pick(a, b) {
  [...b.parentNode.children].forEach((x) => x.classList.remove("!bg-black", "!text-white"));
  b.classList.add("!bg-black", "!text-white");
  $("#ca").classList.toggle("hidden", !!a);
  window.DA = a;
}
function donate() {
  let a = window.DA ?? -1;
  if (a == 0) a = +$("#ca").value;
  if (!(a >= 1)) {
    $("#de").textContent = "Choose or enter an amount (min KES 1).";
    return;
  }
  donorForm(Math.floor(a));
}
function donorForm(a) {
  modal(
    hd("Donate " + KES(a), "Thank you for supporting Soul Talk.") +
      `<div class="grid gap-3 mt-4"><input id="dn" class="inp" placeholder="Your name (optional)" autocomplete="name"><input id="dm" type="email" class="inp" placeholder="Email for your receipt (optional)" autocomplete="email"><p id="dne" class="err"></p><button class="btn bp w-full" onclick="donorNext(${a})">Continue to M-Pesa</button></div>`,
  );
}
function donorNext(a) {
  const name = $("#dn").value.trim(),
    email = $("#dm").value.trim();
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    $("#dne").textContent = "Enter a valid email, or leave it empty.";
    return;
  }
  payUI("Donate " + KES(a), a, "+254", () => donorForm(a), null, true);
  PC.start = (ph) => api("/api/donate", { amount: a, donor: { name, email }, pay_phone: ph });
  PC.onPaid = (r) => donationThanks(r);
}
function donationThanks(r) {
  modal(
    hd("Thank you 💖") +
      `<div class="text-center py-6"><div class="text-5xl">💖</div><p class="mt-3 font-bold">Your donation of ${KES(r.amount)} was received.</p><p class="text-sm mut mt-1">M-Pesa receipt: ${r.receipt || "confirmed"} · Ref ${r.ref}</p></div><button class="btn bp w-full" onclick="closeM()">Done</button>`,
  );
}
function sz(i, b) {
  [...b.parentNode.children].forEach((x) => x.classList.remove("!bg-black", "!text-white"));
  b.classList.add("!bg-black", "!text-white");
}
function addC(i, n, p, s) {
  const size = s ? [...$("#sz" + i).children].find((b) => b.classList.contains("!bg-black")).textContent : "—";
  cart.push({ sku: SKUS[i], n, p, size });
  $("#cc").textContent = cart.length;
  toast("Added to cart");
}
function cartView() {
  const t = cart.reduce((s, c) => s + c.p, 0);
  modal(
    hd("Your cart") +
      `<div class="grid gap-2 mt-4">${cart.length ? cart.map((c, i) => `<div class="flex justify-between gap-3 text-sm bg-neutral-100 rounded-xl p-3"><div>${c.n}<div class="mut">Size: ${c.size}</div></div><div class="text-right"><b>${KES(c.p)}</b><br><button class="underline text-xs" onclick="cart.splice(${i},1);$('#cc').textContent=cart.length;cartView()">Remove</button></div></div>`).join("") : '<p class="mut">Your cart is empty.</p>'}</div>${cart.length ? `<div class="flex justify-between font-bold mt-4"><span>Total</span><span>${KES(t)}</span></div><button class="btn bp w-full mt-4" onclick="merchDetails()">Checkout</button>` : ""}`,
  );
}
const SKUS = ["tee", "hoodie", "tote", "cap"];
function cartLines() {
  const m = {};
  cart.forEach((c) => {
    const k = c.sku + "|" + c.size;
    m[k] = m[k] || { sku: c.sku, size: c.size == "—" ? "" : c.size, qty: 0 };
    m[k].qty++;
  });
  return Object.values(m);
}
function merchDetails() {
  const t = cart.reduce((s, c) => s + c.p, 0);
  modal(
    hd("Delivery details", "Total " + KES(t)) +
      `<div class="grid gap-3 mt-4"><input id="mn" class="inp" placeholder="Full name" autocomplete="name"><input id="me2" type="email" class="inp" placeholder="Email" autocomplete="email"><textarea id="ml" class="inp" rows="2" placeholder="Delivery location (area, building, landmark), or write Pickup"></textarea><p id="mer" class="err"></p><button class="btn bp w-full" onclick="merchNext()">Continue to M-Pesa</button><button class="btn bo w-full" onclick="cartView()">Back to cart</button></div>`,
  );
}
function merchNext() {
  const name = $("#mn").value.trim(),
    email = $("#me2").value.trim(),
    note = $("#ml").value.trim(),
    e = $("#mer");
  if (name.length < 2) return (e.textContent = "Please enter your name.");
  if (!/^\S+@\S+\.\S+$/.test(email)) return (e.textContent = "Please enter a valid email.");
  if (note.length < 3) return (e.textContent = "Tell us where to deliver, or write Pickup.");
  const t = cart.reduce((s, c) => s + c.p, 0),
    items = cartLines();
  payUI("Merch order", t, "+254", merchDetails, null, true);
  PC.start = (ph) => api("/api/merch", { items, customer: { name, email, phone: ph, note }, pay_phone: ph });
  PC.onPaid = (r) => {
    cart = [];
    const cc = $("#cc");
    if (cc) cc.textContent = 0;
    merchThanks(r);
  };
}
function merchThanks(r) {
  modal(
    hd("Order confirmed 🛍️") +
      `<div class="text-center py-6"><div class="text-5xl">🎉</div><p class="mt-3 font-bold">Thank you! Your order ${r.ref} is confirmed.</p><p class="text-sm mut mt-1">M-Pesa receipt: ${r.receipt || "confirmed"}. We’ll contact you to arrange delivery. A confirmation email is on its way.</p></div><button class="btn bp w-full" onclick="closeM()">Done</button>`,
  );
}
/* payment (simulated) */
function payUI(title, amt, phone, back, done, real) {
  PC = { title, amt, phone, back, done, real, pm: "mpesa", st: 0, err: "" };
  drawPay();
}
function drawPay() {
  const c = PC;
  let h =
    hd(c.title) +
    `<div class="rounded-2xl bg-neutral-100 p-4 mt-4 flex justify-between"><span>Total</span><b>${KES(c.amt)}</b></div>`;
  if (c.st)
    h += `<div class="text-center rounded-2xl p-6 mt-4" style="background:var(--bl)"><div class="text-3xl animate-pulse">📲</div><p class="font-bold mt-2">Check your phone</p><p class="text-sm">Enter your M-Pesa PIN to approve ${KES(c.amt)}. Please keep this window open.</p></div>`;
  else
    h +=
      (c.real
        ? '<p class="text-sm mut mt-4">Pay with M-Pesa. We’ll send a payment prompt to your phone.</p>'
        : `<div class="grid grid-cols-2 gap-2 mt-4"><button class="btn ${c.pm == "mpesa" ? "bp" : "bo"}" onclick="PC.pm='mpesa';drawPay()">M-Pesa Express</button><button class="btn ${c.pm == "card" ? "bp" : "bo"}" onclick="PC.pm='card';drawPay()">Card / Paystack</button></div>`) +
      (c.pm == "mpesa"
        ? `<input id="pp" class="inp mt-4" type="tel" value="${c.phone}" placeholder="+254 7XX XXX XXX"><p id="pe" class="err mt-1"></p>`
        : `<div class="grid gap-2 mt-4"><input class="inp" placeholder="Card number"><div class="grid grid-cols-2 gap-2"><input class="inp" placeholder="MM/YY"><input class="inp" placeholder="CVC"></div><p class="text-xs mut">Demo only — no real payment is taken.</p></div>`) +
      (c.err ? `<p class="err mt-3">${c.err}</p>` : "") +
      `<button class="btn bp w-full mt-4" onclick="goPay()">Pay ${KES(c.amt)}</button><button class="btn bo w-full mt-2" onclick="PC.back()">Back</button>`;
  modal(h);
}
function goPay() {
  if (PC.real) {
    const v = $("#pp").value.replace(/\s/g, "");
    if (!/^(\+?254|0)[17]\d{8}$/.test(v)) {
      $("#pe").textContent = "Enter your Safaricom number, e.g. 0712345678.";
      return;
    }
    PC.phone = v;
    PC.st = 1;
    PC.err = "";
    drawPay();
    payReal(v);
    return;
  }
  if (PC.pm == "mpesa") {
    const v = $("#pp").value.replace(/\s/g, "");
    if (!/^\+254[17]\d{8}$/.test(v)) {
      $("#pe").textContent = "Use format +2547XXXXXXXX.";
      return;
    }
    PC.phone = v;
  }
  PC.st = 1;
  drawPay();
  setTimeout(PC.done, PC.pm == "mpesa" ? 2000 : 1500);
}
function receipt(t, l) {
  modal(
    hd(t) +
      `<div class="text-center py-6"><div class="text-5xl">💖</div><p class="mt-3 font-bold">${l}</p><p class="text-sm mut mt-1">Receipt #ST-${Math.floor(100000 + Math.random() * 900000)} · ${fmt(new Date())}</p></div><button class="btn bp w-full" onclick="closeM()">Done</button>`,
  );
}
/* ticket checkout */
const tiers = (e) => [
  ["Advance ticket", 500],
  ["Sponsor-a-Seat", 800],
  ["Community Pass", 250],
];
const cT = () => tiers().reduce((s, t) => s + t[1] * (co.q[t[0]] || 0), 0),
  cQ = () => Object.values(co.q).reduce((a, b) => a + b, 0);
function checkout(id) {
  co = { e: ev(id || 3), step: 1, q: {}, f: { name: "", email: "", phone: "+254" }, er: {} };
  drawCo();
}
function drawCo() {
  const e = co.e,
    pr = `<div class="flex gap-1 my-3">${[1, 2, 3].map((i) => `<div class="h-1.5 flex-1 rounded-full" style="background:${i <= co.step ? "var(--pk)" : "#E5E5E5"}"></div>`).join("")}</div>`;
  let h = hd(e.title, "Step " + co.step + " of 3") + pr;
  if (co.step == 1)
    h += `<div class="grid gap-3">${tiers()
      .map(
        (t) =>
          `<div class="flex items-center justify-between border border-neutral-200 rounded-2xl p-4"><div><div class="font-bold text-sm">${t[0]}</div><div class="text-sm mut">${KES(t[1])}</div></div><div class="flex items-center gap-3"><button class="btn bo !px-0 w-11" onclick="qty('${t[0]}',-1)" aria-label="Less">−</button><b class="w-5 text-center">${co.q[t[0]] || 0}</b><button class="btn bo !px-0 w-11" onclick="qty('${t[0]}',1)" aria-label="More">+</button></div></div>`,
      )
      .join(
        "",
      )}</div><div class="flex justify-between font-bold mt-4"><span>Total</span><span>${KES(cT()) || "KES 0"}</span></div><p class="err mt-1">${co.er.q || ""}</p><button class="btn bp w-full mt-3" onclick="c2()">Continue</button><a class="btn bo w-full mt-2" href="${polepole(e.title)}" target="_blank" rel="noopener">Lipa Polepole: pay slowly</a><p class="text-xs mut mt-1 text-center">We’ll agree your instalments with you on WhatsApp.</p>`;
  if (co.step == 2) {
    const f = co.f,
      x = co.er;
    h += `<div class="grid gap-3"><div><input id="fn" class="inp" placeholder="Full name" value="${f.name}"><p class="err">${x.n || ""}</p></div><div><input id="fe" class="inp" type="email" placeholder="Email" value="${f.email}"><p class="err">${x.e || ""}</p></div><div><input id="fp" class="inp" type="tel" value="${f.phone}"><p class="err">${x.p || ""}</p></div><textarea id="fw" class="inp" rows="2" placeholder="What brings you to this conversation? (optional)"></textarea></div><div class="flex gap-2 mt-4"><button class="btn bo" onclick="co.step=1;drawCo()">Back</button><button class="btn bp flex-1" onclick="c3()">${cT() ? "Continue to payment" : "Confirm RSVP"}</button></div>`;
  }
  modal(h);
}
function qty(n, d) {
  co.q[n] = Math.max(0, Math.min(10, (co.q[n] || 0) + d));
  co.er = {};
  drawCo();
}
function c2() {
  if (!cQ()) co.er = { q: "Choose at least one ticket." };
  else if (co.e.cap && cQ() > left(co.e)) co.er = { q: "Only " + left(co.e) + " spots left." };
  else {
    co.er = {};
    co.step = 2;
  }
  drawCo();
}
function c3() {
  co.f = {
    name: $("#fn").value.trim(),
    email: $("#fe").value.trim(),
    phone: $("#fp").value.trim(),
    why: (($("#fw") || {}).value || "").trim(),
  };
  const f = co.f,
    x = {};
  if (f.name.length < 2) x.n = "Enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(f.email)) x.e = "Enter a valid email.";
  if (!/^\+254[17]\d{8}$/.test(f.phone.replace(/\s/g, ""))) x.p = "Use +2547XXXXXXXX.";
  co.er = x;
  if (Object.keys(x).length) return drawCo();
  if (!cT()) return freeTicket();
  payUI(
    "Pay for tickets",
    cT(),
    f.phone,
    () => {
      co.step = 2;
      drawCo();
    },
    null,
    true,
  );
  PC.start = (ph) => api("/api/checkout", { ...attendeeBody(), pay_phone: ph });
  PC.onPaid = (r) => finishTicket(r.ticket);
}
async function api(url, body) {
  const r = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.ok === false) throw new Error(j.error || j.message || "Something went wrong. Please try again.");
  return j;
}
const attendeeBody = () => ({
  event_id: co.e.id,
  items: co.q,
  attendee: { name: co.f.name, email: co.f.email, phone: co.f.phone, why: co.f.why || "" },
});
function finishTicket(t) {
  co.e.booked += t.qty;
  tickets.push({ ...t, in: false });
  store.set("st_tix", tickets);
  store.set("st_bk", Object.fromEntries(EV.filter((x) => x.up).map((x) => [x.id, x.booked])));
  badge();
  pass(t, 1);
}
async function freeTicket() {
  modal(
    hd("Reserving your seat…") +
      '<div class="text-center py-10"><div class="text-4xl animate-pulse">🎟️</div><p class="mt-3 text-sm mut">One moment…</p></div>',
  );
  try {
    const r = await api("/api/checkout", attendeeBody());
    finishTicket(r.ticket);
  } catch (e) {
    modal(
      hd("Something went wrong") +
        `<p class="err mt-4">${e.message}</p><button class="btn bp w-full mt-4" onclick="co.step=2;drawCo()">Back</button>`,
    );
  }
}
async function payReal(phone) {
  try {
    const r = await PC.start(phone);
    if (r.status == "paid") return PC.onPaid(r);
    pollPay(r.order_id, r.token, 0);
  } catch (e) {
    PC.st = 0;
    PC.err = e.message;
    drawPay();
  }
}
async function pollPay(id, t, n) {
  if (!PC || !PC.real || !PC.st) return;
  try {
    const r = await api("/api/payment-status?order=" + id + "&t=" + t);
    if (r.status == "paid") return PC.onPaid(r);
    if (["failed", "cancelled", "expired"].includes(r.status)) {
      PC.st = 0;
      PC.err = r.message;
      return drawPay();
    }
  } catch (e) {}
  if (n > 45) {
    PC.st = 0;
    PC.err =
      "We have not received a confirmation yet. If money left your M-Pesa, please WhatsApp us on +254 748 432360 with your M-Pesa message and we will sort it out.";
    return drawPay();
  }
  setTimeout(() => pollPay(id, t, n + 1), 3000);
}
function qr(id, s = 21) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = () => (h = (h * 1664525 + 1013904223) >>> 0) / 4294967296,
    O = [
      [0, 0],
      [s - 7, 0],
      [0, s - 7],
    ];
  let o = "";
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      const f = O.find(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
      let on;
      if (f) {
        const dx = x - f[0],
          dy = y - f[1];
        on = dx == 0 || dy == 0 || dx == 6 || dy == 6 || (dx > 1 && dx < 5 && dy > 1 && dy < 5);
      } else on = r() > 0.5;
      if (on) o += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
  return `<svg viewBox="-1 -1 ${s + 2} ${s + 2}" width="124" height="124" fill="#0A0A0A"><rect x="-1" y="-1" width="${s + 2}" height="${s + 2}" fill="#fff"/>${o}</svg>`;
}
const passCard = (t) =>
  `<div style="background:#0A0A0A;color:#fff;border-radius:24px;overflow:hidden"><div style="background:#EC4899;padding:16px"><div style="font-size:11px;letter-spacing:.15em">SOUL TALK · @studiosoultalk</div><div style="font-weight:800;font-size:18px;margin-top:4px">${t.title}</div></div><div style="padding:16px;display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;font-size:13px"><div><div style="color:#a3a3a3">Attendee</div><b>${t.name}</b><div style="color:#a3a3a3;margin-top:6px">When</div><b>${fmtT(t.date)}</b><div style="color:#a3a3a3;margin-top:6px">Where</div><b>${t.venue}</b><div style="color:#a3a3a3;margin-top:6px">Admit</div><b>${t.qty}</b></div>${qr(t.id)}</div><div style="border-top:2px dashed #404040;padding:10px;text-align:center;font-weight:700;letter-spacing:.1em">${t.id}</div></div>`;
function pass(t, fresh) {
  modal(
    hd(fresh ? "You’re in 💖" : "Your ticket", fresh ? "Your digital pass is ready." : "") +
      `<div class="mt-4">${passCard(t)}</div><div class="grid gap-2 mt-4"><button class="btn bp" onclick="dl('${t.id}')">Download Ticket Pass</button><button class="btn bo" onclick="ics('${t.id}')">Add to Calendar (.ics)</button><button class="btn bo" onclick="shr('${t.id}')">Copy Share Link</button>${fresh ? "" : '<button class="btn bo" onclick="wallet()">← All tickets</button>'}</div>`,
  );
}
function save(n, ty, d) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([d], { type: ty }));
  a.download = n;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
const gt = (id) => tickets.find((x) => x.id == id);
function dl(id) {
  save(
    id + ".html",
    "text/html",
    '<!doctype html><meta name=viewport content="width=device-width"><title>' +
      id +
      '</title><body style="font-family:sans-serif;max-width:420px;margin:20px auto">' +
      passCard(gt(id)) +
      "</body>",
  );
  toast("Pass downloaded");
}
function ics(id) {
  const t = gt(id),
    d = new Date(t.date),
    z = (x) => x.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  save(
    id + ".ics",
    "text/calendar",
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Soul Talk//EN",
      "BEGIN:VEVENT",
      "UID:" + id + "@soultalk",
      "DTSTAMP:" + z(new Date()),
      "DTSTART:" + z(d),
      "DTEND:" + z(new Date(+d + 9e6)),
      "SUMMARY:" + t.title,
      "LOCATION:" + t.venue,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n"),
  );
}
function shr(id) {
  const u = location.href.split("#")[0] + "#ticket-" + id,
    fb = () => {
      const i = document.createElement("input");
      i.value = u;
      document.body.appendChild(i);
      i.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      i.remove();
    };
  navigator.clipboard ? navigator.clipboard.writeText(u).catch(fb) : fb();
  toast("Share link copied");
}
function wallet(q = "") {
  const l = tickets.filter((t) => !q || (t.email + t.id + t.name).toLowerCase().includes(q.toLowerCase()));
  modal(
    hd("My Tickets") +
      `<input class="inp mt-4" placeholder="Look up by email or ticket ID" value="${q}" oninput="wallet(this.value);const i=$('.sheet input');i.focus();i.setSelectionRange(i.value.length,i.value.length)"><div class="grid gap-3 mt-4">${l.length ? l.map((t) => `<button class="text-left card p-4" onclick="pass(gt('${t.id}'))"><b>${t.title}</b><div class="text-sm mut">${fmtT(t.date)} · ${t.venue}</div><div class="text-xs mt-1">${t.id} · ${t.qty} ticket${t.qty > 1 ? "s" : ""}</div></button>`).join("") : '<p class="mut text-sm">No tickets yet. Book your first seat from Events.</p>'}</div>`,
  );
}
/* router */
function route() {
  const h = location.hash.slice(1);
  if (h.startsWith("ticket-")) {
    const t = gt(h.slice(7));
    if (t) pass(t);
    return;
  }
  const pm = h.match(/^post-(\d+)$/),
    p = pm ? "blog" : P[h] ? h : "home";
  $("#app").innerHTML = pm && ART[+pm[1]] ? post(+pm[1]) : P[p]();
  drawNav(p);
  scrollTo(0, 0);
  if (p == "blog" && !pm) bf("All Articles", $("#app .btn"));
  if (p == "sponsor") bind("sp", "Thank you! We’ll send the sponsorship deck shortly.", "sponsor");
  if (p == "contact") bind("ct", "Message sent! We’ll reply within 2 working days.", "contact");
  if (p == "donate") window.DA = undefined;
}
function joinM() {
  fm(
    "Become a Member",
    "Join the Soul Talk community.",
    [
      ["name", "Full name", "text"],
      ["email", "Email", "email"],
      ["phone", "Phone (WhatsApp)", "tel"],
      ["role", "", "Attend events|Join peer circles|Volunteer|Support Soul Talk"],
    ],
    "Join Soul Talk",
    "Welcome to Soul Talk! We’ll be in touch with your member details soon.",
    "member",
  );
}
const PRIVACY_POLICY = {
  effectiveDate: "December 27, 2026",
  lastUpdated: "December 27, 2026",
  website: "https://soultalkstudio.com",
  controller: "Soul Talk",
  phone: "+254 748 432 360",
  sections: [
    {
      heading: "1. Introduction",
      paragraphs: [
        'Soul Talk ("Soul Talk," "we," "us," or "our") is committed to protecting the privacy, confidentiality, and personal data of visitors, members, event attendees, donors, sponsors, and community participants who access or use our website, https://soultalkstudio.com (the "Website"), and related community services across Kenya.',
        'This Privacy Policy sets out how we collect, use, store, disclose, transfer, and protect personal data in accordance with the Constitution of Kenya, the Data Protection Act, 2019 ("the Act"), and applicable subsidiary legislation issued by the Office of the Data Protection Commissioner (ODPC). By accessing or using our Website, registering for an event, subscribing to our updates, or engaging with our services, you acknowledge that you have read and understood this Privacy Policy.',
      ],
    },
    {
      heading: "2. Scope of This Policy",
      paragraphs: [
        "This Privacy Policy applies to personal data collected through:",
        'Where our Website contains links to third-party platforms—such as our official WhatsApp channel, social media pages, or external payment gateways—your use of those platforms is governed by their respective privacy policies. Soul Talk is not responsible for the privacy practices of third-party services outside our control.',
      ],
      bullets: [
        "Browsing and interacting with our Website, including the Events, Our Programs, Blog, Merchandise, About Us, Sponsor an Event, Donate, and Contact Us pages;",
        'Event ticketing and registration services ("My Tickets");',
        'Membership applications and community onboarding ("Be a Member");',
        'Newsletter, ticket drop, and community update subscriptions ("Join the movement"); and',
        "Direct communications initiated with Soul Talk via telephone or electronic messaging.",
      ],
    },
    {
      heading: "3. Categories of Personal Data We Collect",
      paragraphs: [
        "Depending on how you interact with Soul Talk, we may collect and process the following categories of personal data:",
      ],
      bullets: [
        "a. Identity and Contact Data: Full name, email address, telephone number, and, where voluntarily provided, social media handles or organization details (for sponsors and partners).",
        "b. Ticketing, Membership, and Transaction Data: Ticket booking details, attendance and check-in records, membership status, merchandise order information, sponsorship inquiries, and donation confirmation references. Where payments are completed through third-party mobile money or card payment processors, Soul Talk does not collect or store full payment card numbers, CVV codes, or mobile money PINs.",
        "c. Communications and Voluntary Context: Information you provide when submitting contact forms, responding to community surveys, providing feedback, or requesting accessibility or event accommodations.",
        "d. Subscription and Marketing Preferences: Contact details and preference records relating to ticket drops, program announcements, and community newsletters, including opt-out and unsubscribe records.",
        "e. Technical and Usage Data: Internet Protocol (IP) address, browser type and version, operating system, device type, referring URLs, pages viewed, timestamps, and diagnostic or server logs automatically generated by our web hosting infrastructure (Vercel) to ensure security and operational performance.",
      ],
    },
    {
      heading: "4. Sensitive Personal Data and Peer-Support Boundaries",
      paragraphs: [
        "Soul Talk facilitates mental health awareness, peer support, and live community gatherings. Soul Talk is not a licensed clinical healthcare provider, medical record system, or emergency crisis hotline.",
        "We do not require you to submit medical diagnoses, clinical records, prescriptions, or sensitive health information through standard Website forms, ticket registrations, or contact messages. Please refrain from entering sensitive health or crisis disclosures on the Website. If you or someone you know is experiencing a medical or mental health emergency, please contact local emergency services or a qualified crisis support line immediately.",
        "Where you voluntarily provide information regarding accessibility needs or personal preferences for a live event, we process that information strictly on the basis of your explicit consent and solely to support your participation and safety.",
      ],
    },
    {
      heading: "5. Lawful Basis for Processing",
      paragraphs: [
        "In compliance with Section 30 of the Data Protection Act, 2019, we process personal data only where a valid lawful basis applies:",
      ],
      bullets: [
        "Consent: Where you have given clear, affirmative consent—for example, subscribing to ticket drops and newsletters, submitting optional feedback, or enabling non-essential cookies.",
        "Performance of a Contract: Where processing is necessary to issue event tickets, administer memberships, fulfill merchandise orders, or coordinate sponsorships and donations.",
        "Legal Obligation: Where processing is necessary to comply with applicable Kenyan laws, tax and accounting requirements, regulatory directives, or lawful orders from courts or competent authorities.",
        "Legitimate Interests: Where processing is necessary to operate, secure, and improve our Website, prevent fraud or misuse, enforce our event code of conduct, and maintain community safety, provided those interests do not override your fundamental rights and freedoms.",
      ],
    },
    {
      heading: "6. How We Use Personal Data",
      paragraphs: [
        "We use personal data strictly for specified, explicit, and legitimate purposes, including:",
      ],
      bullets: [
        "Delivering and administering Website features, event ticketing, memberships, merchandise, and donations;",
        "Managing event check-ins, venue capacity, participant safety, and logistical coordination;",
        "Sending transactional notices such as ticket confirmations, schedule updates, receipts, and responses to inquiries;",
        "Sending requested marketing communications, ticket drops, and community updates (subject to your right to opt out at any time);",
        "Monitoring Website availability, diagnosing technical issues, and protecting against unauthorized access, abuse, or fraud; and",
        "Complying with legal, financial, and reporting obligations.",
      ],
    },
    {
      heading: "7. Cookies and Similar Technologies",
      paragraphs: [
        "Our Website may use cookies, local storage, and similar technologies categorized as follows:",
        "You may manage, restrict, or delete cookies through your browser settings at any time. Disabling strictly necessary cookies or local storage may affect the functionality of certain features, such as ticket views or form submissions.",
      ],
      bullets: [
        "Strictly Necessary Technologies: Required for core site navigation, security protections, form submissions, and ticket or session functionality.",
        "Functional and Analytics Technologies: Where enabled, used to understand aggregate Website traffic, page performance, and general audience engagement.",
      ],
    },
    {
      heading: "8. Disclosure and Sharing of Personal Data",
      paragraphs: [
        "Soul Talk does not sell, rent, or trade your personal data. We disclose personal data only to the extent strictly necessary to:",
      ],
      bullets: [
        "Service Providers and Data Processors: Trusted third-party providers supporting Website hosting and edge delivery (such as Vercel), communications, form processing, event ticketing, and payment processing, each bound by confidentiality and data protection obligations.",
        "Event Venues and Operational Partners: Limited attendee or check-in information required strictly for entry management, security, or venue compliance at specific Soul Talk gatherings.",
        "Legal and Regulatory Authorities: Where disclosure is required by law, court order, or valid regulatory request, or is reasonably necessary to protect the vital interests, safety, or legal rights of an individual or the public.",
      ],
    },
    {
      heading: "9. Cross-Border Data Transfers",
      paragraphs: [
        "Because our Website utilizes modern cloud hosting and infrastructure providers (including Vercel), certain technical or operational data may be processed or stored on servers located outside Kenya. Where personal data is transferred outside Kenya, Soul Talk implements appropriate technical, organizational, and contractual safeguards in accordance with Part VI of the Data Protection Act, 2019, to ensure an adequate level of protection.",
      ],
    },
    {
      heading: "10. Data Retention",
      paragraphs: [
        "We retain personal data only for as long as reasonably necessary to fulfill the purposes for which it was collected, or to satisfy applicable legal, accounting, or reporting obligations:",
      ],
      bullets: [
        "Ticketing, Financial, and Donation Records: Retained in accordance with statutory Kenyan tax and audit retention periods, after which they are securely deleted or anonymized.",
        "Membership and Program Records: Retained for the duration of your active membership and for a reasonable administrative period thereafter to resolve any pending requests or disputes.",
        "Marketing and Subscription Lists: Retained until you unsubscribe, withdraw consent, or your contact information becomes inactive.",
        "Technical and Server Logs: Retained on short operational rotation cycles unless preserved for an active security investigation.",
      ],
    },
    {
      heading: "11. Data Security",
      paragraphs: [
        "Soul Talk implements appropriate technical and organizational security measures designed to safeguard personal data against accidental loss, unauthorized access, alteration, disclosure, or destruction. These measures include encrypted HTTPS/TLS transmission, restricted administrative access based on least privilege, secure configuration of third-party integrations, and regular operational reviews. However, no method of transmission over the internet or electronic storage is completely impenetrable, and we encourage users to exercise caution when sharing personal details online.",
      ],
    },
    {
      heading: "12. Your Rights as a Data Subject",
      paragraphs: [
        "Under Section 26 of the Data Protection Act, 2019, you have the right to:",
      ],
      bullets: [
        "Be Informed: Know how and why your personal data is being collected and used.",
        "Access: Request confirmation of whether we hold your personal data and obtain a copy of it.",
        "Rectification: Request the correction of inaccurate, outdated, or incomplete personal data.",
        "Erasure: Request the deletion of personal data where there is no longer a lawful basis for us to retain it.",
        "Restriction and Objection: Object to the processing of your personal data, including for direct marketing purposes, or request that we restrict processing in specified circumstances.",
        "Data Portability: Receive personal data you have provided to us in a structured, commonly used, and machine-readable format where technically feasible.",
        "Withdraw Consent: Withdraw your consent at any time for processing activities based on consent, without affecting the lawfulness of processing conducted prior to withdrawal.",
      ],
    },
    {
      heading: "13. Event Photography and Media",
      paragraphs: [
        "At live Soul Talk gatherings, photography or video recording may take place for community documentation and promotional purposes. We respect the privacy of participants in peer-support spaces. If you do not wish to be photographed, recorded, or featured on our Website or social media channels, please notify an event organizer upon arrival or at check-in.",
      ],
    },
    {
      heading: "14. Children and Minors",
      paragraphs: [
        "Our Website and live events are intended for individuals aged 18 and above unless an event is expressly designated as youth- or family-friendly. We do not knowingly collect personal data from children under 18 without the verifiable consent of a parent or legal guardian. If you believe we have inadvertently collected personal data from a minor without appropriate authorization, please contact us immediately so we can promptly review and delete the information.",
      ],
    },
    {
      heading: "15. Amendments to This Privacy Policy",
      paragraphs: [
        'We reserve the right to amend or update this Privacy Policy from time to time to reflect changes in our programs, technical infrastructure, operational practices, or applicable laws. Any updates will be published on this page with a revised "Last Updated" date. Continued use of the Website following the posting of changes constitutes acknowledgment of the updated Privacy Policy.',
      ],
    },
    {
      heading: "16. Contact Us and Complaints",
      paragraphs: [
        "If you have any questions regarding this Privacy Policy, wish to exercise your rights as a data subject, or have concerns regarding how your personal data is handled, please contact Soul Talk: https://soultalkstudio.com (via the Contact Us page), +254 748 432 360.",
        "If you remain dissatisfied with our response or believe your data protection rights have been infringed, you have the right to lodge a complaint with the Office of the Data Protection Commissioner (ODPC) in Kenya: https://www.odpc.go.ke/",
      ],
    },
  ],
};
function legal(k) {
  const T = {
    privacy: [
      "Privacy Policy",
      PRIVACY_POLICY.sections
        .map((x) => `<b class="block mt-4">${x.heading}</b>` + [x.paragraphs, x.bullets, x.items, x.list, x.closing].flat().filter(Boolean).map((t) => `<span class="block mt-2">${t}</span>`).join(""))
        .join(""),
    ],
    terms: [
      "Terms of Service",
      "Tickets are issued per attendee and are non-transferable unless agreed with the team. By attending you agree to our Community Agreements: confidentiality, active listening and respect for everyone. Soul Talk events are not a substitute for professional medical care.",
    ],
    cookies: [
      "Cookies",
      "This site stores small pieces of information on your device (such as your saved tickets) so it works as expected. We do not use them to track you across other sites.",
    ],
  }[k];
  modal(
    hd(T[0]) +
      `<p class="mut mt-4 text-sm">${T[1]}</p><button class="btn bp w-full mt-6" onclick="closeM()">Close</button>`,
  );
}
$("#nl").onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target,
    v = f.email.value.trim(),
    m = $("#nlm"),
    btn = f.querySelector("button");
  if (!/^\S+@\S+\.\S+$/.test(v)) {
    m.style.color = "#F87171";
    m.textContent = "Enter a valid email.";
    return;
  }
  btn.disabled = true;
  m.style.color = "#a3a3a3";
  m.textContent = "Joining…";
  try {
    await send("newsletter", { email: v });
    f.reset();
    m.style.color = "var(--pk)";
    m.textContent = "You’re in! Check your inbox for a welcome email.";
  } catch (err) {
    m.style.color = "#F87171";
    m.textContent = "Couldn’t sign you up right now. Please try again.";
  }
  btn.disabled = false;
};
const POSTS = [
  {
    read: 6,
    body: [
      [
        "p",
        "On Saturday 3 October, Soul Talk gathered at Mamba Village in Nairobi for our third edition, Suicide Prevention Among Us. It was a day built around one simple idea: the people closest to us are often the first to notice when something is wrong, and the first who can help.",
      ],
      ["h", "A day designed for connection"],
      [
        "p",
        "We wanted the day to feel nothing like a lecture. There were games to break the ice, gifts, time to network and eat together, a Color Fest, and karaoke for when the energy needed somewhere to go. Seven activities, one purpose: help people relax enough to be honest.",
      ],
      ["h", "Soul Arena: where the real conversations happened"],
      [
        "p",
        "The heart of the day was Soul Arena, our open-floor segment. People stood up, spoke, listened, and were met with care instead of judgment. Nobody was asked to perform. Speaking was welcome, and so was simply being there to hold space for someone else.",
      ],
      ["h", "What we took away"],
      [
        "p",
        "Suicide prevention is not only the work of professionals. It starts with presence: noticing when a friend goes quiet, asking directly how they are, and staying with the answer. Silence around suicide protects no one. Conversation does.",
      ],
      [
        "p",
        "If you are struggling, you do not have to carry it alone. Befrienders Kenya can be reached on +254 722 178 177, and the Kenya Red Cross line is 1199.",
      ],
    ],
    cta: [
      "Be there for Edition 04",
      "Healing Out Loud is next. Come as you are, and bring someone you care about.",
      "Get Tickets",
      "checkout(3)",
    ],
  },
  {
    read: 4,
    body: [
      [
        "p",
        "Our very first gathering was a picnic at Uhuru Park on 23 May. It was more than a picnic: a beautiful day of connection, conversations, laughter, and creating a space where everyone could simply be themselves.",
      ],
      ["h", "Why a picnic?"],
      [
        "p",
        "Conversations about mental health usually happen somewhere formal, and formality makes honesty harder. So we started on the grass, with blankets, snacks and no agenda beyond showing up. When the setting relaxes, people do too.",
      ],
      ["h", "Circles on the grass"],
      [
        "p",
        "As the afternoon went on, small circles formed and the talk moved from small talk to the real stuff. Laughter and vulnerability sat side by side, and that mix became the Soul Talk signature.",
      ],
      ["h", "What it proved"],
      [
        "p",
        "People open up when they feel safe, and safety is built through small, kind choices: a warm welcome, a listening ear, a promise that what is shared stays shared. That first picnic made the idea real, and it led straight to Mamba Village.",
      ],
    ],
    cta: [
      "Join the next gathering",
      "Every edition starts with one decision to show up. Reserve your seat for Edition 04.",
      "Get Tickets",
      "checkout(3)",
    ],
  },
  {
    read: 5,
    body: [
      [
        "p",
        "Some of the people we love most are the ones who never seem to need anything. They organise, advise and hold everyone else together. Checking in on them takes a little more care.",
      ],
      ["h", "Why strong friends go quiet"],
      [
        "p",
        "When you are always the reliable one, it can feel like there is nowhere to put the weight down. “I’m fine” becomes automatic, not because it is true, but because it is easier than explaining.",
      ],
      ["h", "Make the check-in specific"],
      [
        "p",
        "“How are you?” invites a default answer. Try something that shows you have noticed: “You’ve seemed quieter lately. How are you, really?” Choose a private moment, and let them know you have time.",
      ],
      ["h", "Then wait"],
      ["p", "Silence is an invitation. Resist the urge to fill it. Give them room to decide how much to say."],
      ["h", "Do not rush to fix"],
      [
        "p",
        "You do not need the perfect advice. Say “thank you for telling me,” ask what would help, and let them lead. Often being heard is the help.",
      ],
      ["h", "Follow up"],
      [
        "p",
        "Send a message a few days later. Consistency says more than any single conversation, and it tells them the offer was real.",
      ],
      ["h", "When it feels serious"],
      [
        "p",
        "If someone talks about harming themselves or ending their life, take it seriously, stay with them, and help them reach support. In Kenya you can call Befrienders Kenya on +254 722 178 177 or the Kenya Red Cross on 1199. In an emergency, contact emergency services.",
      ],
    ],
    cta: [
      "Learn to support someone",
      "Our Crisis Awareness & First-Responder Education programme helps everyday friends recognise warning signs and respond with care.",
      "Register interest",
      "prog(3)",
    ],
  },
  {
    read: 5,
    body: [
      [
        "p",
        "In Kenya, talking about mental health still carries stigma. Many people carry heavy things quietly because they are not sure where it is safe to say them out loud. Safe spaces change that.",
      ],
      ["h", "What makes a space safe"],
      [
        "p",
        "It is not the venue. It is the agreements. At Soul Talk we ask everyone to honour four: confidentiality, speaking from the “I”, active listening, and coming as you are. These small rules make it possible to be honest without fear.",
      ],
      ["h", "Why peers matter"],
      [
        "p",
        "Peer support works because shared experience dissolves shame. When someone says “me too,” isolation loosens. You do not need a title to offer that. You need to listen well and to be honest about your own story.",
      ],
      ["h", "What safe spaces are not"],
      [
        "p",
        "A peer circle is not a replacement for therapy or crisis care. It is often the first door people feel brave enough to open, and from there it becomes easier to ask for professional help when it is needed.",
      ],
      ["h", "Start small"],
      [
        "p",
        "You can begin with one conversation and one trusted friend. Ask, listen, keep it private. Communities of care are built from moments like that.",
      ],
    ],
    cta: [
      "Join a Peer Support Circle",
      "Small, moderated check-in groups in Nairobi. Register your interest and we will be in touch.",
      "Register interest",
      "prog(0)",
    ],
  },
];
function cp() {
  const u = location.href,
    fb = () => {
      const i = document.createElement("input");
      i.value = u;
      document.body.appendChild(i);
      i.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      i.remove();
    };
  navigator.clipboard ? navigator.clipboard.writeText(u).catch(fb) : fb();
  toast("Link copied");
}
function post(i) {
  const a = ART[i],
    p = POSTS[i],
    o = ART.map((x, j) => [x, j]).filter(([, j]) => j != i);
  return (
    `<section class="relative dark overflow-hidden"><div class="absolute inset-0">${ph("b" + i, a[0])}</div><div class="absolute inset-0" style="background:linear-gradient(180deg,rgba(10,10,10,.55),rgba(10,10,10,.92))"></div><div class="wrap relative py-20 sm:py-28"><a href="#blog" class="text-sm font-bold" style="color:#F9A8D4">← All articles</a><div class="mt-6"><span class="pill">${a[0]}</span></div><h1 class="text-3xl sm:text-5xl mt-4 max-w-3xl leading-tight">${a[1]}</h1><p class="mt-4 text-neutral-300 text-sm">Soul Talk · ${p.read} min read</p></div></section>` +
    S(
      0,
      `<article class="max-w-2xl mx-auto">${p.body.map(([t, x]) => (t == "h" ? `<h2 class="text-2xl mt-10 mb-1">${x}</h2>` : `<p class="mut leading-relaxed mt-4 text-[17px]">${x}</p>`)).join("")}</article><div class="max-w-2xl mx-auto dark rounded-3xl p-7 mt-12"><div class="text-xs font-bold tracking-widest" style="color:var(--pk)">TAKE THE NEXT STEP</div><h3 class="text-2xl mt-2">${p.cta[0]}</h3><p class="mut mt-2">${p.cta[1]}</p><button class="btn bp mt-5" onclick="${p.cta[3]}">${p.cta[2]}</button></div><div class="max-w-2xl mx-auto mt-5"><button class="btn bo" onclick="cp()">Copy link to share</button></div>`,
    ) +
    S(
      0,
      `<h2 class="text-2xl sm:text-3xl">More to read</h2><div class="grid md:grid-cols-3 gap-5 mt-6">${o.slice(0, 3).map(([x, j]) => `<article class="card p-4 cursor-pointer" onclick="location.hash='post-${j}'"><div class="zm rounded-2xl h-36">${ph("b" + j, x[0])}</div><span class="pill mt-4">${x[0]}</span><h3 class="text-base mt-2 leading-snug">${x[1]}</h3><p class="text-sm font-bold mt-3" style="color:var(--pk)">Read article →</p></article>`).join("")}</div>`,
    )
  );
}
addEventListener("hashchange", route);
/* Articles managed on the admin page replace the built-in ones when available */
const clean = (v) => String(v || "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
fetch("/api/admin")
  .then((r) => r.json())
  .then(({ posts }) => {
    if (!posts || !posts.length) return;
    ART.length = POSTS.length = 0;
    posts.forEach((p, i) => {
      const parts = clean(p.body).split(/\n\s*\n/);
      ART.push([clean(p.category), clean(p.title), parts.filter((x) => !x.startsWith("## ")).join("\n\n")]);
      POSTS.push({
        read: Math.max(1, Math.round(p.body.split(/\s+/).length / 200)),
        body: parts.map((x) => (x.startsWith("## ") ? ["h", x.slice(3)] : ["p", x])),
      });
      IMG["b" + i] = /^(https:\/\/|assets\/)/.test(p.image) ? clean(p.image) : undefined;
    });
    route();
  })
  .catch(() => {});
badge();
route();
