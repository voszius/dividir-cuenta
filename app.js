(function () {
  const { parseMoney, formatCOP, $, $$, on, load, save, clear, shareText } = Kit;
  const KEY = "dividir-cuenta-v1";
  let state = load(KEY, { people: ["Ana", "Beto"], expenses: [] });

  function persist() { save(KEY, state); render(); }

  function render() {
    const people = state.people;
    $("#people").innerHTML = people.map((p,i) => `<span class="link-chip" style="cursor:pointer" data-del="${i}" title="Quitar">${p} ×</span>`).join("") || "<span class='hint'>Agrega al menos dos personas.</span>";
    const opts = people.map((p) => `<option>${p}</option>`).join("");
    $("#epayer").innerHTML = opts;
    $("#among").innerHTML = people.map((p) => `<label><input type="checkbox" value="${p}" checked> ${p}</label>`).join("");
    $("#elist").innerHTML = state.expenses.map((e,i) => `<li class="debt"><div><div class="debt-name">${e.desc || "Gasto"}</div><div class="hint">${e.payer} pagó $${formatCOP(e.amount)} · se divide entre ${(e.among||people).join(", ")}</div></div><button type="button" class="btn small danger" data-ex="${i}">Quitar</button></li>`).join("") || "<p class='hint'>Aún no hay gastos.</p>";
    const nets = Dividir.nets(people, state.expenses);
    const transfers = Dividir.settle(nets);
    if (!people.length) { $("#settle").innerHTML = ""; return; }
    const balances = Object.entries(nets).map(([n,v]) => `<div><span>${n}</span><b>${v>=-0.05?"+":"−"}$${formatCOP(Math.abs(v))}</b></div>`).join("");
    const pays = transfers.length
      ? transfers.map((t) => `<div class="debt"><div class="debt-name">${t.from} le transfiere a ${t.to}</div><b>$${formatCOP(t.amount)}</b></div>`).join("")
      : "<p>Nadie se debe nada, o aún no hay gastos.</p>";
    $("#settle").innerHTML = `<div class="kv">${balances}</div><div style="margin-top:14px">${pays}</div>`;
    window._transfers = transfers;
  }

  on($("#p-form"), "submit", (e) => {
    e.preventDefault();
    const n = $("#pname").value.trim();
    if (n && !state.people.includes(n)) state.people.push(n);
    $("#pname").value = "";
    persist();
  });
  on($("#e-form"), "submit", (e) => {
    e.preventDefault();
    const amount = parseMoney($("#eamt").value);
    if (!Number.isFinite(amount) || amount <= 0 || !state.people.length) return;
    const among = $$("#among input:checked").map((x) => x.value);
    state.expenses.push({ desc: $("#edesc").value.trim(), amount, payer: $("#epayer").value, among });
    $("#edesc").value = ""; $("#eamt").value = "";
    persist();
  });
  on($("#people"), "click", (e) => {
    const i = e.target.getAttribute("data-del");
    if (i == null) return;
    const name = state.people[Number(i)];
    state.people.splice(Number(i), 1);
    state.expenses = state.expenses.filter((x) => x.payer !== name);
    persist();
  });
  on($("#elist"), "click", (e) => {
    const i = e.target.getAttribute("data-ex");
    if (i == null) return;
    state.expenses.splice(Number(i), 1);
    persist();
  });
  on($("#btn-clear"), "click", () => { if (confirm("¿Borrar personas y gastos?")) { state = { people: [], expenses: [] }; clear(KEY); persist(); } });
  on($("#btn-wa"), "click", () => {
    const t = window._transfers || [];
    const text = t.length
      ? "Para quedar a mano:\n" + t.map((x) => `• ${x.from} le transfiere $${formatCOP(x.amount)} a ${x.to}`).join("\n") + "\nhttps://voszius.github.io/dividir-cuenta/"
      : "Nadie se debe nada.";
    shareText("Dividir la cuenta", text);
  });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
  render();
})();
