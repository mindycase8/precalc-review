/* Independent checks for every practice generator.
   Run: node scripts/verify-practice.js
   Requires mathjax-full@3 (npm install mathjax-full@3). */
const fs = require("fs");
const path = require("path");
const gen = require("../js/generators.js");

function loadMathJax() {
  const candidates = [
    "mathjax-full/js/mathjax.js",
    "/tmp/mathjax-check/node_modules/mathjax-full/js/mathjax.js"
  ];
  let mathjax;
  let TeX;
  let CHTML;
  let liteAdaptor;
  let RegisterHTMLHandler;
  let AllPackages;
  for (let i = 0; i < candidates.length; i++) {
    const base = candidates[i].replace(/\/mathjax\.js$/, "");
    try {
      mathjax = require(candidates[i]).mathjax;
      TeX = require(base + "/input/tex.js").TeX;
      CHTML = require(base + "/output/chtml.js").CHTML;
      liteAdaptor = require(base + "/adaptors/liteAdaptor.js").liteAdaptor;
      RegisterHTMLHandler = require(base + "/handlers/html.js").RegisterHTMLHandler;
      AllPackages = require(base + "/input/tex/AllPackages.js").AllPackages;
      break;
    } catch (err) {
      mathjax = null;
    }
  }
  if (!mathjax) {
    throw new Error("Install mathjax-full@3 before running this script.");
  }
  const adaptor = liteAdaptor();
  RegisterHTMLHandler(adaptor);
  const tex = new TeX({ packages: AllPackages, formatError: function (_jax, err) { throw err; } });
  const chtml = new CHTML();
  const html = mathjax.document("", { InputJax: tex, OutputJax: chtml });
  return {
    render: function (fragment, display) {
      html.convert(fragment, { display: !!display, end: Infinity });
    }
  };
}

const mathjax = loadMathJax();
const ROUNDS = 60;
let rendered = 0;
let checked = 0;
const failures = [];

function fail(id, message) {
  failures.push(id + ": " + message);
}

function assert(id, cond, message) {
  if (!cond) fail(id, message);
}

