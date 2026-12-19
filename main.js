const SITE = {
  whatsapp: "27605375032",
  deliveryFee: 35,
  hours: []
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const track = (name, data) => { try { if (window.umami) window.umami.track(name, data); } catch {} };
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

(() => {
  const root = document.documentElement, box = $("#launch");
  if (!root.classList.contains("prelaunch") || !box) return;
  const at = Date.parse(root.dataset.launch);
  const els = { d: $("[data-cd=d]"), h: $("[data-cd=h]"), m: $("[data-cd=m]"), s: $("[data-cd=s]") };
  const pad = n => String(n).padStart(2, "0");
  $("main").setAttribute("aria-hidden", "true");
  let timer;
  const open = () => {
    clearInterval(timer);
    box.classList.add("is-out");
    setTimeout(() => {
      root.classList.remove("prelaunch");
      $("main").removeAttribute("aria-hidden");
      box.remove();
      dispatchEvent(new Event("scroll"));
    }, 950);
  };
  const tick = () => {
    const left = at - Date.now();
    if (left <= 0) return open();
    const t = Math.floor(left / 1000);
    const v = { d: Math.floor(t / 86400), h: Math.floor(t / 3600) % 24, m: Math.floor(t / 60) % 60, s: t % 60 };
    for (const k in v) {
      const txt = pad(v[k]);
      if (els[k].textContent !== txt) {
        els[k].textContent = txt;
        if (!reduced) { els[k].classList.remove("tick"); void els[k].offsetWidth; els[k].classList.add("tick"); }
      }
    }
  };
  tick();
  timer = setInterval(tick, 250);
})();

(() => {
  if (SITE.hours.length) {
    $("[data-hours]").innerHTML = SITE.hours.map(([d, t]) => `<li><span>${d}</span><b>${t}</b></li>`).join("");
  }
  $$("[data-year]").forEach(e => (e.textContent = new Date().getFullYear()));
})();

(() => {
  const nav = $("#nav"), fab = $(".fab"), hero = $(".hero");
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("is-solid", y > 40);
    fab.classList.toggle("show", y > hero.offsetHeight * 0.7);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

(() => {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach(el => io.observe(el));

  const tabs = $$(".tab"), cats = $$(".cat"), bar = $(".menu__tabs");
  const setActive = id => tabs.forEach(t => {
    const on = t.getAttribute("href") === "#" + id;
    t.classList.toggle("is-active", on);
    on ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current");
    if (on && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: t.offsetLeft - bar.clientWidth / 2 + t.offsetWidth / 2, behavior: "smooth" });
  });
  let lock = 0, current = "";
  const spy = () => {
    if (Date.now() < lock) return;
    const line = bar.getBoundingClientRect().bottom + 40;
    let id = cats[0].id, last = -Infinity;
    for (const c of cats) {
      const t = c.getBoundingClientRect().top;
      if (t <= line && t > last + 10) { id = c.id; last = t; }
    }
    if (id !== current) { current = id; setActive(id); }
  };
  tabs.forEach(t => t.addEventListener("click", e => {
    e.preventDefault();
    const id = t.getAttribute("href").slice(1), el = document.getElementById(id);
    current = id; setActive(id); lock = Date.now() + 900;
    const y = el.getBoundingClientRect().top + scrollY - bar.getBoundingClientRect().height - 100;
    scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  }));
  addEventListener("scroll", spy, { passive: true });
  spy();
})();

$$("[data-smoke]").forEach(c => {
  if (reduced) return;
  const ctx = c.getContext("2d");
  let w, h, dpr, puffs = [], embers = [], running = true;

  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.clientWidth; h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const puff = (init) => ({
    x: Math.random() * w,
    y: init ? Math.random() * h : h + 80,
    r: 80 + Math.random() * 180,
    vy: 0.25 + Math.random() * 0.45,
    vx: (Math.random() - 0.5) * 0.25,
    a: 0,
    max: 0.05 + Math.random() * 0.07,
    life: 0,
    span: 600 + Math.random() * 700,
    wob: Math.random() * Math.PI * 2
  });

  const ember = () => ({
    x: w * (0.2 + Math.random() * 0.6),
    y: h + 10,
    vy: 0.8 + Math.random() * 1.6,
    vx: (Math.random() - 0.5) * 0.6,
    s: 0.8 + Math.random() * 1.8,
    life: 0,
    span: 200 + Math.random() * 240,
    wob: Math.random() * 10
  });

  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 256;
  const sg = sprite.getContext("2d");
  const grad = sg.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(220,210,195,1)");
  grad.addColorStop(0.45, "rgba(200,190,175,.45)");
  grad.addColorStop(1, "rgba(200,190,175,0)");
  sg.fillStyle = grad; sg.fillRect(0, 0, 256, 256);

  size();
  const count = w < 700 ? 16 : 30;
  for (let i = 0; i < count; i++) puffs.push(puff(true));
  addEventListener("resize", size);

  new IntersectionObserver(([e]) => {
    running = e.isIntersecting;
    if (running) requestAnimationFrame(tick);
  }).observe(c);

  function tick() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of puffs) {
      p.life++;
      p.wob += 0.008;
      p.x += p.vx + Math.sin(p.wob) * 0.3;
      p.y -= p.vy;
      p.r += 0.12;
      const t = p.life / p.span;
      p.a = t < 0.2 ? (t / 0.2) * p.max : Math.max(0, p.max * (1 - (t - 0.2) / 0.8));
      ctx.globalAlpha = p.a;
      ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      if (p.life > p.span || p.y < -p.r) Object.assign(p, puff(false));
    }
    if (Math.random() < 0.35) embers.push(ember());
    ctx.globalCompositeOperation = "lighter";
    embers = embers.filter(e => {
      e.life++;
      e.wob += 0.05;
      e.x += e.vx + Math.sin(e.wob) * 0.4;
      e.y -= e.vy;
      const t = e.life / e.span;
      ctx.globalAlpha = Math.max(0, 1 - t) * 0.9;
      ctx.fillStyle = t < 0.4 ? "#ffb35a" : "#e2572b";
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.s * (1 - t * 0.6), 0, Math.PI * 2);
      ctx.fill();
      return e.life < e.span;
    });
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
});

