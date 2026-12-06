/* Dividir una cuenta: quién le debe a quién, con el menor número de pagos. */
(function (root) {
  function nets(people, expenses) {
    const names = Array.from(new Set((people || []).map((p) => String(p).trim()).filter(Boolean)));
    const bal = Object.fromEntries(names.map((n) => [n, 0]));
    for (const e of expenses || []) {
      const amount = Number(e.amount);
      if (!Number.isFinite(amount) || amount <= 0) continue;
      const payer = String(e.payer || "").trim();
      let among = (e.among && e.among.length ? e.among : names).map((x) => String(x).trim()).filter((n) => bal[n] != null);
      among = Array.from(new Set(among));
      if (!among.length || bal[payer] == null) continue;
      const share = amount / among.length;
      bal[payer] += amount;
      for (const n of among) bal[n] -= share;
    }
    return bal;
  }

  function settle(balances) {
    const debtors = [], creditors = [];
    for (const [name, v] of Object.entries(balances || {})) {
      const x = Math.round(v * 100) / 100;
      if (x < -0.009) debtors.push({ name, amt: -x });
      else if (x > 0.009) creditors.push({ name, amt: x });
    }
    debtors.sort((a, b) => b.amt - a.amt);
    creditors.sort((a, b) => b.amt - a.amt);
    const transfers = [];
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amt, creditors[j].amt);
      const amount = Math.round(pay * 100) / 100;
      if (amount >= 0.01) transfers.push({ from: debtors[i].name, to: creditors[j].name, amount });
      debtors[i].amt = Math.round((debtors[i].amt - pay) * 100) / 100;
      creditors[j].amt = Math.round((creditors[j].amt - pay) * 100) / 100;
      if (debtors[i].amt < 0.01) i++;
      if (creditors[j].amt < 0.01) j++;
    }
    return transfers;
  }

  const api = { nets, settle };
  root.Dividir = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : global);