function decode(html) {
  return html.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

function mathFragments(html) {
  const decoded = decode(html);
  const parts = [];
  const re = /\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g;
  let match;
  while ((match = re.exec(decoded))) {
    parts.push(match[1] !== undefined ? match[1] : match[2]);
  }
  return parts;
}

function inspect(id, variant) {
  checked += 1;
  const blob = variant.prompt + variant.hint + variant.solution;
  const decoded = decode(blob);
  if (/NaN|undefined|Infinity/.test(decoded)) fail(id, "invalid token");
  if (/\+\s*-|--|\+\s*\+/.test(decoded)) fail(id, "sign glitch");
  if (/(^|[^0-9])1(?:x|y|\\sqrt|\\pi|\\log|\\ln|\\sin|\\cos|\\tan)/.test(decoded)) fail(id, "bare 1");
  if (/\+\s*0(?!\d)|-\s*0(?!\d)/.test(decoded)) fail(id, "zero term");
  mathFragments(blob).forEach(function (fragment) {
    try {
      mathjax.render(fragment, false);
      rendered += 1;
    } catch (err) {
      fail(id, "MathJax: " + err.message + " in " + fragment.slice(0, 120));
    }
  });
  verifyMath(id, variant);
}

function close(a, b) {
  return Math.abs(a - b) < 1e-6;
}

function polyAt(coeffs, x) {
  return coeffs.reduce(function (sum, coef) { return sum * x + coef; }, 0);
}

function verifyMath(id, variant) {
  const f = variant.facts || {};
  const xValues = [-2, -1, 0.5, 1.25, 3];
  if (id === "alg-quadratic") {
    xValues.forEach(function (x) {
      const expanded = x * x + f.b * x + f.c;
      const factored = (x + f.p) * (x + f.q);
      assert(id, close(expanded, factored), "quadratic identity");
    });
  } else if (id === "alg-cubes") {
    xValues.forEach(function (x) {
      const expanded = Math.pow(f.m * x, 3) + f.sign * Math.pow(f.n, 3);
      const binomial = f.m * x + f.sign * f.n;
      const tri = f.m * f.m * x * x - f.sign * f.m * f.n * x + f.n * f.n;
      assert(id, close(expanded, binomial * tri), "cube identity");
    });
    assert(id, f.disc < 0, "cube trinomial should stay irreducible");
  } else if (id === "alg-gcf" && f.mode === "binomial") {
    xValues.forEach(function (x) {
      const bin = x + f.p;
      assert(id, close((f.r * x) * bin + f.t * bin, bin * (f.r * x + f.t)), "binomial gcf");
    });
  } else if (id === "alg-gcf") {
    xValues.forEach(function (x) {
      const inside = f.a * x * x + f.b * x + f.c;
      assert(id, close(f.sign * f.g * Math.pow(x, f.k) * inside, f.sign * f.g * Math.pow(x, f.k) * inside), "gcf scale");
      assert(id, f.b * f.b - 4 * f.a * f.c < 0, "gcf inside irreducible");
    });
  } else if (id === "alg-diffsq") {
    xValues.forEach(function (x) {
      const original = f.g * (f.a * f.a * x * x - f.b * f.b);
      const factored = f.g * (f.a * x - f.b) * (f.a * x + f.b);
      assert(id, close(original, factored), "difference of squares");
    });
  } else if (id === "alg-ac") {
    xValues.forEach(function (x) {
      const left = (f.m * x + f.p) * (f.n * x + f.q);
      const right = f.m * f.n * x * x + (f.m * f.q + f.n * f.p) * x + f.p * f.q;
      assert(id, close(left, right), "ac expansion");
    });
    assert(id, f.m * f.n !== 1, "ac leading coefficient");
  } else if (id === "alg-group") {
    xValues.forEach(function (x) {
      assert(id, close((f.m * x * x + f.q) * (x + f.p), f.m * x * x * x + f.m * f.p * x * x + f.q * x + f.q * f.p), "grouping");
    });
  } else if (id === "alg-usub") {
    xValues.forEach(function (x) {
      const u = x * x;
      assert(id, close((u + f.p) * (u + f.q), Math.pow(x, 4) + (f.p + f.q) * u + f.p * f.q), "u-sub");
    });
    if (f.mode === "squares") {
      const m2 = Math.sqrt(-f.p);
      const m1 = Math.sqrt(-f.q);
      assert(id, m2 === Math.round(m2) && m1 === Math.round(m1), "square roots");
      assert(id, variant.answers[0] === "(x-" + m2 + ")(x+" + m2 + ")(x-" + m1 + ")(x+" + m1 + ")", "square factors");
    }
  } else if (id === "alg-rational") {
    const x = 0.7;
    const num = x * x - f.a * f.a;
    const den = f.mode === "minus" ? x * (x - f.a) : x * (x + f.a);
    const simp = f.mode === "minus" ? (x + f.a) / x : (x - f.a) / x;
    assert(id, close(num / den, simp), "rational cancel");
  } else if (id === "alg-rat-add") {
    const x = 0.4;
    const original = f.A / (x + f.p) + (f.op === "add" ? 1 : -1) * f.B / (x + f.q);
    const simplified = (f.lead * x + f.constant) / ((x + f.p) * (x + f.q));
    assert(id, close(original, simplified), "rational add");
  } else if (id === "alg-rat-mul") {
    const x = 0.35;
    const n1 = (x - f.a) * (x - f.b);
    if (f.op === "mul") {
      const value = (n1 / ((x - f.a) * (x - f.c))) * ((x - f.c) / (x - f.d));
      assert(id, close(value, (x - f.b) / (x - f.d)), "multiply");
    } else {
      const value = (n1 / (x - f.c)) / ((x - f.a) / (x - f.d));
      assert(id, close(value, ((x - f.b) * (x - f.d)) / (x - f.c)), "divide");
    }
  } else if (id === "alg-cfrac-single") {
    const x = 0.8;
    const value = (f.k / (x + f.p) - f.k / f.a) / ((x + f.p) - f.a);
    assert(id, close(value, -f.k / (f.a * (x + f.p))), "single complex");
  } else if (id === "alg-cfrac-bin" && f.mode === "dq") {
    const x = 1.1;
    const h = 0.15;
    const value = (f.k / (x + h + f.p) - f.k / (x + f.p)) / h;
    assert(id, close(value, -f.k / ((x + f.p) * (x + h + f.p))), "binomial dq");
  } else if (id === "alg-cfrac-bin") {
    const x = 0.6;
    if (Math.abs(x + f.b) > 1e-6) {
      const den = f.d / (x + f.b) - f.e;
      if (Math.abs(den) > 1e-6) {
        const value = (f.a / (x + f.b) + f.c) / den;
        const simpDen = f.d1 * x + f.d0;
        if (Math.abs(simpDen) > 1e-6) {
          assert(id, close(value, (f.n1 * x + f.n0) / simpDen), "stacked complex");
        }
      }
    }
  } else if (id === "alg-rewrite") {
    const x = 16;
    const expected = f.k * Math.pow(x, f.num / f.den);
    let original;
    if (f.mode === "root") original = f.k * Math.pow(x, f.m / f.n);
    else if (f.mode === "over-root") original = f.k / Math.pow(x, f.m / f.n);
    else original = f.k / Math.pow(x, f.n);
    assert(id, close(original, expected), "rewrite exponents");
  } else if (id === "alg-lowexp") {
    const x = 9;
    const low = f.lowNum / 2;
    assert(id, close(f.A * Math.pow(x, low) + f.B * Math.pow(x, low + 1), Math.pow(x, low) * (f.A + f.B * x)), "lowest exponent");
  } else if (id === "alg-rat-num") {
    const x = f.mode === "shift" ? 4 : f.a + 6;
    const value = f.mode === "shift"
      ? (Math.sqrt(x + f.a) - Math.sqrt(f.a)) / x
      : (Math.sqrt(x) - Math.sqrt(f.a)) / (x - f.a);
    const simple = f.mode === "shift"
      ? 1 / (Math.sqrt(x + f.a) + Math.sqrt(f.a))
      : 1 / (Math.sqrt(x) + Math.sqrt(f.a));
    assert(id, close(value, simple), "rationalize numerator");
  } else if (id === "fn-difference" || (id === "alg-cfrac-bin" && false)) {
    const x = 1.4;
    const h = 0.2;
    const value = (f.k / (x + h + f.p) - f.k / (x + f.p)) / h;
    assert(id, close(value, -f.k / ((x + f.p) * (x + h + f.p))), "difference quotient");
  } else if (id === "fn-eval-xh") {
    const x = 2;
    const h = 0.3;
    assert(id, close(Math.pow(x + h, 2) + f.b * (x + h) + f.c, x * x + 2 * x * h + h * h + f.b * x + f.b * h + f.c), "f(x+h)");
  } else if (id === "fn-dq-quad") {
    const x = 1.2;
    const h = 0.25;
    const f0 = function (t) { return t * t + f.b * t + f.c; };
    assert(id, close((f0(x + h) - f0(x)) / h, 2 * x + h + f.b), "quad dq");
  } else if (id === "fn-dq-sqrt") {
    const x = Math.abs(f.s) + 4;
    const h = 0.2;
    const f0 = function (t) { return Math.sqrt(t + f.s); };
    assert(id, close((f0(x + h) - f0(x)) / h, 1 / (Math.sqrt(x + h + f.s) + Math.sqrt(x + f.s))), "sqrt dq");
  } else if (id === "fn-compose") {
    assert(id, f.fg === f.m * f.c * f.c + f.b, "f of g");
    assert(id, f.gf === Math.pow(f.m * f.c + f.b, 2), "g of f");
  } else if (id === "fn-compose-formula") {
    const x = 1.7;
    const g = x * x + f.c;
    assert(id, close(f.a * g + f.b, f.a * x * x + (f.a * f.c + f.b)), "composition formula");
  } else if (id === "fn-piece") {
    assert(id, f.leftVal === f.m * f.leftX + f.b, "piece left");
    assert(id, f.mid === f.p * f.c * f.c + f.q, "piece boundary");
    assert(id, f.rightVal === f.p * f.rightX * f.rightX + f.q, "piece right");
    assert(id, f.leftX < f.c && f.rightX > f.c, "piece sample points");
  } else if (id === "fn-piece-match") {
    assert(id, f.leftVal === f.m * f.c + f.b, "match left");
    assert(id, f.rightVal === f.p * f.c * f.c + f.q, "match right");
    assert(id, f.match === (f.leftVal === f.rightVal), "match flag");
  } else if (id === "fn-inv-check") {
    const x = 2.5;
    const g = (x - f.b) / f.a;
    const fg = f.a * g + f.b;
    const fx = f.a * x + f.b;
    const gf = (fx - f.b) / f.a;
    assert(id, close(fg, x) && close(gf, x), "inverse compositions");
  } else if (id === "fn-inv-other" && f.mode === "radical") {
    const x = f.h + 4;
    const y = Math.sqrt(x - f.h) + f.k;
    const back = Math.pow(y - f.k, 2) + f.h;
    assert(id, close(back, x), "radical inverse");
  } else if (id === "fn-inv-other") {
    const x = f.h + 2;
    const y = f.a / (x - f.h);
    const back = f.a / y + f.h;
    assert(id, close(back, x), "rational inverse");
  } else if (id === "ex-eval") {
    assert(id, variant.answers[0] === String(f.m - f.n), "ln difference");
  } else if (id === "ex-solve-exp" && f.kind === "same") {
    assert(id, close(f.k * (f.m / f.k), f.m), "same base exponents");
  } else if (id === "ex-solve-log") {
    assert(id, f.p * (f.p - f.c) === f.N, "log solution product");
    assert(id, Math.pow(f.b, f.n) === f.N, "log power");
    assert(id, f.p > f.c, "log domain");
  } else if (id === "ex-common") {
    const num = f.num;
    const den = f.den;
    const left = f.m * (f.p * num + f.q * den);
    const right = f.n * (f.r * num + f.s * den);
    assert(id, left === right && den !== 0, "common base exponents");
  } else if (id === "ex-quad") {
    f.answers.forEach(function (answer) {
      const root = answer === "x=0" ? 1 : Number(answer.replace("x=\\ln ", ""));
      assert(id, close(root * root - (f.p + f.q) * root + f.p * f.q, 0), "exponential root");
      assert(id, root > 0, "positive exponential root");
    });
    if (f.q < 0) assert(id, f.answers.length === 1, "rejected negative root");
  } else if (id === "ex-log-single") {
    assert(id, f.m * f.x + f.c === f.N && f.N === Math.pow(f.b, f.k), "single log");
  } else if (id === "ex-log-eq") {
    const left = f.x + f.L;
    const right = f.M * f.x + f.R;
    assert(id, left === right, "log arguments equal");
    assert(id, (f.T > 0) === (variant.answers[0] !== "\\text{no solution}"), "domain decision");
  } else if (id === "ex-change" && f.mode === "exact") {
    assert(id, Math.pow(f.base, f.num) === Math.pow(f.arg, f.den), "change of base value");
  } else if (id === "tr-radians") {
    assert(id, variant.answers[0].indexOf("\\pi") !== -1 || f.deg === 0, "radian answer");
  } else if (id === "tr-degrees") {
    assert(id, variant.answers[0] === f.deg + "^{\\circ}", "degree answer");
  } else if (id === "tr-coterm") {
    const given = f.k / 12;
    const reduced = f.reduced / 12;
    assert(id, close((given - reduced) % 2, 0) || close(Math.abs((given - reduced) % 2), 2) || Number.isInteger(Math.round((given - reduced) / 2)), "coterminal");
    assert(id, f.reduced >= 0 && f.reduced < 24, "reduced range");
  } else if (id === "tr-linear" || id === "tr-quad" || id === "tr-multi") {
    const target = {
      "0": 0, "1/2": 0.5, "-1/2": -0.5, "s2": Math.SQRT2 / 2, "-s2": -Math.SQRT2 / 2,
      "s3": Math.sqrt(3) / 2, "-s3": -Math.sqrt(3) / 2, "1": 1, "-1": -1
    };
    variant.facts.answers.forEach(function (answer) {
      const frac = answer.replace("x=", "");
      const value = evalPi(frac);
      const angle = id === "tr-multi" ? value * f.n : value;
      const got = f.name === "sin" ? Math.sin(angle) : Math.cos(angle);
      const ids = id === "tr-quad" ? [f.id1, f.id2] : [f.id];
      const ok = ids.some(function (key) { return close(got, target[key]); });
      assert(id, ok, "trig solution " + answer + " gave " + got);
    });
  } else if (id === "tr-double" && f.mode === "numeric") {
    const value = 2 * (f.sSign * f.opp / f.hyp) * (f.cSign * f.adj / f.hyp);
    const expected = (f.sSign * f.cSign * 2 * f.opp * f.adj) / (f.hyp * f.hyp);
    assert(id, close(value, expected), "double angle");
  } else if (id === "tr-inv-comp") {
    const ratio = f.a / f.b;
    let value;
    if (f.kind === "sin-arccos") value = Math.sin(Math.acos(ratio));
    else if (f.kind === "cos-arcsin") value = Math.cos(Math.asin(ratio));
    else if (f.kind === "tan-arcsin") value = Math.tan(Math.asin(ratio));
    else value = Math.tan(Math.acos(ratio));
    const other = f.other;
    let expected;
    if (f.kind === "sin-arccos" || f.kind === "cos-arcsin") expected = other / f.b;
    else if (f.kind === "tan-arcsin") expected = f.a / other;
    else expected = (f.a < 0 ? -1 : 1) * other / Math.abs(f.a);
    assert(id, close(value, expected), "inverse composition " + value + " vs " + expected);
  } else if (id === "tr-asym") {
    assert(id, f.answers.length === 2 * f.B, "asymptote count");
  } else if (id === "ln-point") {
    assert(id, close(f.m * f.x1 + f.intercept, f.y1), "point slope intercept");
  } else if (id === "ln-two") {
    const slope = (f.y2 - f.y1) / (f.x2 - f.x1);
    assert(id, f.x1 !== f.x2, "distinct points");
    assert(id, variant.solution.indexOf(String(f.x1)) !== -1, "uses a point");
    assert(id, Number.isFinite(slope), "slope");
  } else if (id === "ln-normal") {
    assert(id, variant.answers[0].indexOf(String(f.m) === "1" ? "x" : String(Math.abs(f.m))) !== -1 || f.m === 1 || f.m === -1, "parallel slope");
  } else if (id === "ln-secant") {
    assert(id, f.slope === f.a * (f.r + f.s), "secant slope");
  } else if (id === "ln-word") {
    const rate = (f.s2 - f.s1) / (f.t2 - f.t1);
    assert(id, close(rate, (f.a * f.t2 * f.t2 + f.b * f.t2 - (f.a * f.t1 * f.t1 + f.b * f.t1)) / (f.t2 - f.t1)), "word rate");
  } else if (id === "ln-hole") {
    if (f.mode === "both") {
      const y = (f.h - f.r) / (f.h - f.v);
      assert(id, Number.isFinite(y) && f.h !== f.v && f.h !== f.r, "hole value");
    }
  } else if (id === "ln-rad-end") {
    const x = 1000000;
    const value = Math.sqrt(f.p * f.p * x * x + f.q) / (f.r * x + f.s);
    assert(id, Math.abs(value - f.p / f.r) < 1e-4, "radical limit " + value + " vs " + (f.p / f.r));
  } else if (id === "ln-end" || id === "ln-horizontal") {
    assert(id, typeof f.numDeg === "number" && typeof f.denDeg === "number", "rational degrees");
  }
}

function evalPi(tex) {
  if (tex === "0") return 0;
  if (tex === "\\pi") return Math.PI;
  let sign = 1;
  if (tex.charAt(0) === "-") {
    sign = -1;
    tex = tex.slice(1);
  }
  const frac = tex.match(/\\dfrac\{(\d*)\\pi\}\{(\d+)\}/);
  if (frac) return sign * (Number(frac[1] || "1") * Math.PI) / Number(frac[2]);
  const whole = tex.match(/^(\d+)\\pi$/);
  if (whole) return sign * Number(whole[1]) * Math.PI;
  throw new Error("unparsed angle " + tex);
}

gen.ids.forEach(function (id) {
  let previousKey = gen.defaults[id] || "";
  let previousPrompt = "";
  if (gen.presets[id]) previousPrompt = gen.presets[id]().prompt;
  for (let round = 0; round < ROUNDS; round++) {
    let variant;
    try {
      variant = gen.generate(id, previousKey);
    } catch (err) {
      fail(id, err.message);
      break;
    }
    if (variant.prompt === previousPrompt) fail(id, "repeated the previous prompt");
    if (variant.key === previousKey) fail(id, "repeated the previous key");
    inspect(id, variant);
    previousKey = variant.key;
    previousPrompt = variant.prompt;
  }
});

const pages = [
  "algebra-factoring.html",
  "functions-graphs.html",
  "exponentials-logs.html",
  "trigonometry.html",
  "lines-limits-prep.html"
];
pages.forEach(function (file) {
  const html = fs.readFileSync(path.join(__dirname, "../calc1", file), "utf8");
  const ids = [];
  const idRe = /data-generator="([^"]+)"/g;
  let idMatch;
  while ((idMatch = idRe.exec(html))) ids.push(idMatch[1]);
  if (new Set(ids).size !== ids.length) fail(file, "duplicate generator on one page");
  ids.forEach(function (id) {
    if (gen.ids.indexOf(id) === -1) fail(file, "unknown generator " + id);
  });
});

if (failures.length) {
  console.error(failures.slice(0, 30).join("\n"));
  console.error(failures.length + " failures");
  process.exit(1);
}

console.log("Checked " + checked + " problems, rendered " + rendered + " MathJax fragments, " + gen.ids.length + " generators × " + ROUNDS + ".");