(() => {
  const KEY = "smokeshack-order";
  const EXTRAS = ["Jalapeños", "Sweet peppadews", "Grilled onion"];
  const DRINKS = [...new Set($$("[data-drink]").map(b => b.dataset.add))];
  const isDrink = n => DRINKS.some(d => n === d || n.startsWith(`${d} (`));
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cart = []; }

  const drawer = $("#drawer"), lines = $("[data-lines]"), empty = $("[data-empty]");
  const feeRow = $("[data-fee]"), estNote = $("[data-est-note]"), preWrap = $("[data-preorder]"), timeWrap = $("[data-time-wrap]");
  $("[data-fee-amt]").textContent = "R" + SITE.deliveryFee;
  const totalEl = $("[data-total]"), send = $("[data-send]"), form = $("[data-form]"), toast = $("[data-toast]");
  const rand = n => "R" + n.toLocaleString("en-ZA");
  let toastT;

  const HOURS = { 1: [600, 1140], 2: [600, 1140], 3: [600, 1140], 4: [600, 1140], 5: [600, 1140], 6: [600, 1020] };
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const LEAD = 30, STEP = 15;
  const sast = (t = Date.now()) => { const d = new Date(t + 7200e3); return { key: d.toISOString().slice(0, 10), d: d.getUTCDate(), m: d.getUTCMonth(), w: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() }; };
  const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const slotSel = $("[data-slots]"), status = $("[data-status]");

  const lead = () => Math.max(LEAD, ...cart.map(i => i.l || 0));
  const slots = () => {
    const now = sast(), today = HOURS[now.w], days = [], L = lead(), launch = cart.reduce((a, i) => (i.f && i.f > a ? i.f : a), "");
    const asapText = L > LEAD ? "ASAP (about 1 hour)" : "ASAP (about 30 min)";
    const asap = (!launch || now.key >= launch) && today && now.min >= today[0] && now.min + L <= today[1];
    for (let k = 0; k < 14 && days.length < 2; k++) {
      const x = sast(Date.now() + k * 864e5), h = HOURS[x.w];
      if (!h || (launch && x.key < launch)) continue;
      const from = k ? h[0] : Math.max(h[0], Math.ceil((now.min + L) / STEP) * STEP);
      const times = [];
      for (let t = from; t <= h[1]; t += STEP) times.push(hhmm(t));
      if (!times.length) continue;
      const date = `${DAYS[x.w]} ${x.d} ${MONTHS[x.m]}`;
      days.push({ label: k === 0 ? `Today, ${date}` : k === 1 ? `Tomorrow, ${date}` : date, short: k === 0 ? "today" : k === 1 ? "tomorrow" : `${DAYS[x.w]} ${x.d} ${MONTHS[x.m]}`, tag: k === 0 ? "Today" : k === 1 ? "Tomorrow" : `${DAYS[x.w].slice(0, 3)} ${x.d} ${MONTHS[x.m].slice(0, 3)}`, times });
    }
    const prev = slotSel.value;
    slotSel.innerHTML = (asap ? `<option value="${asapText}">${asapText}</option>` : "") +
      days.map(g => `<optgroup label="${g.label}">${g.times.map(t => `<option value="${g.label}, ${t}">${g.tag}, ${t}</option>`).join("")}</optgroup>`).join("");
    if ([...slotSel.options].some(o => o.value === prev)) slotSel.value = prev;
    else if (prev && !prev.startsWith("ASAP")) slotSel.dataset.lost = "1";
    const first = days[0];
    status.innerHTML = launch && now.key < launch && first
      ? `<b>Chuck and Pap starts Tuesday 8 December.</b> Pick a slot from ${first.short} at ${first.times[0]}.`
      : asap
      ? `<b>Open now</b> until ${hhmm(today[1])}. Order ASAP or pick a later slot.`
      : today && now.min >= today[0] && now.min < today[1]
        ? `<b>Last orders have passed</b> for today. Pick a slot for ${first ? first.short : "our next open day"}.`
        : `<b>Closed right now.</b> Pick a slot from ${first ? `${first.short} at ${first.times[0]}` : "our next open day"} and we'll have it ready.`;
    status.classList.toggle("is-open", !!asap);
    return prev;
  };

  const checkWhen = () => {
    const el = form.elements.when, v = el.value;
    let msg = "";
    if (v) {
      const [dt, tm] = v.split("T"), [y, mo, d] = dt.split("-").map(Number), [hh, mm] = tm.split(":").map(Number);
      const h = HOURS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()], t = hh * 60 + mm;
      if (!h || t < h[0] || t > h[1]) msg = "Pick a time in our trading hours: Monday to Friday 10:00 to 19:00, Saturday 10:00 to 17:00.";
    }
    el.setCustomValidity(msg);
  };

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} };
  const count = () => cart.reduce((n, i) => n + i.q, 0);
  const subtotal = () => cart.reduce((n, i) => n + i.q * i.p, 0);
  const delivering = () => form.elements.mode.value === "deliver";
  const fee = () => (delivering() && cart.length ? +(form.elements.zone.value || SITE.deliveryFee) : 0);
  const total = () => subtotal() + fee();

  const upsell = $("[data-upsell]"), upTotal = $("[data-upsell-total]");
  const render = () => {
    const n = count();
    $$("[data-cart-count]").forEach(b => {
      if (b.textContent !== String(n)) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
      b.textContent = n;
    });
    empty.hidden = n > 0;
    form.classList.toggle("is-hidden", n === 0);
    send.disabled = n === 0;
    totalEl.textContent = rand(total());
    const hasPre = cart.some(i => i.pre);
    estNote.hidden = !hasPre;
    const preTotal = cart.filter(i => i.pre).reduce((n, i) => n + i.q * i.p, 0);
    $("[data-deposit]").textContent = rand(Math.ceil(preTotal / 2));
    preWrap.hidden = !hasPre;
    form.elements.when.required = hasPre;
    if (hasPre) {
      const min = new Date(Date.now() + 24 * 3600e3 + 5 * 60e3);
      const pad = v => String(v).padStart(2, "0");
      form.elements.when.min = `${min.getFullYear()}-${pad(min.getMonth() + 1)}-${pad(min.getDate())}T${pad(min.getHours())}:${pad(min.getMinutes())}`;
    }
    checkWhen();
    timeWrap.hidden = hasPre;
    slotSel.required = !hasPre;
    slots();
    feeRow.hidden = !fee();
    $("[data-fee-amt]").textContent = rand(fee() || SITE.deliveryFee);
    lines.innerHTML = cart.map((i, k) => `
      <li class="line">
        <span class="line__name">${i.n}</span>
        <b class="line__sum">${rand(i.q * i.p)}</b>
        <span class="qty"><button type="button" data-dec="${k}" aria-label="One less">−</button><b>${i.q}</b><button type="button" data-inc="${k}" aria-label="One more">+</button></span>
        <button class="line__rm" type="button" data-rm="${k}">Remove</button>
        ${isDrink(i.n) ? "" : `<div class="extras" role="group" aria-label="${i.pre ? "Pre-order" : "Free extras"} for ${i.n}">
          ${i.pre ? `<span class="extras__label">Pre-order, priced by weight</span>` : `<span class="extras__label">Free extras${i.q > 1 ? " (each)" : ""}</span>`}
          ${i.pre ? "" : EXTRAS.map(x => `<button type="button" class="extra${(i.x || []).includes(x) ? " on" : ""}" data-extra="${k}" data-x="${x}" aria-pressed="${(i.x || []).includes(x)}">+ ${x}</button>`).join("")}
        </div>`}
      </li>`).join("");
    upTotal.textContent = $("[data-total]").textContent;
  };

  const say = (html) => {
    toast.innerHTML = html;
    toast.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove("show"), 1800);
  };

  const SOLD_OUT = [{ match: /brisket/i, until: Date.parse("2026-12-21T10:00:00+02:00") }, { match: /chuck/i, until: Infinity }];
  const outRule = n => SOLD_OUT.find(r => Date.now() < r.until && r.match.test(n));
  const soldOut = n => !!outRule(n);
  const backWhen = n => {
    const r = outRule(n);
    if (!r || r.until === Infinity) return "";
    const day = t => new Date(t + 7200e3).toISOString().slice(0, 10);
    if (day(r.until) === day(Date.now() + 864e5)) return "tomorrow";
    return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date(r.until + 7200e3).getUTCDay()];
  };
  const outMsg = n => (backWhen(n) ? `sold out until ${backWhen(n)}` : "sold out");
  $$("[data-add]").forEach(b => {
    if (!soldOut(b.dataset.add)) return;
    b.disabled = true;
    b.classList.add("is-out");
    b.setAttribute("aria-label", `${b.dataset.add} is ${outMsg(b.dataset.add)}`);
    if (!b.classList.contains("add--sm")) b.textContent = "Sold out";
    const row = b.closest(".item");
    if (row) row.classList.add("item--out"), row.querySelector(".item__name").insertAdjacentHTML("beforeend", ` <em class="out-tag">${backWhen(b.dataset.add) ? `Back ${backWhen(b.dataset.add)}` : "Sold out"}</em>`);
  });

  const add = (n, p, pre = false, l = 0, from = "") => {
    const f = cart.find(i => i.n === n);
    f ? f.q++ : cart.push(pre ? { n, p, q: 1, pre: true } : l ? { n, p, q: 1, l, ...(from ? { f: from } : {}) } : { n, p, q: 1 });
    save(); render();
    say(`Added <b>${n}</b>`);
    track("add_to_order", { item: n, price: p });
  };

  const open = () => { slots(); track("open_order", { items: count(), total: total() }); drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; setTimeout(() => $(".drawer__x").focus(), 50); };
  const close = () => { upsell.hidden = true; drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; };

  document.addEventListener("click", e => {
    const a = e.target.closest("[data-add]");
    if (a) {
      if (soldOut(a.dataset.add)) return say(`Sorry, ${outMsg(a.dataset.add)}`);
      const opt = a.closest(".item") && a.closest(".item").querySelector(".item__opt");
      const name = opt ? `${a.dataset.add} (${opt.value})` : a.dataset.add;
      add(name, +a.dataset.price);
      if (a.closest("[data-upsell]")) say(`${name} added`);
      a.classList.add("added");
      setTimeout(() => a.classList.remove("added"), 600);
      return;
    }
    if (e.target.closest("[data-open-cart]")) return open();
    if (e.target.closest("[data-close-cart]")) return close();
    const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]"), rm = e.target.closest("[data-rm]"), ex = e.target.closest("[data-extra]");
    if (ex) {
      const line = cart[+ex.dataset.extra], x = ex.dataset.x;
      line.x = line.x || [];
      line.x = line.x.includes(x) ? line.x.filter(v => v !== x) : [...line.x, x];
      if (line.x.includes(x)) track("add_extra", { item: line.n, extra: x });
    }
    else if (inc) cart[+inc.dataset.inc].q++;
    else if (dec) { const k = +dec.dataset.dec; if (--cart[k].q < 1) cart.splice(k, 1); }
    else if (rm) cart.splice(+rm.dataset.rm, 1);
    else return;
    save(); render();
  });

  addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("open")) close(); });

  let upsold = false;
  $$("[data-upsell-go]").forEach(b => b.addEventListener("click", () => { upsell.hidden = true; track("upsell_done", { drinks: cart.filter(i => isDrink(i.n)).length }); send.click(); }));
  send.addEventListener("click", () => {
    const gone = cart.filter(i => !i.pre && soldOut(i.n));
    if (gone.length) { cart = cart.filter(i => !gone.includes(i)); save(); render(); return say(`${gone.map(i => i.n).join(", ")} ${outMsg(gone[0].n)}, removed from your order`); }
    if (!cart.some(i => i.pre)) {
      slots();
      if (slotSel.dataset.lost) { say("That time slot has passed, please pick another"); slotSel.focus(); return; }
    }
    if (!form.reportValidity()) return;
    if (!upsold && !cart.some(i => isDrink(i.n))) {
      upsold = true;
      upsell.hidden = false;
      track("upsell_shown");
      setTimeout(() => upsell.querySelector(".add").focus(), 50);
      return;
    }
    const d = new FormData(form);
    const msg = [
      "Howdy Smoke Shack! New order:",
      "",
      ...cart.map(i => `${i.q} x ${i.n} (${i.pre ? "about " : ""}${rand(i.p * i.q)})${i.x && i.x.length ? `\n   extra ${i.x.join(", ").toLowerCase()}` : ""}`),
      "",
      ...(fee() ? [`Delivery: ${form.elements.zone.selectedOptions[0].textContent}`] : []),
      `Total: ${cart.some(i => i.pre) ? "about " : ""}${rand(total())}`,
      ...(cart.some(i => i.pre) ? [`Deposit (50% of brisket): about ${rand(Math.ceil(cart.filter(i => i.pre).reduce((n, i) => n + i.q * i.p, 0) / 2))}, please send payment details`] : []),
      ...(cart.some(i => i.pre) && d.get("when") ? [`PRE-ORDER for: ${new Date(d.get("when")).toLocaleString("en-ZA", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}`] : []),
      `Name: ${d.get("name")}`,
      ...(d.get("mode") === "deliver"
        ? ["DELIVERY", `Address: ${d.get("address").trim()}${d.get("suburb") ? ", " + d.get("suburb") : ""}, Rustenburg`, ...(cart.some(i => i.pre) ? [] : [`Delivery time: ${d.get("time")}`])]
        : ["COLLECTION", ...(cart.some(i => i.pre) ? [] : [`Collection time: ${d.get("time")}`])]),
      d.get("notes") ? `Notes: ${d.get("notes")}` : ""
    ].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n").trim();
    track("order_sent", { mode: d.get("mode"), items: count(), total: total() });
    window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });

  const deliver = $("[data-deliver]"), timeLabel = $("[data-time-label]");
  const syncMode = () => {
    const d = form.elements.mode.value === "deliver";
    deliver.hidden = !d;
    form.elements.address.required = d;
    timeLabel.textContent = d ? "Delivery time" : "Collection time";
  };
  form.elements.when.addEventListener("input", checkWhen);
  slotSel.addEventListener("change", () => { delete slotSel.dataset.lost; });
  setInterval(() => { if (drawer.classList.contains("open")) slots(); }, 60e3);
  form.addEventListener("change", e => { if (e.target.name === "mode") { syncMode(); render(); } if (e.target.name === "zone") render(); });

  const cSide = $("[data-chuck-side]"), cAdd = $("[data-chuck-add]");
  if (cAdd && soldOut("Smoked Chuck plate")) { cAdd.disabled = true; cAdd.classList.add("is-out"); cAdd.textContent = backWhen("Smoked Chuck plate") ? `Sold out, back ${backWhen("Smoked Chuck plate")}` : "Sold out"; cSide.disabled = true; }
  if (cAdd) cAdd.addEventListener("click", () => { add(`Smoked Chuck plate with ${cSide.value}`, 250, false, 60, "2026-12-08"); open(); });

  const wSel = $("[data-whole-weight]"), wEst = $("[data-whole-est]"), wAdd = $("[data-whole-add]");
  if (wSel) {
    const per = 450;
    const kg = () => +wSel.value;
    const show = () => { wEst.textContent = rand(Math.round(kg() * per)); };
    wSel.addEventListener("change", show);
    show();
    wAdd.addEventListener("click", () => {
      const w = kg();
      add(`Whole Piece Brisket, about ${w} kg`, Math.round(w * per), true);
      open();
    });
  }

  syncMode();

  render();
})();
