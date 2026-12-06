const assert = require("assert");
const D = require("./calc.js");
const n = D.nets(["Ana", "Beto", "Carla"], [{ payer: "Ana", amount: 90, among: ["Ana", "Beto", "Carla"] }]);
assert.ok(Math.abs(n.Ana - 60) < 0.01);
const t = D.settle(n);
assert.equal(t.length, 2);
console.log("dividir ok");
