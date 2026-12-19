/* Fresh practice problems for the five Calculus 1 modules.
   Every variant is built in the browser from exact integer arithmetic.
   Nothing is stored, sent, or written to localStorage. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.PracticeGenerators = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      var t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  function ipow(base, exp) {
    var result = 1;
    var e = exp;
    var b = base;
    while (e > 0) {
      if (e % 2) {
        result *= b;
      }
      b *= b;
      e = Math.floor(e / 2);
    }
    return result;
  }

  function randInt(lo, hi) {
    return lo + Math.floor(Math.random() * (hi - lo + 1));
  }

  function choice(list) {
    return list[randInt(0, list.length - 1)];
  }

  function nonzero(lo, hi) {
    var n = 0;
    while (n === 0) {
      n = randInt(lo, hi);
    }
    return n;
  }

  function tex(math) {
    return "\\(" + math + "\\)";
  }

  function para() {
    var html = "";
    for (var i = 0; i < arguments.length; i++) {
      html += "<p>" + arguments[i] + "</p>";
    }
    return html;
  }

  function answerPara(parts) {
    var bits = [];
    for (var i = 0; i < parts.length; i++) {
      bits.push(tex(parts[i]));
    }
    return "<p><strong>Answer:</strong> " + bits.join(" and ") + ".</p>";
  }

  function poly(coeffs, variable) {
    var out = "";
    var started = false;
    for (var i = 0; i < coeffs.length; i++) {
      var coef = coeffs[i];
      if (coef === 0) {
        continue;
      }
      var power = coeffs.length - 1 - i;
      var mag = Math.abs(coef);
      var core;
      if (power === 0) {
        core = String(mag);
      } else {
        var v = power === 1 ? variable : variable + "^{" + power + "}";
        core = mag === 1 ? v : String(mag) + v;
      }
      if (!started) {
        out += (coef < 0 ? "-" : "") + core;
        started = true;
      } else {
        out += (coef < 0 ? "-" : "+") + core;
      }
    }
    return out || "0";
  }

  function fracLatex(num, den) {
    if (den < 0) {
      num = -num;
      den = -den;
    }
    var g = gcd(num, den);
    num /= g;
    den /= g;
    if (den === 1) {
      return String(num);
    }
    if (num < 0) {
      return "-\\dfrac{" + (-num) + "}{" + den + "}";
    }
    return "\\dfrac{" + num + "}{" + den + "}";
  }

  function xPlus(a) {
    if (a === 0) {
      return "x";
    }
    if (a > 0) {
      return "x+" + a;
    }
    return "x-" + (-a);
  }

  function xMinus(a) {
    return xPlus(-a);
  }

  function parenNum(n) {
    return n < 0 ? "(" + n + ")" : String(n);
  }

  function changeFrac(top, bottom, den) {
    var numer;
    if (bottom === 0) {
      numer = String(top);
    } else if (top === 0) {
      numer = bottom < 0 ? String(-bottom) : "-" + parenNum(bottom);
    } else {
      numer = parenNum(top) + "-" + parenNum(bottom);
    }
    if (den === 1) {
      return numer;
    }
    return "\\dfrac{" + numer + "}{" + den + "}";
  }

  function shownChange(top, bottom, den, value) {
    var frac = changeFrac(top, bottom, den);
    return frac === String(value) ? frac : frac + "=" + value;
  }

  function linFactor(p) {
    if (p > 0) {
      return "(x+" + p + ")";
    }
    if (p < 0) {
      return "(x-" + (-p) + ")";
    }
    return "x";
  }

  function piTimes(num, den) {
    if (num === 0) {
      return "0";
    }
    if (den < 0) {
      num = -num;
      den = -den;
    }
    var g = gcd(num, den);
    num /= g;
    den /= g;
    var sign = "";
    if (num < 0) {
      sign = "-";
      num = -num;
    }
    if (den === 1 && num === 1) {
      return sign + "\\pi";
    }
    if (den === 1) {
      return sign + num + "\\pi";
    }
    if (num === 1) {
      return sign + "\\dfrac{\\pi}{" + den + "}";
    }
    return sign + "\\dfrac{" + num + "\\pi}{" + den + "}";
  }

  function powerOfX(e) {
    if (e === 0) {
      return "1";
    }
    if (e === 1) {
      return "x";
    }
    if (e === -1) {
      return "\\dfrac{1}{x}";
    }
    if (e < 0) {
      return "\\dfrac{1}{x^{" + (-e) + "}}";
    }
    return "x^{" + e + "}";
  }

  function ePower(m) {
    if (m === 1) {
      return "e";
    }
    return "e^{" + m + "}";
  }

  function waveLatex(name, B) {
    if (B === 1) {
      return "\\" + name + " x";
    }
    return "\\" + name + "(" + B + "x)";
  }

  function assertClean(html) {
    var decoded = html.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    if (/NaN|undefined|Infinity/.test(decoded)) {
      throw new Error("Invalid numeric token in generated problem");
    }
    if (/\+\s*-|--|\+\s*\+/.test(decoded)) {
      throw new Error("Sign glitch in generated problem");
    }
    if (/(^|[^0-9])1(?:x|y|\\sqrt|\\pi|\\log|\\ln|\\sin|\\cos|\\tan)/.test(decoded)) {
      throw new Error("Bare coefficient 1 in generated problem");
    }
    if (/\+\s*0(?!\d)|-\s*0(?!\d)/.test(decoded)) {
      throw new Error("Zero term in generated problem");
    }
    var stripped = html.replace(/<\/?(?:p|strong)>/g, "").replace(/&(?:lt|gt|amp);/g, "");
    if (/[<>&]/.test(stripped)) {
      throw new Error("Unescaped HTML in generated problem");
    }
  }

  function pack(key, prompt, hint, solution, exprs, answers, facts) {
    var all = prompt + hint + solution;
    assertClean(all);
    var i;
    for (i = 0; i < exprs.length; i++) {
      if (prompt.indexOf(exprs[i]) === -1) {
        throw new Error("Prompt is missing its expression");
      }
    }
    for (i = 0; i < answers.length; i++) {
      if (solution.indexOf(answers[i]) === -1) {
        throw new Error("Solution is missing its answer");
      }
    }
    return {
      key: key,
      prompt: prompt,
      hint: hint,
      solution: solution,
      exprs: exprs,
      answers: answers,
      facts: facts
    };
  }

  function algQuadratic() {
    var p = nonzero(-8, 8);
    var q = nonzero(-8, 8);
    if (p > q) {
      var swap = p;
      p = q;
      q = swap;
    }
    var b = p + q;
    var c = p * q;
    var expr = poly([1, b, c], "x");
    var factored = linFactor(p) + linFactor(q);
    var signNote = c > 0
      ? (b < 0 ? " Both are negative." : " Both are positive.")
      : " They have opposite signs.";
    var prompt = "Factor " + tex(expr) + ".";
    var hint = para("Find two numbers that multiply to " + tex(String(c)) + " and add to " + tex(String(b)) + "." + signNote);
    var solution = para(
      tex("(" + p + ")(" + q + ")=" + c) + " and " + tex("(" + p + ")+(" + q + ")=" + b) + ".",
      "Those are the constants in the binomial factors."
    ) + answerPara([factored]);
    return pack(p + "," + q, prompt, hint, solution, [expr], [factored], { p: p, q: q, b: b, c: c });
  }

  function algCubes() {
    var m = choice([1, 2, 3]);
    var n = choice([1, 2, 3, 4, 5]);
    var sign = choice([1, -1]);
    var expr = poly([ipow(m, 3), 0, 0, sign * ipow(n, 3)], "x");
    var binomial = (m === 1 ? "(x" : "(" + m + "x") + (sign === 1 ? "+" : "-") + n + ")";
    var tri = poly([m * m, -sign * m * n, n * n], "x");
    var factored = binomial + "(" + tri + ")";
    var aCoef = m * m;
    var bCoef = -sign * m * n;
    var cCoef = n * n;
    var disc = bCoef * bCoef - 4 * aCoef * cCoef;
    var cubeName = sign === 1 ? "sum" : "difference";
    var midWord = sign === 1 ? "minus" : "plus";
    var mx = m === 1 ? "x" : m + "x";
    var cubeAtom = m === 1 ? "x^{3}" : "(" + mx + ")^{3}";
    var squareAtom = m === 1 ? "x^{2}" : "(" + mx + ")^{2}";
    var crossAtom = m === 1 ? "x\\cdot " + n : "(" + mx + ")\\cdot " + n;
    var prompt = "Factor " + tex(expr) + ".";
    var hint = para(
      "This is a " + cubeName + " of cubes: " + tex(cubeAtom + (sign === 1 ? "+" : "-") + n + "^{3}") + ".",
      "The middle sign of the trinomial is the opposite of the binomial’s sign, so it is " + midWord + " the product."
    );
    var solution = para(
      tex(expr + "=" + binomial + "\\big(" + squareAtom + (sign === 1 ? "-" : "+") + crossAtom + "+" + n + "^{2}\\big)"),
      "which simplifies to " + tex(factored) + ".",
      "The trinomial " + tex(tri) + " has no real linear factors. Its discriminant is " +
        tex(String(bCoef * bCoef) + "-" + String(4 * aCoef * cCoef) + "=" + disc + "&lt;0") + "."
    ) + answerPara([factored]);
    return pack(m + "," + n + "," + sign, prompt, hint, solution, [expr], [factored], {
      m: m, n: n, sign: sign, disc: disc
    });
  }

  function algRational() {
    var a = randInt(1, 6);
    var mode = choice(["minus", "plus"]);
    var num = poly([1, 0, -(a * a)], "x");
    var den = mode === "minus" ? poly([1, -a, 0], "x") : poly([1, a, 0], "x");
    var expr = "\\dfrac{" + num + "}{" + den + "}";
    var simplified = mode === "minus" ? xPlus(a) : xMinus(a);
    var answer = "\\dfrac{" + simplified + "}{x}";
    var cancel = mode === "minus" ? xMinus(a) : xPlus(a);
    var excluded = mode === "minus" ? a : -a;
    var prompt = "Simplify " + tex(expr) + ".";
    var hint = para(
      "Factor the numerator as a difference of squares, " + tex("(" + xMinus(a) + ")(" + xPlus(a) + ")") +
        ", and factor " + tex(den) + " before you cancel the common factor " + tex(cancel) + "."
    );
    var domain = "\\text{ for } x\\neq 0,\\ x\\neq " + excluded;
    var solution = para(
      tex("\\dfrac{(" + xMinus(a) + ")(" + xPlus(a) + ")}{" + (mode === "minus" ? "x(" + xMinus(a) + ")" : "x(" + xPlus(a) + ")") + "}=" + answer),
      "provided " + tex("x\\neq 0") + " and " + tex("x\\neq " + excluded) + "."
    ) + answerPara([answer + domain]);
    return pack(a + "," + mode, prompt, hint, solution, [expr], [answer], {
      a: a, mode: mode, excluded: excluded
    });
  }

  function algRationalize() {
    var pairs = [[2, 1], [3, 1], [5, 1], [5, 2], [6, 1], [6, 2], [7, 1], [7, 2], [10, 1], [10, 2], [10, 3], [11, 1], [11, 2], [11, 3], [13, 2], [13, 3], [15, 2], [15, 3], [17, 3], [17, 4], [19, 3], [19, 4]];
    var pair = choice(pairs);
    var m = pair[0];
    var a = pair[1];
    var sub = choice([1, -1]);
    var k = randInt(1, 6);
    var delta = m - a * a;
    var g = gcd(k, delta);
    var A = k / g;
    var C = delta / g;
    var inner = -sub;
    var denom = "\\sqrt{" + m + "}" + (sub === 1 ? "+" : "-") + a;
    var conj = "\\sqrt{" + m + "}" + (inner === 1 ? "+" : "-") + a;
    var expr = "\\dfrac{" + k + "}{" + denom + "}";
    var numTex = k === 1 ? conj : k + "(" + conj + ")";
    var core = "\\sqrt{" + m + "}" + (inner === 1 ? "+" : "-") + a;
    var answerNum = A === 1 ? core : A + "(" + core + ")";
    var answer = C === 1 ? answerNum : "\\dfrac{" + answerNum + "}{" + C + "}";
    var overDiff = "\\dfrac{" + numTex + "}{" + m + "-" + (a * a) + "}";
    var overDelta = delta === 1 ? answer : "\\dfrac{" + numTex + "}{" + delta + "}";
    var chainMath = expr + "\\cdot\\dfrac{" + conj + "}{" + conj + "}=" + overDiff;
    if (overDelta !== overDiff) {
      chainMath += "=" + overDelta;
    }
    if (answer !== overDelta) {
      chainMath += "=" + answer;
    }
    var prompt = "Rationalize the denominator of " + tex(expr) + ".";
    var hint = para(
      "Multiply the numerator " + tex(String(k)) + " and the denominator by the conjugate " + tex(conj) + ". The denominator becomes a difference of squares, " + tex(m + "-" + (a * a)) + "."
    );
    var chain = tex(chainMath);
    var solution = para(chain) + answerPara([answer]);
    return pack([k, m, a, sub].join(","), prompt, hint, solution, [expr], [answer], {
      k: k, m: m, a: a, sub: sub, A: A, C: C, inner: inner, delta: delta
    });
  }

  function algExponents() {
    var den = choice([3, 5]);
    var num = den === 3 ? choice([1, 2]) : choice([1, 2, 3, 4]);
    var mult = randInt(1, Math.floor(6 / num));
    var exp = mult * den;
    var e1 = num * mult;
    var extra = nonzero(-3, 3);
    var final = e1 + extra;
    var base = "(x^{" + num + "/" + den + "})^{" + exp + "}";
    var tail = extra === 1 ? "x" : "x^{" + extra + "}";
    var expr = base + "\\cdot " + tail;
    var e1Tex = e1 === 1 ? "x" : "x^{" + e1 + "}";
    var simplified = powerOfX(final);
    var prompt = "Rewrite " + tex(expr) + " as a single power of " + tex("x") + ".";
    var hint = para(
      "Raise the power first: " + tex(base + "=" + e1Tex) + ". Then add the remaining exponent " + tex(String(extra)) + ".",
      extra < 0 ? "A negative exponent means " + tex("x\\neq 0") + "." : "The root index is odd, so this is defined for every real " + tex("x") + "."
    );
    var domain = extra < 0 ? " for " + tex("x\\neq 0") : " for all real " + tex("x");
    var solution = para(
      tex(base + "=" + e1Tex),
      "Then " + tex(e1Tex + "\\cdot " + tail + "=x^{" + final + "}" + (simplified === "x^{" + final + "}" ? "" : "=" + simplified)) + domain + "."
    ) + answerPara([simplified]);
    return pack(num + "/" + den + "," + exp + "," + extra, prompt, hint, solution, [expr], [simplified], {
      num: num, den: den, exp: exp, extra: extra, e1: e1, final: final
    });
  }

  function groupFactor(expr) {
    if (/^[a-z]$/.test(expr)) {
      return expr;
    }
    return "(" + expr + ")";
  }

  function fnDifference() {
    var k = randInt(1, 5);
    var p = randInt(-6, 6);
    return fnDifferenceFrom(k, p);
  }

  function fnDifferenceFrom(k, p) {
    var left = xPlus(p);
    var fx = "\\dfrac{" + (k === 1 ? "1" : String(k)) + "}{" + left + "}";
    var right = p === 0 ? "x+h" : (p > 0 ? "x+h+" + p : "x+h-" + (-p));
    var denom = groupFactor(left) + groupFactor(right);
    var answer = "-\\dfrac{" + (k === 1 ? "1" : String(k)) + "}{" + denom + "}";
    var prompt = "Let " + tex("f(x)=" + fx) + ". Simplify " + tex("\\dfrac{f(x+h)-f(x)}{h}") + ".";
    var hint = para(
      "Write " + tex("f(x+h)=\\dfrac{" + (k === 1 ? "1" : String(k)) + "}{" + right + "}") + ". Combine the difference over the common denominator " +
        tex(denom) + " before you divide by " + tex("h") + "."
    );
    var numerDrop = k === 1 ? "-h" : "-" + k + "h";
    var solution = para(
      tex("\\dfrac{" + (k === 1 ? "1" : String(k)) + "}{" + right + "}-\\dfrac{" + (k === 1 ? "1" : String(k)) + "}{" + left + "}=\\dfrac{" + (k === 1 ? "" : k) + "\\left(" + left + "-(" + right + ")\\right)}{" + denom + "}=\\dfrac{" + numerDrop + "}{" + denom + "}"),
      "Divide by " + tex("h") + ": " + tex("\\dfrac{" + numerDrop + "}{h" + denom + "}=" + answer) + ".",
      "Keep " + tex("h\\neq 0") + ", and keep both factors in the denominator nonzero."
    ) + answerPara([answer]);
    return pack((k === 1 ? "recip," + p : "recip," + k + "," + p), prompt, hint, solution, [fx], [answer], {
      family: "recip", k: k, p: p, answer: answer
    });
  }

  function fnDomain() {
    var orientation = choice(["left", "right"]);
    var gap = randInt(2, 6);
    var p = randInt(-3, 4);
    var q = p + gap;
    var expr = orientation === "left"
      ? "\\sqrt{" + xMinus(p) + "}+\\ln(" + q + "-x)"
      : "\\sqrt{" + q + "-x}+\\ln(" + xMinus(p) + ")";
    var interval = orientation === "left"
      ? "\\left[" + p + "," + q + "\\right)"
      : "\\left(" + p + "," + q + "\\right]";
    var prompt = "Find the domain of " + tex(expr) + ".";
    var hint = para(
      orientation === "left"
        ? "The root " + tex("\\sqrt{" + xMinus(p) + "}") + " includes its endpoint. The log " + tex("\\ln(" + q + "-x)") + " excludes its endpoint. Intersect the two inequalities."
        : "The log " + tex("\\ln(" + xMinus(p) + ")") + " excludes its endpoint. The root " + tex("\\sqrt{" + q + "-x}") + " includes its endpoint. Intersect " + tex("x&gt;" + p) + " with " + tex("x\\le " + q) + "."
    );
    var solution = orientation === "left"
      ? para(
        "Root: " + tex(xMinus(p) + "\\ge 0") + ", so " + tex("x\\ge " + p) + ". Log: " + tex(q + "-x&gt;0") + ", so " + tex("x&lt;" + q) + ".",
        "The value " + tex(String(p)) + " is included because the root of zero is zero. The value " + tex(String(q)) + " is excluded because the log of zero is not defined."
      )
      : para(
        "Log: " + tex(xMinus(p) + "&gt;0") + ", so " + tex("x&gt;" + p) + ". Root: " + tex(q + "-x\\ge 0") + ", so " + tex("x\\le " + q) + ".",
        "The value " + tex(String(p)) + " is excluded by the logarithm. The value " + tex(String(q)) + " is included because the root of zero is zero."
      );
    solution += answerPara([interval]);
    return pack(p + "," + q + "," + orientation, prompt, hint, solution, [expr], [interval], {
      p: p, q: q, orientation: orientation
    });
  }

  function fnTransform() {
    var h = nonzero(-6, 6);
    var k = nonzero(-6, 6);
    var expr = "\\sqrt{" + xMinus(h) + "}";
    if (k > 0) {
      expr += "+" + k;
    } else {
      expr += "-" + (-k);
    }
    var horiz = h > 0 ? "right " + h : "left " + (-h);
    var vert = k > 0 ? "up " + k : "down " + (-k);
    var point = "(" + h + "," + k + ")";
    var prompt = "Describe how the graph of " + tex("y=" + expr) + " is obtained from " + tex("y=\\sqrt{x}") + ", and name the new starting point.";
    var hint = para(
      "Inside, " + tex(xMinus(h)) + " is a horizontal shift. The outside " + tex(k > 0 ? "+" + k : "-" + (-k)) + " is vertical. The parent square root starts at " + tex("(0,0)") + "."
    );
    var solution = para(
      "Shift " + horiz + " and " + vert + ". The point " + tex("(0,0)") + " moves to " + tex(point) + ". The domain is " + tex("\\left[" + h + ",\\infty\\right)") + "."
    ) + "<p><strong>Answer:</strong> " + horiz + ", " + vert + ", starting point " + tex(point) + ".</p>";
    return pack(h + "," + k, prompt, hint, solution, [expr], [horiz, vert, point], { h: h, k: k, horiz: horiz, vert: vert, point: point });
  }

  function fnCompose() {
    var m = choice([-3, -2, -1, 1, 2, 3]);
    var b = nonzero(-6, 6);
    var c = nonzero(-4, 5);
    var fx = poly([m, b], "x");
    var fg = m * c * c + b;
    var gf = (m * c + b) * (m * c + b);
    var prompt = "Let " + tex("f(x)=" + fx) + " and " + tex("g(x)=x^{2}") + ". Compute " + tex("(f\\circ g)(" + c + ")") + " and " + tex("(g\\circ f)(" + c + ")") + ".";
    var hint = para("With " + tex("f(x)=" + fx) + " and " + tex("g(x)=x^{2}") + ", the function closest to " + tex(String(c)) + " acts first. For " + tex("f\\circ g") + ", square first. For " + tex("g\\circ f") + ", apply " + tex("f") + " first.");
    var solution = para(
      tex("g(" + c + ")=" + (c * c)) + " and " + tex("f(" + (c * c) + ")=" + fg) + ", so " + tex("(f\\circ g)(" + c + ")=" + fg) + ".",
      tex("f(" + c + ")=" + (m * c + b)) + " and " + tex("g(" + parenNum(m * c + b) + ")=" + gf) + ", so " + tex("(g\\circ f)(" + c + ")=" + gf) + "."
    ) + answerPara([String(fg), String(gf)]);
    return pack([m, b, c].join(","), prompt, hint, solution, [fx, "x^{2}"], [String(fg), String(gf)], {
      m: m, b: b, c: c, fg: fg, gf: gf
    });
  }

  function fnInverse() {
    var form = choice(["frac", "linear"]);
    var a = randInt(2, 8);
    var b = randInt(-6, 6);
    if (form === "frac") {
      var fx = "\\dfrac{" + xPlus(b) + "}{" + a + "}";
      var inv = poly([a, -b], "x");
      var prompt = "Find " + tex("f^{-1}(x)") + " if " + tex("f(x)=" + fx) + ".";
      var added = b === 0 ? inv : b > 0 ? "(" + inv + ")+" + b : "(" + inv + ")-" + (-b);
      var hint = para("Set " + tex("y=" + fx) + ", swap " + tex("x") + " and " + tex("y") + ", then solve for " + tex("y") + ". Check by composing.");
      var solution = para(
        "From " + tex("x=" + fx.replace(/x/g, "y")) + ", multiply by " + tex(String(a)) + " to get " + tex(a + "x=" + xPlus(b).replace(/x/g, "y")) + ", so " + tex("y=" + inv) + ".",
        "Check: " + tex("f(" + inv + ")=\\dfrac{" + added + "}{" + a + "}=\\dfrac{" + a + "x}{" + a + "}=x") + "."
      ) + answerPara(["f^{-1}(x)=" + inv]);
      return pack("frac," + a + "," + b, prompt, hint, solution, [fx], ["f^{-1}(x)=" + inv], { form: form, a: a, b: b, inv: inv });
    }
    var lin = poly([a, b], "x");
    var invLin = "\\dfrac{" + xMinus(b) + "}{" + a + "}";
    var promptL = "Find " + tex("f^{-1}(x)") + " if " + tex("f(x)=" + lin) + ".";
    var hintL = para("Set " + tex("y=" + lin) + ", swap " + tex("x") + " and " + tex("y") + ", then solve for " + tex("y") + ". Check by composing.");
    var constantBack = b === 0 ? "" : b > 0 ? "+" + b : "-" + (-b);
    var solutionL = para(
      "From " + tex("x=" + poly([a, b], "y")) + ", " + tex("x" + (b < 0 ? "+" + (-b) : b === 0 ? "" : "-" + b) + "=" + a + "y") + ", so " + tex("y=" + invLin) + ".",
      "Check: " + tex("f\\!\\left(" + invLin + "\\right)=" + a + "\\cdot\\dfrac{" + xMinus(b) + "}{" + a + "}" + constantBack + "=x") + "."
    ) + answerPara(["f^{-1}(x)=" + invLin]);
    return pack("linear," + a + "," + b, promptL, hintL, solutionL, [lin], ["f^{-1}(x)=" + invLin], { form: form, a: a, b: b, inv: invLin });
  }

  function exSimplify() {
    var a = randInt(2, 9);
    var k = nonzero(-3, 4);
    var ak = Math.abs(k);
    var second = ak === 1 ? "\\ln x" : ak + "\\ln x";
    var exponent = "\\ln " + a + (k > 0 ? "+" : "-") + second;
    var expr = "e^{" + exponent + "}";
    var answer = k > 0
      ? (k === 1 ? a + "x" : a + "x^{" + k + "}")
      : "\\dfrac{" + a + "}{" + (ak === 1 ? "x" : "x^{" + ak + "}") + "}";
    var prompt = "Simplify " + tex(expr) + " for " + tex("x&gt;0") + ".";
    var hint = para("In " + tex(expr) + ", turn the exponent into a single logarithm before you use " + tex("e^{\\ln(\\text{something})}") + ". The power law rewrites " + tex(second) + ".");
    var powerTex = ak === 1 ? "x" : "x^{" + ak + "}";
    var inside = k > 0 ? (k === 1 ? a + "x" : a + "x^{" + k + "}") : "\\dfrac{" + a + "}{" + powerTex + "}";
    var condensed = k > 0
      ? "\\ln " + a + "+\\ln(" + powerTex + ")=\\ln(" + inside + ")"
      : "\\ln " + a + "-\\ln(" + powerTex + ")=\\ln" + inside;
    var solution = para(
      tex(exponent + "=" + condensed) + ".",
      tex("e^{\\ln(" + inside + ")}=" + answer) + "."
    ) + answerPara([answer]);
    return pack(a + "," + k, prompt, hint, solution, [expr], [answer], { a: a, k: k });
  }

  function exExpand() {
    var p = randInt(1, 3);
    var q = randInt(1, 3);
    var r = randInt(1, 3);
    function powVar(letter, exp) {
      return exp === 1 ? letter : letter + "^{" + exp + "}";
    }
    var expr = "\\log\\dfrac{" + powVar("a", p) + powVar("b", q) + "}{" + powVar("c", r) + "}";
    var answer = (p === 1 ? "\\log a" : p + "\\log a") +
      (q === 1 ? "+\\log b" : "+" + q + "\\log b") +
      (r === 1 ? "-\\log c" : "-" + r + "\\log c");
    var prompt = "Expand " + tex(expr) + ", assuming " + tex("a") + ", " + tex("b") + ", and " + tex("c") + " are positive.";
    var hint = para("For " + tex(expr) + ", use the quotient law first, then the product law. The exponents " + tex(String(p) + ", " + q + ", " + r) + " come down as coefficients, and a coefficient of " + tex("1") + " is not written.");
    var solution = para(
      tex("\\log(" + powVar("a", p) + powVar("b", q) + ")-\\log(" + powVar("c", r) + ")=" + answer) + "."
    ) + answerPara([answer]);
    return pack([p, q, r].join(","), prompt, hint, solution, [expr], [answer], { p: p, q: q, r: r });
  }

  function exSolveExp() {
    var kind = choice(["same", "number"]);
    if (kind === "same") {
      var k = nonzero(-4, 4);
      var m = nonzero(-6, 6);
      var expr = "e^{" + (k === 1 ? "x" : k === -1 ? "-x" : k + "x") + "}=e^{" + (m === 1 ? "1" : m) + "}";
      if (m === 1) {
        expr = "e^{" + (k === 1 ? "x" : k === -1 ? "-x" : k + "x") + "}=e";
      }
      var answer = "x=" + fracLatex(m, k);
      var prompt = "Solve " + tex(expr) + ".";
      var hint = para("In " + tex(expr) + " the exponential is one-to-one, so the exponents are equal. Then divide by the coefficient of " + tex("x") + ".");
      var solution = para(
        tex((k === 1 ? "x" : k === -1 ? "-x" : k + "x") + "=" + m),
        "so " + tex(answer) + "."
      ) + answerPara([answer]);
      return pack("same," + k + "," + m, prompt, hint, solution, [expr], [answer], { kind: kind, k: k, m: m });
    }
    var n = choice([2, 3, 5, 6, 7, 10]);
    var kk = choice([-4, -3, -2, -1, 2, 3, 4]);
    var exprN = "e^{" + (kk === -1 ? "-x" : kk + "x") + "}=" + n;
    var answerN = kk > 0
      ? "x=\\dfrac{\\ln " + n + "}{" + kk + "}"
      : kk === -1
        ? "x=-\\ln " + n
        : "x=-\\dfrac{\\ln " + n + "}{" + (-kk) + "}";
    var promptN = "Solve " + tex(exprN) + ".";
    var hintN = para("Take " + tex("\\ln") + " of both sides of " + tex(exprN) + ". The inverse relationship turns " + tex("\\ln(e^{" + (kk === -1 ? "-x" : kk + "x") + "})") + " into the exponent.");
    var solutionN = para(
      tex("\\ln(e^{" + (kk === -1 ? "-x" : kk + "x") + "})=\\ln " + n),
      "so " + tex((kk === -1 ? "-x" : kk + "x") + "=\\ln " + n) + ", and " + tex(answerN) + "."
    ) + answerPara([answerN]);
    return pack("number," + kk + "," + n, promptN, hintN, solutionN, [exprN], [answerN], { kind: kind, k: kk, m: n });
  }

  function logPairs() {
    var found = [];
    var bases = [2, 3, 4, 5];
    var exps = [2, 3, 4, 5];
    for (var i = 0; i < bases.length; i++) {
      for (var j = 0; j < exps.length; j++) {
        if (bases[i] >= 4 && exps[j] > 2) {
          continue;
        }
        if (bases[i] === 3 && exps[j] > 3) {
          continue;
        }
        var N = ipow(bases[i], exps[j]);
        for (var q = 1; q * q < N; q++) {
          if (N % q === 0) {
            found.push({ b: bases[i], n: exps[j], p: N / q, q: q, N: N });
          }
        }
      }
    }
    return found;
  }

  function exSolveLog() {
    var item = choice(logPairs());
    var c = item.p - item.q;
    var expr = "\\log_{" + item.b + "}x+\\log_{" + item.b + "}(x-" + c + ")=" + item.n;
    var quad = poly([1, -c, -item.N], "x");
    var answer = "x=" + item.p;
    var prompt = "Solve " + tex(expr) + ".";
    var hint = para(
      "Condense to one log, then rewrite " + tex("\\log_{" + item.b + "}(\\text{something})=" + item.n) +
        " as “" + tex(item.b + "^{" + item.n + "}") + " equals that something.” Keep " + tex("x&gt;" + c) + "."
    );
    var solution = para(
      "Domain: " + tex("x&gt;0") + " and " + tex("x-" + c + "&gt;0") + ", so " + tex("x&gt;" + c) + ".",
      tex("\\log_{" + item.b + "}\\big(x(x-" + c + ")\\big)=" + item.n) + " means " + tex("x(x-" + c + ")=" + item.b + "^{" + item.n + "}=" + item.N) + ".",
      tex(quad + "=0") + " factors as " + tex("(x-" + item.p + ")(x+" + item.q + ")=0") + ", so " + tex("x=" + item.p) + " or " + tex("x=-" + item.q) + ".",
      "Only " + tex("x=" + item.p) + " satisfies " + tex("x&gt;" + c) + "."
    ) + answerPara([answer]);
    return pack([item.b, item.n, item.p, item.q].join(","), prompt, hint, solution, [expr], [answer], {
      b: item.b, n: item.n, p: item.p, q: item.q, c: c, N: item.N
    });
  }

  function exEval() {
    var m = randInt(1, 8);
    var n = randInt(1, 8);
    while (n === m) {
      n = randInt(1, 8);
    }
    var expr = "\\ln\\dfrac{" + ePower(m) + "}{" + ePower(n) + "}";
    var answer = String(m - n);
    var prompt = "Evaluate " + tex(expr) + ".";
    var hint = para("For " + tex(expr) + ", either simplify the fraction of exponentials first, or split the log into a difference. Both paths should give the same number.");
    var simplifiedExp = ePower(m - n);
    var solution = para(
      tex("\\dfrac{" + ePower(m) + "}{" + ePower(n) + "}=e^{" + m + "-" + n + "}=" + simplifiedExp) + ", so " + tex("\\ln(" + simplifiedExp + ")=" + answer) + ".",
      "Or " + tex("\\ln(" + ePower(m) + ")-\\ln(" + ePower(n) + ")=" + m + "-" + n + "=" + answer) + "."
    ) + answerPara([answer]);
    return pack(m + "," + n, prompt, hint, solution, [expr], [answer], { m: m, n: n });
  }

  function trRadians() {
    var degrees = [];
    var d;
    for (d = -180; d <= 360; d += 15) {
      degrees.push(d);
    }
    var deg = choice(degrees);
    var expr = deg + "^{\\circ}";
    var answer = piTimes(deg, 180);
    var prompt = "Convert " + tex(expr) + " to radians.";
    var hint = para("Multiply by " + tex("\\dfrac{\\pi}{180}") + " and reduce the fraction " + tex("\\dfrac{" + deg + "}{180}") + ".");
    var solution = para(
      tex(deg + "\\cdot\\dfrac{\\pi}{180}=" + piTimes(deg, 180)) + "."
    ) + answerPara([answer]);
    return pack(String(deg), prompt, hint, solution, [expr], [answer], { deg: deg });
  }

  var EXACT = [
    { num: 0, den: 1, sin: "0", cos: "1" },
    { num: 1, den: 6, sin: "\\dfrac{1}{2}", cos: "\\dfrac{\\sqrt{3}}{2}" },
    { num: 1, den: 4, sin: "\\dfrac{\\sqrt{2}}{2}", cos: "\\dfrac{\\sqrt{2}}{2}" },
    { num: 1, den: 3, sin: "\\dfrac{\\sqrt{3}}{2}", cos: "\\dfrac{1}{2}" },
    { num: 1, den: 2, sin: "1", cos: "0" },
    { num: 2, den: 3, sin: "\\dfrac{\\sqrt{3}}{2}", cos: "-\\dfrac{1}{2}" },
    { num: 3, den: 4, sin: "\\dfrac{\\sqrt{2}}{2}", cos: "-\\dfrac{\\sqrt{2}}{2}" },
    { num: 5, den: 6, sin: "\\dfrac{1}{2}", cos: "-\\dfrac{\\sqrt{3}}{2}" },
    { num: 1, den: 1, sin: "0", cos: "-1" },
    { num: 7, den: 6, sin: "-\\dfrac{1}{2}", cos: "-\\dfrac{\\sqrt{3}}{2}" },
    { num: 5, den: 4, sin: "-\\dfrac{\\sqrt{2}}{2}", cos: "-\\dfrac{\\sqrt{2}}{2}" },
    { num: 4, den: 3, sin: "-\\dfrac{\\sqrt{3}}{2}", cos: "-\\dfrac{1}{2}" },
    { num: 3, den: 2, sin: "-1", cos: "0" },
    { num: 5, den: 3, sin: "-\\dfrac{\\sqrt{3}}{2}", cos: "\\dfrac{1}{2}" },
    { num: 7, den: 4, sin: "-\\dfrac{\\sqrt{2}}{2}", cos: "\\dfrac{\\sqrt{2}}{2}" },
    { num: 11, den: 6, sin: "-\\dfrac{1}{2}", cos: "\\dfrac{\\sqrt{3}}{2}" }
  ];

  function angleLatex(row) {
    return piTimes(row.num, row.den);
  }

  function trExact() {
    var i = randInt(0, EXACT.length - 1);
    var j = randInt(0, EXACT.length - 1);
    while (j === i) {
      j = randInt(0, EXACT.length - 1);
    }
    var fn1 = choice(["sin", "cos"]);
    var fn2 = choice(["sin", "cos"]);
    var a1 = EXACT[i];
    var a2 = EXACT[j];
    var e1 = "\\" + fn1 + (a1.num === 0 ? " 0" : angleLatex(a1));
    var e2 = "\\" + fn2 + (a2.num === 0 ? " 0" : angleLatex(a2));
    var v1 = a1[fn1];
    var v2 = a2[fn2];
    var prompt = "Give the exact values of " + tex(e1) + " and " + tex(e2) + ".";
    var hint = para("Read " + tex(e1) + " and " + tex(e2) + " from the unit circle. Cosine is the " + tex("x") + "-coordinate and sine is the " + tex("y") + "-coordinate. Watch the quadrant before you attach a sign.");
    var solution = para(
      tex(e1 + "=" + v1) + ". " + tex(e2 + "=" + v2) + "."
    ) + answerPara([v1, v2]);
    return pack(fn1 + ":" + a1.num + "/" + a1.den + "|" + fn2 + ":" + a2.num + "/" + a2.den, prompt, hint, solution, [e1, e2], [v1, v2], {
      items: [
        { fn: fn1, num: a1.num, den: a1.den },
        { fn: fn2, num: a2.num, den: a2.den }
      ]
    });
  }

  function trIdentity() {
    var bank = [
      {
        id: "tan-sum",
        promptExpr: "1+\\tan^{2}\\theta",
        answer: "\\sec^{2}\\theta",
        hint: "Divide " + tex("\\sin^{2}\\theta+\\cos^{2}\\theta=1") + " by " + tex("\\cos^{2}\\theta") + ".",
        step: tex("\\dfrac{\\sin^{2}\\theta}{\\cos^{2}\\theta}+1=\\dfrac{1}{\\cos^{2}\\theta}") + ", so " + tex("1+\\tan^{2}\\theta=\\sec^{2}\\theta") + "."
      },
      {
        id: "cot-sum",
        promptExpr: "1+\\cot^{2}\\theta",
        answer: "\\csc^{2}\\theta",
        hint: "Divide " + tex("\\sin^{2}\\theta+\\cos^{2}\\theta=1") + " by " + tex("\\sin^{2}\\theta") + ".",
        step: tex("1+\\dfrac{\\cos^{2}\\theta}{\\sin^{2}\\theta}=\\dfrac{1}{\\sin^{2}\\theta}") + ", so " + tex("1+\\cot^{2}\\theta=\\csc^{2}\\theta") + "."
      },
      {
        id: "pythagoras",
        promptExpr: "\\sin^{2}\\theta+\\cos^{2}\\theta",
        answer: "1",
        hint: "This is the identity obtained from the unit-circle equation " + tex("x^{2}+y^{2}=1") + ".",
        step: "On the unit circle, " + tex("\\cos\\theta") + " and " + tex("\\sin\\theta") + " are coordinates, so " + tex("\\sin^{2}\\theta+\\cos^{2}\\theta=1") + "."
      },
      {
        id: "sec-diff",
        promptExpr: "\\sec^{2}\\theta-\\tan^{2}\\theta",
        answer: "1",
        hint: "Rearrange " + tex("1+\\tan^{2}\\theta=\\sec^{2}\\theta") + ".",
        step: tex("\\sec^{2}\\theta-\\tan^{2}\\theta=1") + ", wherever " + tex("\\cos\\theta\\neq 0") + "."
      },
      {
        id: "csc-diff",
        promptExpr: "\\csc^{2}\\theta-\\cot^{2}\\theta",
        answer: "1",
        hint: "Rearrange " + tex("1+\\cot^{2}\\theta=\\csc^{2}\\theta") + ".",
        step: tex("\\csc^{2}\\theta-\\cot^{2}\\theta=1") + ", wherever " + tex("\\sin\\theta\\neq 0") + "."
      },
      {
        id: "cos-left",
        promptExpr: "1-\\sin^{2}\\theta",
        answer: "\\cos^{2}\\theta",
        hint: "Start from " + tex("\\sin^{2}\\theta+\\cos^{2}\\theta=1") + " and subtract " + tex("\\sin^{2}\\theta") + ".",
        step: tex("1-\\sin^{2}\\theta=\\cos^{2}\\theta") + "."
      },
      {
        id: "sin-left",
        promptExpr: "1-\\cos^{2}\\theta",
        answer: "\\sin^{2}\\theta",
        hint: "Start from " + tex("\\sin^{2}\\theta+\\cos^{2}\\theta=1") + " and subtract " + tex("\\cos^{2}\\theta") + ".",
        step: tex("1-\\cos^{2}\\theta=\\sin^{2}\\theta") + "."
      }
    ];
    var item = choice(bank);
    var prompt = "Complete the identity: " + tex(item.promptExpr + "=") + " ?";
    var hint = para(item.hint);
    var solution = para(item.step) + answerPara([item.answer]);
    return pack(item.id, prompt, hint, solution, [item.promptExpr], [item.answer], { id: item.id });
  }

  var RANGE = {
    arcsin: "\\left[-\\dfrac{\\pi}{2},\\dfrac{\\pi}{2}\\right]",
    arccos: "\\left[0,\\pi\\right]",
    arctan: "\\left(-\\dfrac{\\pi}{2},\\dfrac{\\pi}{2}\\right)"
  };

  function trRange() {
    var which = choice(["arcsin", "arccos", "arctan", "all", "negative", "open"]);
    var prompt;
    var hint;
    var solution;
    var answers;
    if (which === "arcsin") {
      prompt = "State the range of " + tex("\\arcsin") + ".";
      hint = para("Arcsine returns angles in the right half of the unit circle, including the negative angles below the " + tex("x") + "-axis. Both endpoints are attained.");
      solution = para(tex("\\arcsin x") + " takes every value from " + tex("-\\dfrac{\\pi}{2}") + " to " + tex("\\dfrac{\\pi}{2}") + ", and both endpoints occur (" + tex("\\arcsin(\\pm 1)=\\pm\\dfrac{\\pi}{2}") + ").") + answerPara([RANGE.arcsin]);
      answers = [RANGE.arcsin];
    } else if (which === "arccos") {
      prompt = "State the range of " + tex("\\arccos") + ".";
      hint = para("Arccosine lives on " + tex("[0,\\pi]") + ", so it can return a quadrant II angle and never returns a negative angle.");
      solution = para(tex("\\arccos x") + " takes every value from " + tex("0") + " to " + tex("\\pi") + ", including both endpoints.") + answerPara([RANGE.arccos]);
      answers = [RANGE.arccos];
    } else if (which === "arctan") {
      prompt = "State the range of " + tex("\\arctan") + ".";
      hint = para("Arctangent approaches " + tex("\\pm\\dfrac{\\pi}{2}") + " but never reaches those values, because tangent has vertical asymptotes there.");
      solution = para(tex("\\arctan x") + " takes every value strictly between " + tex("-\\dfrac{\\pi}{2}") + " and " + tex("\\dfrac{\\pi}{2}") + ".") + answerPara([RANGE.arctan]);
      answers = [RANGE.arctan];
    } else if (which === "all") {
      prompt = "State the range of " + tex("\\arcsin") + ", " + tex("\\arccos") + ", and " + tex("\\arctan") + ".";
      hint = para("Arcsine and arctangent live around the right half of the " + tex("y") + "-axis, including negative angles. Arccosine lives on " + tex("[0,\\pi]") + ". Arctangent’s endpoints are open.");
      solution = para(
        tex("\\arcsin x\\in" + RANGE.arcsin) + ".",
        tex("\\arccos x\\in" + RANGE.arccos) + ".",
        tex("\\arctan x\\in" + RANGE.arctan) + ". The endpoints are not included, because tangent has vertical asymptotes there."
      ) + answerPara([RANGE.arcsin, RANGE.arccos, RANGE.arctan]);
      answers = [RANGE.arcsin, RANGE.arccos, RANGE.arctan];
    } else if (which === "negative") {
      prompt = "Which of " + tex("\\arcsin") + ", " + tex("\\arccos") + ", and " + tex("\\arctan") + " can return a negative angle?";
      hint = para("A negative output is below the " + tex("x") + "-axis. Arccosine’s range is " + tex("[0,\\pi]") + ", which has no negative values.");
      solution = para(
        tex("\\arcsin") + " returns values in " + tex(RANGE.arcsin) + ", and " + tex("\\arctan") + " returns values in " + tex(RANGE.arctan) + ".",
        tex("\\arccos") + " returns values in " + tex(RANGE.arccos) + " only, so it never returns a negative angle."
      ) + answerPara(["\\arcsin", "\\arctan"]);
      answers = ["\\arcsin", "\\arctan"];
    } else {
      prompt = "Why is the range of " + tex("\\arctan") + " the open interval " + tex(RANGE.arctan) + ", rather than the closed interval?";
      hint = para("Look at the vertical asymptotes of " + tex("y=\\tan x") + ". An inverse cannot return an input where the original function is not defined.");
      solution = para(
        tex("\\tan x") + " is not defined at " + tex("\\pm\\dfrac{\\pi}{2}") + ", and the graph goes to infinity as " + tex("x") + " approaches those asymptotes.",
        "So " + tex("\\arctan x") + " gets arbitrarily close to " + tex("\\pm\\dfrac{\\pi}{2}") + " but never attains either value."
      ) + answerPara([RANGE.arctan]);
      answers = [RANGE.arctan];
    }
    return pack(which, prompt, hint, solution, [], answers, { which: which });
  }

  function tanDomain(C) {
    var first = piTimes(1, 2 * C);
    var step = C === 1 ? "k\\pi" : "\\dfrac{k\\pi}{" + C + "}";
    return first + "+" + step;
  }

  function trPeriod() {
    var wave = choice(["sin", "cos"]);
    var B = randInt(1, 6);
    var C = randInt(1, 4);
    var period = piTimes(2, B);
    var domain = tanDomain(C);
    var waveExpr = waveLatex(wave, B);
    var tanExpr = waveLatex("tan", C);
    var prompt = "What is the period of " + tex("y=" + waveExpr) + ", and what is the domain of " + tex("y=" + tanExpr) + "?";
    var hint = para(
      "The period of " + tex(waveExpr) + " is " + tex("\\dfrac{2\\pi}{" + B + "}") + ". " + tex(tanExpr) + " is not defined where its cosine is " + tex("0") + "."
    );
    var solution = para(
      "The period of " + tex("y=" + waveExpr) + " uses " + tex("B=" + B) + ", so it is " + tex(B === 1 ? period : "\\dfrac{2\\pi}{" + B + "}=" + period) + ".",
      tex("\\cos(" + (C === 1 ? "x" : C + "x") + ")=0") + " when " + tex((C === 1 ? "x" : C + "x") + "=\\dfrac{\\pi}{2}+k\\pi") + ". Solving for " + tex("x") + " removes " + tex("x=" + domain) + ", " + tex("k") + " any integer."
    ) + answerPara(["\\text{period }" + period, "x=" + domain]);
    return pack([wave, B, C].join(","), prompt, hint, solution, [waveExpr, tanExpr], ["\\text{period }" + period, "x=" + domain], {
      wave: wave, B: B, C: C
    });
  }

  function pointSlopeLatex(x1, y1, m) {
    var left = y1 > 0 ? "y-" + y1 : y1 < 0 ? "y+" + (-y1) : "y";
    var inner = x1 > 0 ? "x-" + x1 : x1 < 0 ? "x+" + (-x1) : "x";
    var right;
    if (x1 === 0) {
      if (m === 1) {
        right = "x";
      } else if (m === -1) {
        right = "-x";
      } else {
        right = m + "x";
      }
    } else if (m === 1) {
      right = "(" + inner + ")";
    } else if (m === -1) {
      right = "-(" + inner + ")";
    } else {
      right = m + "(" + inner + ")";
    }
    return left + "=" + right;
  }

  function lnPoint() {
    var x1 = randInt(-5, 5);
    var y1 = nonzero(-5, 5);
    var m = nonzero(-5, 5);
    var expr = pointSlopeLatex(x1, y1, m);
    var intercept = y1 - m * x1;
    var slopeForm = "y=" + poly([m, intercept], "x");
    var prompt = "Write the line through " + tex("(" + x1 + "," + y1 + ")") + " with slope " + tex(String(m)) + ", in point-slope form.";
    var hint = para("The line uses the point " + tex("(" + x1 + "," + y1 + ")") + " and slope " + tex(String(m)) + ". Subtract the " + tex("y") + "-coordinate, including its sign: " + tex("y-(" + y1 + ")") + ".");
    var solution = para(
      tex("y-(" + y1 + ")=" + m + "(x-(" + x1 + "))") + ", which is " + tex(expr) + ".",
      "As a check, slope-intercept form is " + tex(slopeForm) + "."
    ) + answerPara([expr]);
    return pack([x1, y1, m].join(","), prompt, hint, solution, ["(" + x1 + "," + y1 + ")"], [expr], {
      x1: x1, y1: y1, m: m, intercept: intercept
    });
  }

  function lnRate() {
    var kind = choice(["linear", "quad"]);
    var r = randInt(-4, 4);
    var s = randInt(r + 1, 6);
    if (kind === "linear") {
      var m = nonzero(-5, 5);
      var b = randInt(-5, 5);
      var fx = poly([m, b], "x");
      var fr = m * r + b;
      var fs = m * s + b;
      var prompt = "Find the average rate of change of " + tex("f(x)=" + fx) + " from " + tex("x=" + r) + " to " + tex("x=" + s) + ".";
      var hint = para("For " + tex("f(x)=" + fx) + ", evaluate " + tex("f(" + s + ")") + " and " + tex("f(" + r + ")") + ", then divide the change in output by " + tex(String(s - r)) + ". On a line, the average rate of change is the slope on every interval.");
      var solution = para(
        tex("f(" + s + ")=" + fs) + " and " + tex("f(" + r + ")=" + fr) + ", so " + tex(shownChange(fs, fr, s - r, m)) + ".",
        "The function is already a line of slope " + tex(String(m)) + ", so every average rate of change equals that slope."
      ) + answerPara([String(m)]);
      return pack(["linear", m, b, r, s].join(","), prompt, hint, solution, [fx], [String(m)], {
        kind: kind, m: m, b: b, r: r, s: s
      });
    }
    var a = choice([-3, -2, -1, 1, 2, 3]);
    var quad = a === 1 ? "x^{2}" : a === -1 ? "-x^{2}" : a + "x^{2}";
    var rate = a * (r + s);
    var promptQ = "Find the average rate of change of " + tex("f(x)=" + quad) + " from " + tex("x=" + r) + " to " + tex("x=" + s) + ".";
    var hintQ = para("For " + tex("f(x)=" + quad) + ", evaluate " + tex("f(" + s + ")") + " and " + tex("f(" + r + ")") + ", then divide by " + tex(String(s - r)) + ". The numerator is a difference of squares, so a factor cancels and the rate is an integer.");
    var solutionQ = para(
      tex("f(" + s + ")=" + (a * s * s)) + " and " + tex("f(" + r + ")=" + (a * r * r)) + ".",
      tex(shownChange(a * s * s, a * r * r, s - r, rate)) + "."
    ) + answerPara([String(rate)]);
    return pack(["quad", a, r, s].join(","), promptQ, hintQ, solutionQ, [quad], [String(rate)], {
      kind: kind, a: a, r: r, s: s, rate: rate
    });
  }

  function polyShift(lead, degree, constant) {
    if (degree === 0) {
      return String(constant);
    }
    var coeffs = [lead];
    var i;
    for (i = 0; i < degree - 1; i++) {
      coeffs.push(0);
    }
    coeffs.push(constant);
    return poly(coeffs, "x");
  }

  function rationalFacts() {
    var guard;
    for (guard = 0; guard < 40; guard++) {
      var denDeg = randInt(1, 3);
      var gap = choice([-1, 0, 1]);
      var numDeg = denDeg + gap;
      if (numDeg < 0) {
        continue;
      }
      var denLead = nonzero(-5, 5);
      var denConst = nonzero(-5, 5);
      var numConst = nonzero(-5, 5);
      var numLead = numDeg === 0 ? numConst : nonzero(-5, 5);
      if (numDeg === denDeg && numLead * denConst === denLead * numConst) {
        continue;
      }
      return {
        numLead: numLead,
        numDeg: numDeg,
        numConst: numConst,
        denLead: denLead,
        denDeg: denDeg,
        denConst: denConst
      };
    }
    throw new Error("Could not build a rational function");
  }

  function rationalExpr(facts) {
    var num = polyShift(facts.numLead, facts.numDeg, facts.numConst);
    var den = polyShift(facts.denLead, facts.denDeg, facts.denConst);
    return "\\dfrac{" + num + "}{" + den + "}";
  }

  function limitValue(facts) {
    if (facts.numDeg < facts.denDeg) {
      return { kind: "finite", latex: "0", value: 0 };
    }
    if (facts.numDeg === facts.denDeg) {
      return { kind: "finite", latex: fracLatex(facts.numLead, facts.denLead), value: facts.numLead / facts.denLead };
    }
    var positive = (facts.numLead > 0 && facts.denLead > 0) || (facts.numLead < 0 && facts.denLead < 0);
    return { kind: "infinite", latex: positive ? "+\\infty" : "-\\infty", value: positive ? 1 : -1 };
  }

  function lnHorizontal() {
    var facts = rationalFacts();
    var expr = rationalExpr(facts);
    var limit = limitValue(facts);
    var prompt = "Find the horizontal asymptote of " + tex("y=" + expr) + ".";
    var hint;
    var solution;
    var answers;
    var named = tex("y=" + expr);
    if (facts.numDeg < facts.denDeg) {
      hint = para("In " + named + ", the denominator has higher degree. The fraction is pulled toward the " + tex("x") + "-axis as " + tex("|x|") + " grows.");
      solution = para(
        "For " + named + ", the numerator has degree " + tex(String(facts.numDeg)) + " and the denominator has degree " + tex(String(facts.denDeg)) + ".",
        "A lower-degree numerator forces the end behavior " + tex("y=0") + "."
      );
      answers = ["y=0"];
    } else if (facts.numDeg === facts.denDeg) {
      hint = para("In " + named + " the degrees match. Use the leading coefficients, and ignore the lower-degree terms when you are only describing the ends.");
      solution = para(
        "For " + named + ", both degrees are " + tex(String(facts.numDeg)) + ". The ratio of leading coefficients is " + tex(fracLatex(facts.numLead, facts.denLead)) + "."
      );
      answers = ["y=" + limit.latex];
    } else {
      hint = para("Compare the degrees in " + named + " before you look for a horizontal line. If the numerator’s degree is exactly one more, the ends follow a slant line instead.");
      solution = para(
        "For " + named + ", the numerator has degree " + tex(String(facts.numDeg)) + " and the denominator has degree " + tex(String(facts.denDeg)) + ".",
        "The numerator degree is higher, so there is no horizontal asymptote. It is higher by exactly 1, so there is a slant asymptote."
      );
      answers = ["\\text{no horizontal asymptote}"];
    }
    solution += answerPara(answers);
    return pack([facts.numLead, facts.numDeg, facts.numConst, facts.denLead, facts.denDeg, facts.denConst].join(","), prompt, hint, solution, [expr], answers, facts);
  }

  function lnVertical() {
    var m = randInt(-6, 6);
    var n = randInt(-6, 6);
    while (n === m) {
      n = randInt(-6, 6);
    }
    var hole = choice([false, true]);
    var other = randInt(-6, 6);
    if (hole) {
      while (other === n || other === m) {
        other = randInt(-6, 6);
      }
    } else {
      while (other === m || other === n) {
        other = randInt(-6, 6);
      }
    }
    var den = poly([1, -(m + n), m * n], "x");
    var num = hole ? poly([1, -(m + other), m * other], "x") : poly([1, -other], "x");
    var expr = "\\dfrac{" + num + "}{" + den + "}";
    var vas = hole ? [n] : [m, n].sort(function (a, b) { return a - b; });
    var answers = vas.map(function (v) { return "x=" + v; });
    var prompt = "Find the vertical asymptotes of " + tex("y=" + expr) + ".";
    var hint = para(
      hole
        ? "In " + tex("y=" + expr) + ", factor both parts. A canceled factor is a hole. A factor that remains in the denominator, with a nonzero numerator, is a vertical asymptote."
        : "Factor " + tex(den) + " in " + tex("y=" + expr) + ". A vertical asymptote happens where the denominator is " + tex("0") + " and the numerator is not."
    );
    var solution;
    if (hole) {
      solution = para(
        tex(expr + "=\\dfrac{(" + xMinus(m) + ")(" + xMinus(other) + ")}{(" + xMinus(m) + ")(" + xMinus(n) + ")}") + ".",
        "Cancel " + tex(xMinus(m)) + " for " + tex("x\\neq " + m) + ". That canceled factor is a hole, not an asymptote. The denominator is still " + tex("0") + " at " + tex("x=" + n) + ", where the simplified numerator " + tex(xMinus(other)) + " is not " + tex("0") + "."
      );
    } else {
      solution = para(
        tex(den + "=(" + xMinus(m) + ")(" + xMinus(n) + ")") + ". The numerator is " + tex("0") + " at " + tex("x=" + other) + ", which is not a denominator zero, so nothing cancels.",
        "The denominator is " + tex("0") + " at " + answers.map(function (v) { return tex(v); }).join(" and ") + "."
      );
    }
    solution += answerPara(answers);
    var roots = [m, n].slice().sort(function (a, b) { return a - b; });
    return pack((hole ? "hole" : "nohole") + ":" + roots.join(",") + ":" + other, prompt, hint, solution, [expr], answers, {
      m: m, n: n, other: other, hole: hole, vas: vas
    });
  }

  function lnEnd() {
    var facts = rationalFacts();
    var expr = rationalExpr(facts);
    var limit = limitValue(facts);
    var prompt = "What happens to " + tex(expr) + " as " + tex("x\\to\\infty") + "?";
    var hint;
    var solution;
    var answers;
    var named = tex(expr);
    if (limit.kind === "finite" && facts.numDeg === facts.denDeg) {
      hint = para("In " + named + " the degrees are equal. Lower-degree terms cannot compete with the leading terms when " + tex("x") + " is huge.");
      solution = para(
        "For " + named + ", the leading terms are " + tex("\\dfrac{" + polyShift(facts.numLead, facts.numDeg, 0) + "}{" + polyShift(facts.denLead, facts.denDeg, 0) + "}=" + limit.latex) + ".",
        "So the expression approaches " + tex(limit.latex) + ". That is also the horizontal asymptote."
      );
      answers = [limit.latex];
    } else if (limit.kind === "finite") {
      hint = para("In " + named + " the denominator has higher degree, so the fraction is squeezed toward " + tex("0") + ".");
      solution = para(
        "For " + named + ", divide the mental picture by the highest power in the denominator. Every surviving term then has a positive power of " + tex("x") + " in a denominator.",
        "The expression approaches " + tex("0") + "."
      );
      answers = ["0"];
    } else {
      hint = para("In " + named + " the numerator has higher degree, so the quotient is not heading toward a finite height.");
      solution = para(
        "For " + named + ", the numerator degree is one more than the denominator degree, and the leading-coefficient ratio is " +
          tex(fracLatex(facts.numLead, facts.denLead)) + ".",
        "As " + tex("x\\to\\infty") + ", the expression " + (limit.latex.charAt(0) === "+" ? "grows without bound" : "falls without bound") + ". It does not approach a finite number."
      );
      answers = [limit.latex];
    }
    solution += answerPara(answers);
    return pack("end," + [facts.numLead, facts.numDeg, facts.numConst, facts.denLead, facts.denDeg, facts.denConst].join(","), prompt, hint, solution, [expr], answers, facts);
  }

  function signedProduct(coef, inside, first) {
    var mag = Math.abs(coef);
    var body = (mag === 1 ? "" : String(mag)) + "(" + inside + ")";
    if (first) {
      return (coef < 0 ? "-" : "") + body;
    }
    return (coef < 0 ? "-" : "+") + body;
  }

  function joinSigned(terms) {
    var out = "";
    var started = false;
    var i, coef, body, mag, core;
    for (i = 0; i < terms.length; i++) {
      coef = terms[i].coef;
      body = terms[i].body;
      if (coef === 0) {
        continue;
      }
      mag = Math.abs(coef);
      if (body === "") {
        core = String(mag);
      } else if (mag === 1) {
        core = body;
      } else {
        core = String(mag) + body;
      }
      if (!started) {
        out += (coef < 0 ? "-" : "") + core;
        started = true;
      } else {
        out += (coef < 0 ? "-" : "+") + core;
      }
    }
    return out || "0";
  }

  function axPlus(a, b) {
    var core;
    if (a === 1) {
      core = "x";
    } else if (a === -1) {
      core = "-x";
    } else {
      core = String(a) + "x";
    }
    if (b > 0) {
      return core + "+" + b;
    }
    if (b < 0) {
      return core + "-" + (-b);
    }
    return core;
  }

  function parenAx(a, b) {
    return "(" + axPlus(a, b) + ")";
  }

  function gcdList(nums) {
    var g = 0;
    var i;
    for (i = 0; i < nums.length; i++) {
      g = gcd(g, nums[i]);
    }
    return g || 1;
  }

  function irreducibleQuad() {
    var guard, a, b, c;
    for (guard = 0; guard < 80; guard++) {
      a = randInt(1, 5);
      b = randInt(-6, 6);
      c = nonzero(-6, 6);
      if (gcdList([a, b, c]) !== 1) {
        continue;
      }
      if (b * b - 4 * a * c >= 0) {
        continue;
      }
      return { a: a, b: b, c: c };
    }
    return { a: 2, b: -3, c: 4 };
  }

  function scaleShiftCoeffs(sign, g, k, inside) {
    var coeffs = [];
    var i;
    coeffs.push(sign * g * inside.a);
    coeffs.push(sign * g * inside.b);
    coeffs.push(sign * g * inside.c);
    for (i = 0; i < k; i++) {
      coeffs.push(0);
    }
    return coeffs;
  }

  function algGcfFrom(spec) {
    var mode = spec ? spec.mode : choice(["poly", "neg", "binomial"]);
    if (mode === "binomial") {
      var r = spec ? spec.r : randInt(1, 6);
      var p = spec ? spec.p : nonzero(-6, 6);
      var t = spec ? spec.t : nonzero(-6, 6);
      if (!spec) {
        var guard = 0;
        while ((gcd(r, Math.abs(t)) !== 1 || t === 0) && guard < 40) {
          r = randInt(1, 6);
          t = nonzero(-6, 6);
          guard += 1;
        }
      }
      var bin = xPlus(p);
      var head = (r === 1 ? "x" : r + "x") + "(" + bin + ")";
      var tail = t === 1 ? "+(" + bin + ")" : t === -1 ? "-(" + bin + ")" : (t > 0 ? "+" + t : "-" + (-t)) + "(" + bin + ")";
      var shown = head + tail;
      var rest = parenAx(r, t);
      var answer = "(" + bin + ")" + rest;
      var prompt = "Factor out the greatest common factor of " + tex(shown) + ".";
      var hint = para("Every term contains the binomial " + tex("(" + bin + ")") + ". Factor that binomial out, and keep the sign of the second coefficient.");
      var solution = para(
        tex(shown + "=(" + bin + ")" + rest) + ".",
        "Check by distributing: the first product returns " + tex((r === 1 ? "x" : r + "x") + "(" + bin + ")") + " and the second returns " + tex(signedProduct(t, bin, true)) + "."
      ) + answerPara([answer]);
      return pack("bin," + r + "," + p + "," + t, prompt, hint, solution, [shown], [answer], {
        mode: "binomial", r: r, p: p, t: t, answer: answer
      });
    }
    var inside = spec ? { a: spec.a, b: spec.b, c: spec.c } : irreducibleQuad();
    var g = spec ? spec.g : randInt(2, 6);
    var k = spec ? spec.k : choice([0, 1]);
    var sign = mode === "neg" ? -1 : 1;
    if (!spec && mode === "poly") {
      sign = 1;
    }
    var coeffs = scaleShiftCoeffs(sign, g, k, inside);
    var expr = poly(coeffs, "x");
    var gcfBody = (k === 0 ? "" : k === 1 ? "x" : "x^{" + k + "}");
    var gcfCoef = sign * g;
    var gcf = gcfCoef === -1 ? "-" + (gcfBody || "1") : gcfCoef === 1 ? gcfBody : (gcfCoef + gcfBody);
    if (gcfCoef === -1 && !gcfBody) {
      gcf = "-1";
    }
    var inner = poly([inside.a, inside.b, inside.c], "x");
    var answer = gcf + "(" + inner + ")";
    if (gcf === "1") {
      answer = inner;
    }
    var prompt = "Factor out the greatest common factor of " + tex(expr) + ".";
    var hint = para(
      "The coefficients share a factor of " + tex(String(Math.abs(g))) + (k > 0 ? ", and every term has at least " + tex(k === 1 ? "x" : "x^{" + k + "}") + "." : "."),
      sign < 0 ? "The leading coefficient is negative, so factor out a negative greatest common factor and leave a positive leading coefficient inside." : "Leave a positive leading coefficient inside the parentheses."
    );
    var solution = para(
      tex(expr + "=" + answer) + ".",
      "The quadratic " + tex(inner) + " has discriminant " + tex(String(inside.b * inside.b - 4 * inside.a * inside.c) + "&lt;0") + ", so it does not factor further over the reals."
    ) + answerPara([answer]);
    return pack([mode, sign, g, k, inside.a, inside.b, inside.c].join(","), prompt, hint, solution, [expr], [answer], {
      mode: mode, sign: sign, g: g, k: k, a: inside.a, b: inside.b, c: inside.c, answer: answer
    });
  }

  function algGcf() {
    return algGcfFrom(null);
  }

  function algDiffSqFrom(spec) {
    var a = spec ? spec.a : randInt(1, 6);
    var b = spec ? spec.b : randInt(1, 8);
    var g = spec ? spec.g : choice([1, 1, 2, 3, 4, 5, 6]);
    if (!spec) {
      var guard = 0;
      while (gcd(a, b) !== 1 && guard < 20) {
        a = randInt(1, 6);
        b = randInt(1, 8);
        guard += 1;
      }
    }
    var expr = poly([g * a * a, 0, -g * b * b], "x");
    var left = (a === 1 ? "x" : a + "x") + "-" + b;
    var right = (a === 1 ? "x" : a + "x") + "+" + b;
    var pair = "(" + left + ")(" + right + ")";
    var answer = g === 1 ? pair : g + pair;
    var prompt = "Factor " + tex(expr) + " completely.";
    var hint = para(
      g === 1
        ? "This is a difference of squares, " + tex((a === 1 ? "x" : a + "x") + "^{2}-" + b + "^{2}") + ". It factors as " + tex("(" + left + ")(" + right + ")") + "."
        : "First factor out the greatest common factor " + tex(String(g)) + ". The binomial that remains is a difference of squares."
    );
    var solution;
    if (g === 1) {
      solution = para(tex(expr + "=" + answer) + ".") + answerPara([answer]);
    } else {
      var inner = poly([a * a, 0, -b * b], "x");
      solution = para(
        tex(expr + "=" + g + "(" + inner + ")") + ".",
        tex(inner + "=" + pair) + ", so the complete factorization is " + tex(answer) + "."
      ) + answerPara([answer]);
    }
    return pack([g, a, b].join(","), prompt, hint, solution, [expr], [answer], {
      g: g, a: a, b: b, answer: answer
    });
  }

  function algDiffSq() {
    return algDiffSqFrom(null);
  }

  function algAcFrom(spec) {
    var m, p, n, q, guard;
    if (spec) {
      m = spec.m;
      p = spec.p;
      n = spec.n;
      q = spec.q;
    } else {
      for (guard = 0; guard < 80; guard++) {
        m = randInt(1, 5);
        n = randInt(1, 5);
        p = nonzero(-6, 6);
        q = nonzero(-6, 6);
        if (m * n === 1) {
          continue;
        }
        if (gcd(m, Math.abs(p)) !== 1 || gcd(n, Math.abs(q)) !== 1) {
          continue;
        }
        var aa = m * n;
        var bb = m * q + n * p;
        var cc = p * q;
        if (bb === 0 || gcdList([aa, bb, cc]) !== 1) {
          continue;
        }
        break;
      }
    }
    if (m < n || (m === n && p > q)) {
      var swapM = m;
      var swapP = p;
      m = n;
      p = q;
      n = swapM;
      q = swapP;
    }
    var a = m * n;
    var b = m * q + n * p;
    var c = p * q;
    var expr = poly([a, b, c], "x");
    var answer = parenAx(m, p) + parenAx(n, q);
    var ac = a * c;
    var prompt = "Factor " + tex(expr) + ".";
    var hint = para(
      "The leading coefficient is " + tex(String(a)) + ", not " + tex("1") + ". Use the AC method: find two integers that multiply to " + tex(String(ac)) + " and add to " + tex(String(b)) + ", then split the middle term and factor by grouping."
    );
    var split1 = m * q;
    var split2 = n * p;
    var solution = para(
      "Two integers that multiply to " + tex(String(ac)) + " and add to " + tex(String(b)) + " are " + tex(String(split1)) + " and " + tex(String(split2)) + ".",
      "Split the middle term and group: " + tex(expr + "=" + parenAx(m, p) + parenAx(n, q)) + ".",
      "Check the leading coefficient " + tex(String(m) + "\\cdot " + n + "=" + a) + " and the constant " + tex(String(p) + "\\cdot " + parenNum(q) + "=" + c) + "."
    ) + answerPara([answer]);
    return pack([m, p, n, q].join(","), prompt, hint, solution, [expr], [answer], {
      m: m, p: p, n: n, q: q, answer: answer
    });
  }

  function algAc() {
    return algAcFrom(null);
  }

  function algGroupFrom(spec) {
    var m = spec ? spec.m : randInt(1, 5);
    var q = spec ? spec.q : randInt(1, 8);
    var p = spec ? spec.p : nonzero(-6, 6);
    if (!spec) {
      var guard = 0;
      while (gcd(m, q) !== 1 && guard < 20) {
        m = randInt(1, 5);
        q = randInt(1, 8);
        guard += 1;
      }
    }
    var expr = poly([m, m * p, q, q * p], "x");
    var quad = (m === 1 ? "x^{2}" : m + "x^{2}") + "+" + q;
    var bin = axPlus(1, p);
    var answer = "(" + quad + ")(" + bin + ")";
    var prompt = "Factor " + tex(expr) + " by grouping.";
    var hint = para("Group the first two terms and the last two terms. Each pair should produce the common binomial " + tex("(" + bin + ")") + ".");
    var first = (m === 1 ? "x^{2}" : m + "x^{2}") + "(" + bin + ")";
    var second = q + "(" + bin + ")";
    var solution = para(
      tex(expr + "=" + first + "+" + second) + ".",
      "Factor out " + tex("(" + bin + ")") + ": " + tex(answer) + ".",
      tex(quad) + " has no real linear factors, because " + tex(q + "&gt;0") + "."
    ) + answerPara([answer]);
    return pack([m, p, q].join(","), prompt, hint, solution, [expr], [answer], {
      m: m, p: p, q: q, answer: answer
    });
  }

  function algGroup() {
    return algGroupFrom(null);
  }

  function algUsubFrom(spec) {
    var mode = spec ? spec.mode : choice(["pos", "squares", "mixed"]);
    var p, q, answer, detail;
    if (mode === "pos") {
      p = spec ? spec.p : randInt(1, 6);
      q = spec ? spec.q : randInt(p, 8);
      if (!spec && q === p) {
        q = p + randInt(1, 4);
      }
      if (p > q) {
        var swap = p;
        p = q;
        q = swap;
      }
      answer = "(x^{2}+" + p + ")(x^{2}+" + q + ")";
      detail = "Both constants are positive, so neither quadratic factors further over the reals.";
    } else if (mode === "squares") {
      var m1 = spec ? spec.m1 : randInt(1, 5);
      var m2 = spec ? spec.m2 : randInt(m1 + 1, m1 + 4);
      if (m1 > m2) {
        var sw = m1;
        m1 = m2;
        m2 = sw;
      }
      p = -(m2 * m2);
      q = -(m1 * m1);
      answer = "(x-" + m2 + ")(x+" + m2 + ")(x-" + m1 + ")(x+" + m1 + ")";
      detail = "Each factor " + tex("x^{2}-" + (m2 * m2)) + " and " + tex("x^{2}-" + (m1 * m1)) + " is itself a difference of squares.";
    } else {
      var root = spec ? spec.root : randInt(1, 5);
      var pos = spec ? spec.pos : randInt(1, 6);
      p = -(root * root);
      q = pos;
      answer = "(x-" + root + ")(x+" + root + ")(x^{2}+" + pos + ")";
      detail = tex("x^{2}-" + (root * root)) + " factors further, and " + tex("x^{2}+" + pos) + " does not.";
    }
    var expr = poly([1, 0, p + q, 0, p * q], "x");
    var prompt = "Factor " + tex(expr) + " by substituting " + tex("u=x^{2}") + ".";
    var hint = para(
      "The polynomial is quadratic in " + tex("x^{2}") + ". Set " + tex("u=x^{2}") + " and factor " + tex(poly([1, p + q, p * q], "u")) + ", then return to " + tex("x") + "."
    );
    var solution = para(
      "With " + tex("u=x^{2}") + ", " + tex("(u" + (p >= 0 ? "+" + p : "-" + (-p)) + ")(u" + (q >= 0 ? "+" + q : "-" + (-q)) + ")") + " gives " + tex("(x^{2}" + (p >= 0 ? "+" + p : "-" + (-p)) + ")(x^{2}" + (q >= 0 ? "+" + q : "-" + (-q)) + ")") + ".",
      detail,
      "The complete factorization is " + tex(answer) + "."
    ) + answerPara([answer]);
    return pack(mode + "," + p + "," + q, prompt, hint, solution, [expr], [answer], {
      mode: mode, p: p, q: q, answer: answer
    });
  }

  function algUsub() {
    return algUsubFrom(null);
  }

  function algRatAddFrom(spec) {
    var A = spec ? spec.A : nonzero(-5, 5);
    var B = spec ? spec.B : nonzero(-5, 5);
    var p = spec ? spec.p : randInt(-6, 6);
    var q = spec ? spec.q : randInt(-6, 6);
    var op = spec ? spec.op : choice(["add", "sub"]);
    if (!spec) {
      var guard = 0;
      while (q === p && guard < 20) {
        q = randInt(-6, 6);
        guard += 1;
      }
    }
    var left = "\\dfrac{" + A + "}{" + xPlus(p) + "}";
    var right = "\\dfrac{" + B + "}{" + xPlus(q) + "}";
    var expr = left + (op === "add" ? "+" : "-") + right;
    var lead = op === "add" ? A + B : A - B;
    var constant = op === "add" ? A * q + B * p : A * q - B * p;
    var numerator = poly([lead, constant], "x");
    var denominator = "(" + xPlus(p) + ")(" + xPlus(q) + ")";
    var answer = "\\dfrac{" + numerator + "}{" + denominator + "}";
    var prompt = "Simplify " + tex(expr) + ".";
    var hint = para("The denominators " + tex(xPlus(p)) + " and " + tex(xPlus(q)) + " are different linear factors. The LCD is their product. Multiply each numerator by the factor it is missing.");
    var missingLeft = xPlus(q);
    var missingRight = xPlus(p);
    var effective = op === "add" ? B : -B;
    var combined = signedProduct(A, missingLeft, true) + signedProduct(effective, missingRight, false);
    var solution = para(
      "LCD: " + tex(denominator) + ".",
      tex("\\dfrac{" + combined + "}{" + denominator + "}=\\dfrac{" + numerator + "}{" + denominator + "}") + ".",
      "Nothing cancels. Exclude " + tex("x=" + (-p)) + " and " + tex("x=" + (-q)) + "."
    ) + answerPara([answer]);
    return pack([op, A, B, p, q].join(","), prompt, hint, solution, [expr], [answer], {
      op: op, A: A, B: B, p: p, q: q, lead: lead, constant: constant, answer: answer
    });
  }

  function algRatAdd() {
    return algRatAddFrom(null);
  }

  function distinctInts(count, lo, hi) {
    var values = [];
    var guard = 0;
    while (values.length < count && guard < 80) {
      var n = randInt(lo, hi);
      if (values.indexOf(n) === -1) {
        values.push(n);
      }
      guard += 1;
    }
    return values;
  }

  function excludeTex(values) {
    var sorted = values.slice().sort(function (a, b) { return a - b; });
    var parts = [];
    var i;
    for (i = 0; i < sorted.length; i++) {
      parts.push("x\\neq " + sorted[i]);
    }
    return parts.join(",\\ ");
  }

  function algRatMulFrom(spec) {
    var op = spec ? spec.op : choice(["mul", "div"]);
    var roots = spec ? spec.roots.slice() : distinctInts(4, -5, 6);
    var a = roots[0];
    var b = roots[1];
    var c = roots[2];
    var d = roots[3];
    var num1 = poly([1, -(a + b), a * b], "x");
    var den1, num2, den2, answer, cancelNote;
    if (op === "mul") {
      den1 = poly([1, -(a + c), a * c], "x");
      num2 = axPlus(1, -c);
      den2 = axPlus(1, -d);
      answer = b === d ? "1" : "\\dfrac{" + xPlus(-b) + "}{" + xPlus(-d) + "}";
      cancelNote = "Cancel the common factors " + tex(xPlus(-a)) + " and " + tex(xPlus(-c)) + ".";
    } else {
      den1 = axPlus(1, -c);
      num2 = axPlus(1, -a);
      den2 = axPlus(1, -d);
      answer = "\\dfrac{(" + xPlus(-b) + ")(" + xPlus(-d) + ")}{" + xPlus(-c) + "}";
      cancelNote = "After flipping the second fraction, cancel the common factor " + tex(xPlus(-a)) + ".";
    }
    var expr = "\\dfrac{" + num1 + "}{" + den1 + "}" + (op === "mul" ? "\\cdot" : "\\div") + "\\dfrac{" + num2 + "}{" + den2 + "}";
    var domain = excludeTex(op === "mul" ? [a, c, d] : [a, c, d]);
    var prompt = "Simplify " + tex(expr) + ".";
    var hint = para(
      op === "mul"
        ? "Factor every quadratic, then cancel factors common to a numerator and a denominator. Remember the values excluded by the original denominators."
        : "Dividing by a fraction is multiplying by its reciprocal. Factor first, cancel, and reject any value that makes an original denominator zero or makes the divisor zero."
    );
    var solution = para(
      op === "mul"
        ? tex("\\dfrac{(" + xPlus(-a) + ")(" + xPlus(-b) + ")}{(" + xPlus(-a) + ")(" + xPlus(-c) + ")}\\cdot\\dfrac{" + xPlus(-c) + "}{" + xPlus(-d) + "}=" + answer) + "."
        : tex("\\dfrac{(" + xPlus(-a) + ")(" + xPlus(-b) + ")}{" + xPlus(-c) + "}\\cdot\\dfrac{" + xPlus(-d) + "}{" + xPlus(-a) + "}=" + answer) + ".",
      cancelNote,
      "The simplified expression requires " + tex(domain) + "."
    ) + answerPara([answer]);
    return pack([op, a, b, c, d].join(","), prompt, hint, solution, [expr], [answer], {
      op: op, a: a, b: b, c: c, d: d, answer: answer
    });
  }

  function algRatMul() {
    return algRatMulFrom(null);
  }

  function reducedDenom(coef, p, shifted) {
    if (coef === 1 && p === 0) {
      return "x";
    }
    if (coef === 1) {
      return shifted;
    }
    if (p === 0) {
      return coef + "x";
    }
    return coef + "(" + shifted + ")";
  }

  function algCfracSingleFrom(spec) {
    var k = spec ? spec.k : randInt(1, 6);
    var a = spec ? spec.a : randInt(1, 8);
    var p = spec ? spec.p : randInt(-4, 4);
    if (!spec) {
      var guard = 0;
      while (a === p && guard < 20) {
        a = nonzero(-6, 6);
        guard += 1;
      }
    }
    var shifted = xPlus(p);
    var outer = xPlus(p - a);
    var expr = "\\dfrac{\\dfrac{" + k + "}{" + shifted + "}-\\dfrac{" + k + "}{" + a + "}}{" + outer + "}";
    var g = gcd(k, Math.abs(a));
    var num = k / g;
    var denC = Math.abs(a) / g;
    var answerNum = num === 1 ? "1" : String(num);
    var mag = reducedDenom(denC, p, shifted);
    var answer = (a > 0 ? "-" : "") + "\\dfrac{" + answerNum + "}{" + mag + "}";
    var prompt = "Simplify " + tex(expr) + ".";
    var hint = para(
      "Combine the small fractions in the numerator over " + tex(reducedDenom(Math.abs(a), p, shifted)) + ".",
      "The numerator difference " + tex(String(a) + "-(" + shifted + ")") + " is " + tex("-(" + outer + ")") + ". Cancel " + tex(outer) + "."
    );
    var solution = para(
      tex("\\dfrac{" + k + "}{" + shifted + "}-\\dfrac{" + k + "}{" + a + "}=\\dfrac{" + (k === 1 ? "" : String(k)) + "\\left(" + a + "-(" + shifted + ")\\right)}{" + (a < 0 ? "(" + a + ")" : String(a)) + "(" + shifted + ")}") + ".",
      tex(a + "-(" + shifted + ")=-(" + outer + ")") + ", so the numerator of the big fraction is " + tex("\\dfrac{" + (k === 1 ? "-" : "-" + k) + "(" + outer + ")}{" + (a < 0 ? "(" + a + ")" : String(a)) + "(" + shifted + ")}") + ".",
      "Divide by " + tex(outer) + " and cancel: " + tex("\\dfrac{" + (k === 1 ? "-" : "-" + k) + "(" + outer + ")}{" + (a < 0 ? "(" + a + ")" : String(a)) + "(" + shifted + ")}=" + answer) + ".",
      "Exclude " + tex("x=" + (-p)) + " and " + tex("x=" + (a - p)) + "."
    ) + answerPara([answer]);
    return pack([k, a, p].join(","), prompt, hint, solution, [expr], [answer], {
      k: k, a: a, p: p, answer: answer
    });
  }

  function algCfracSingle() {
    return algCfracSingleFrom(null);
  }

  function linTex(lead, con) {
    if (lead === 0) {
      return String(con);
    }
    if (lead < 0 && con > 0) {
      var mag = -lead;
      return con + "-" + (mag === 1 ? "x" : mag + "x");
    }
    return poly([lead, con], "x");
  }

  function fracOf(numTex, denTex) {
    if (numTex.charAt(0) === "-" && numTex.indexOf("x") === -1) {
      return "-\\dfrac{" + numTex.slice(1) + "}{" + denTex + "}";
    }
    return "\\dfrac{" + numTex + "}{" + denTex + "}";
  }

  function plusConst(base, c) {
    if (c > 0) {
      return base + "+" + c;
    }
    if (c < 0) {
      return base + "-" + (-c);
    }
    return base;
  }

  function algCfracBinFrom(spec) {
    var mode = spec ? spec.mode : choice(["dq", "stack"]);
    if (mode === "dq") {
      var k = spec ? spec.k : randInt(1, 5);
      var p = spec ? spec.p : randInt(-4, 4);
      var left = xPlus(p);
      var right = p === 0 ? "x+h" : (p > 0 ? "x+h+" + p : "x+h-" + (-p));
      var expr = "\\dfrac{\\dfrac{" + k + "}{" + right + "}-\\dfrac{" + k + "}{" + left + "}}{h}";
      var denom = groupFactor(left) + groupFactor(right);
      var answer = "-\\dfrac{" + (k === 1 ? "1" : String(k)) + "}{" + denom + "}";
      var prompt = "Simplify " + tex(expr) + ".";
      var hint = para("The small denominators are binomials in " + tex("x") + " and " + tex("h") + ". Combine them, then cancel " + tex("h") + ". This is the difference quotient of " + tex("\\dfrac{" + k + "}{" + left + "}") + ".");
      var solution = para(
        tex("\\dfrac{" + k + "}{" + right + "}-\\dfrac{" + k + "}{" + left + "}=\\dfrac{" + (k === 1 ? "" : String(k)) + "(" + left + "-(" + right + "))}{" + denom + "}=\\dfrac{" + (k === 1 ? "-" : "-" + k) + "h}{" + denom + "}") + ".",
        "Divide by " + tex("h") + " to get " + tex(answer) + ", for " + tex("h\\neq 0") + "."
      ) + answerPara([answer]);
      return pack("dq," + k + "," + p, prompt, hint, solution, [expr], [answer], {
        mode: "dq", k: k, p: p, answer: answer
      });
    }
    var a = spec ? spec.a : randInt(1, 5);
    var b = spec ? spec.b : randInt(-3, 3);
    var c = spec ? spec.c : nonzero(-3, 3);
    var d = spec ? spec.d : nonzero(-4, 5);
    var e = spec ? spec.e : nonzero(-3, 3);
    var n1 = c;
    var n0 = a + c * b;
    var d1 = -e;
    var d0 = d - e * b;
    var g = gcdList([n1, n0, d1, d0]);
    n1 /= g;
    n0 /= g;
    d1 /= g;
    d0 /= g;
    if (n1 < 0 || (n1 === 0 && n0 < 0)) {
      n1 = -n1;
      n0 = -n0;
      d1 = -d1;
      d0 = -d0;
    }
    var numTex = linTex(n1, n0);
    var denTex = linTex(d1, d0);
    var proportional = n1 * d0 - n0 * d1 === 0;
    var answer = proportional ? fracLatex(n1 === 0 ? n0 : n1, n1 === 0 ? d0 : d1) : fracOf(numTex, denTex);
    var top = plusConst("\\dfrac{" + a + "}{" + xPlus(b) + "}", c);
    var bottom = plusConst("\\dfrac{" + d + "}{" + xPlus(b) + "}", -e);
    if (e > 0) {
      bottom = "\\dfrac{" + d + "}{" + xPlus(b) + "}-" + e;
    }
    var expr = "\\dfrac{" + top + "}{" + bottom + "}";
    var prompt = "Simplify " + tex(expr) + ".";
    var hint = para("Let " + tex("u=" + xPlus(b)) + ". Write the numerator and the denominator as single fractions with denominator " + tex("u") + ", then the " + tex("u") + " cancels.");
    var solution = para(
      "With " + tex("u=" + xPlus(b)) + ", the quotient is " + tex("\\dfrac{" + joinSigned([{ coef: c, body: "u" }, { coef: a, body: "" }]) + "}{" + joinSigned([{ coef: -e, body: "u" }, { coef: d, body: "" }]) + "}") + ".",
      "In " + tex("x") + ", that is " + tex(fracOf(numTex, denTex)) + (answer === fracOf(numTex, denTex) ? "" : ", which simplifies to " + tex(answer)) + ".",
      "Exclude " + tex("x=" + (-b)) + " and any value that makes the simplified denominator zero."
    ) + answerPara([answer]);
    return pack(["stack", a, b, c, d, e].join(","), prompt, hint, solution, [expr], [answer], {
      mode: "stack", a: a, b: b, c: c, d: d, e: e, n1: n1, n0: n0, d1: d1, d0: d0, answer: answer
    });
  }

  function algCfracBin() {
    return algCfracBinFrom(null);
  }

  function reduceExp(num, den) {
    if (den < 0) {
      num = -num;
      den = -den;
    }
    var g = gcd(num, den);
    return [num / g, den / g];
  }

  function expLatex(num, den) {
    var reduced = reduceExp(num, den);
    num = reduced[0];
    den = reduced[1];
    if (num === 0) {
      return "1";
    }
    if (den === 1) {
      if (num === 1) {
        return "x";
      }
      return "x^{" + num + "}";
    }
    var frac = num < 0 ? "-\\dfrac{" + (-num) + "}{" + den + "}" : "\\dfrac{" + num + "}{" + den + "}";
    return "x^{" + frac + "}";
  }

  function coefPower(k, num, den) {
    var base = expLatex(num, den);
    if (k === 1) {
      return base;
    }
    if (k === -1) {
      return "-" + base;
    }
    if (k < 0) {
      return "-" + (-k) + base;
    }
    return k + base;
  }

  function rootLatex(n, m) {
    var inside = m === 1 ? "x" : "x^{" + m + "}";
    if (n === 2) {
      return "\\sqrt{" + inside + "}";
    }
    return "\\sqrt[" + n + "]{" + inside + "}";
  }

  function algRewriteFrom(spec) {
    var mode = spec ? spec.mode : choice(["root", "over-root", "over-power"]);
    var n = spec ? spec.n : choice([2, 3, 4, 5]);
    var m = spec ? spec.m : randInt(1, n + 2);
    var k = spec ? spec.k : randInt(1, 6);
    var expr;
    var num;
    var den;
    var domain;
    if (mode === "root") {
      expr = (k === 1 ? "" : String(k)) + rootLatex(n, m);
      num = m;
      den = n;
      domain = n % 2 === 0 ? "x\\ge 0" : "\\text{all real }x";
    } else if (mode === "over-root") {
      expr = "\\dfrac{" + k + "}{" + rootLatex(n, m) + "}";
      num = -m;
      den = n;
      domain = n % 2 === 0 ? "x&gt;0" : "x\\neq 0";
    } else {
      n = spec ? spec.n : randInt(1, 5);
      expr = "\\dfrac{" + k + "}{x^{" + n + "}}";
      if (n === 1) {
        expr = "\\dfrac{" + k + "}{x}";
      }
      num = -n;
      den = 1;
      m = n;
      domain = "x\\neq 0";
    }
    var reduced = reduceExp(num, den);
    var answer = coefPower(k, reduced[0], reduced[1]);
    var prompt = "Rewrite " + tex(expr) + " as a single term with a rational exponent.";
    var hint = para("A root is a fractional exponent, and a factor in a denominator contributes a negative exponent. Reduce the fraction in the exponent.");
    var solution = para(
      tex(expr + "=" + answer) + " for " + tex(domain) + ".",
      "The exponent in lowest terms is " + tex(fracLatex(reduced[0], reduced[1])) + "."
    ) + answerPara([answer]);
    return pack([mode, k, n, m].join(","), prompt, hint, solution, [expr], [answer], {
      mode: mode, k: k, n: n, m: m, num: reduced[0], den: reduced[1], answer: answer
    });
  }

  function algRewrite() {
    return algRewriteFrom(null);
  }

  function algLowExpFrom(spec) {
    var lowNum = spec ? spec.lowNum : choice([-3, -1, 1]);
    var A = spec ? spec.A : nonzero(-4, 5);
    var B = spec ? spec.B : nonzero(-4, 5);
    var first = coefPower(A, lowNum, 2);
    var second = coefPower(B, lowNum + 2, 2);
    var shown = second.charAt(0) === "-" ? first + second : first + "+" + second;
    var inside = joinSigned([{ coef: A, body: "" }, { coef: B, body: "x" }]);
    var answer = expLatex(lowNum, 2) + "(" + inside + ")";
    var lowShow = reduceExp(lowNum, 2);
    var prompt = "Factor out the lowest power of " + tex("x") + " from " + tex(shown) + ".";
    var hint = para("The smaller exponent is " + tex(fracLatex(lowShow[0], lowShow[1])) + ". Factor out " + tex(expLatex(lowNum, 2)) + ". The second exponent is exactly 1 more, so the factor that remains is linear.");
    var solution = para(
      tex(shown + "=" + answer) + ".",
      "Distributing " + tex(expLatex(lowNum, 2)) + " across " + tex(inside) + " returns the original terms. This is the form used before the product rule in Calculus 1."
    ) + answerPara([answer]);
    return pack([lowNum, A, B].join(","), prompt, hint, solution, [shown], [answer], {
      lowNum: lowNum, A: A, B: B, answer: answer
    });
  }

  function algLowExp() {
    return algLowExpFrom(null);
  }

  function radDisplay(n) {
    var r = Math.round(Math.sqrt(n));
    if (r * r === n) {
      return String(r);
    }
    return "\\sqrt{" + n + "}";
  }

  function algRatNumFrom(spec) {
    var mode = spec ? spec.mode : choice(["shift", "gap"]);
    var a = spec ? spec.a : choice([2, 3, 4, 5, 7, 8, 9, 12, 16, 18, 20, 25]);
    var root = radDisplay(a);
    var expr;
    var answer;
    var prompt;
    if (mode === "shift") {
      expr = "\\dfrac{\\sqrt{x+" + a + "}-" + root + "}{x}";
      answer = "\\dfrac{1}{\\sqrt{x+" + a + "}+" + root + "}";
      prompt = "Rationalize the numerator of " + tex(expr) + ".";
    } else {
      expr = "\\dfrac{\\sqrt{x}-" + root + "}{x-" + a + "}";
      answer = "\\dfrac{1}{\\sqrt{x}+" + root + "}";
      prompt = "Rationalize the numerator of " + tex(expr) + ".";
    }
    var hint = para("Multiply the numerator and the denominator by the conjugate of the numerator. The numerator becomes a difference of squares, and a common factor cancels.");
    var solution = mode === "shift"
      ? para(
        "Multiply by " + tex("\\sqrt{x+" + a + "}+" + root) + ".",
        tex("(" + "\\sqrt{x+" + a + "})^{2}-(" + root + ")^{2}=x+" + a + "-" + a + "=x") + ".",
        "Cancel " + tex("x") + ", for " + tex("x\\neq 0") + ", to get " + tex(answer) + "."
      )
      : para(
        "Multiply by " + tex("\\sqrt{x}+" + root) + ".",
        tex("x-" + a) + " cancels, for " + tex("x\\neq " + a) + ", leaving " + tex(answer) + "."
      );
    solution += answerPara([answer]);
    return pack(mode + "," + a, prompt, hint, solution, [expr], [answer], {
      mode: mode, a: a, answer: answer
    });
  }

  function algRatNum() {
    return algRatNumFrom(null);
  }

  function fnEvalXhFrom(spec) {
    var b = spec ? spec.b : randInt(-6, 6);
    var c = spec ? spec.c : randInt(-6, 6);
    var fx = poly([1, b, c], "x");
    var expanded = joinSigned([
      { coef: 1, body: "x^{2}" },
      { coef: 2, body: "xh" },
      { coef: 1, body: "h^{2}" },
      { coef: b, body: "x" },
      { coef: b, body: "h" },
      { coef: c, body: "" }
    ]);
    var prompt = "Let " + tex("f(x)=" + fx) + ". Expand and simplify " + tex("f(x+h)") + ".";
    var hint = para("Substitute " + tex("x+h") + " for every " + tex("x") + ". Expand " + tex("(x+h)^{2}") + " and distribute the linear term. Do not cancel " + tex("h") + " yet; this step stops at the expanded polynomial.");
    var solution = para(
      tex("f(x+h)=(x+h)^{2}" + (b === 0 ? "" : b === 1 ? "+(x+h)" : b === -1 ? "-(x+h)" : (b > 0 ? "+" + b + "(x+h)" : "-" + (-b) + "(x+h)")) + (c === 0 ? "" : (c > 0 ? "+" + c : "-" + (-c)))) + ".",
      tex("(x+h)^{2}=x^{2}+2xh+h^{2}") + ", so " + tex("f(x+h)=" + expanded) + "."
    ) + answerPara([expanded]);
    return pack(b + "," + c, prompt, hint, solution, [fx], [expanded], {
      b: b, c: c, answer: expanded
    });
  }

  function fnEvalXh() {
    return fnEvalXhFrom(null);
  }

  function fnDqQuadFrom(spec) {
    var b = spec ? spec.b : randInt(-6, 6);
    var c = spec ? spec.c : randInt(-6, 6);
    var fx = poly([1, b, c], "x");
    var answer = joinSigned([
      { coef: 2, body: "x" },
      { coef: 1, body: "h" },
      { coef: b, body: "" }
    ]);
    var diff = "2xh+h^{2}" + (b === 0 ? "" : b === 1 ? "+h" : b === -1 ? "-h" : (b > 0 ? "+" + b + "h" : "-" + (-b) + "h"));
    var prompt = "Let " + tex("f(x)=" + fx) + ". Simplify the difference quotient " + tex("\\dfrac{f(x+h)-f(x)}{h}") + ".";
    var hint = para("Expand " + tex("f(x+h)") + ", subtract " + tex("f(x)") + ", and factor " + tex("h") + " from every remaining term." + (c === 0 ? "" : " The constant " + tex(String(c)) + " cancels."));
    var solution = para(
      tex("f(x+h)-f(x)=" + diff) + ".",
      "Divide by " + tex("h") + " to get " + tex(answer) + ", for " + tex("h\\neq 0") + "."
    ) + answerPara([answer]);
    return pack(b + "," + c, prompt, hint, solution, [fx], [answer], { b: b, c: c, answer: answer });
  }

  function fnDqQuad() {
    return fnDqQuadFrom(null);
  }

  function fnDqSqrtFrom(spec) {
    var s = spec ? spec.s : randInt(-5, 6);
    var inside = xPlus(s);
    var insideH = s === 0 ? "x+h" : (s > 0 ? "x+h+" + s : "x+h-" + (-s));
    var fxs = "\\sqrt{" + inside + "}";
    var answer = "\\dfrac{1}{\\sqrt{" + insideH + "}+\\sqrt{" + inside + "}}";
    var prompt = "Let " + tex("f(x)=" + fxs) + ". Simplify " + tex("\\dfrac{f(x+h)-f(x)}{h}") + ".";
    var hint = para("The numerator is a difference of square roots. Multiply by the conjugate " + tex("\\sqrt{" + insideH + "}+\\sqrt{" + inside + "}") + " before dividing by " + tex("h") + ".");
    var solution = para(
      "Multiply the numerator and denominator by " + tex("\\sqrt{" + insideH + "}+\\sqrt{" + inside + "}") + ".",
      tex("\\dfrac{(" + insideH + ")-(" + inside + ")}{\\sqrt{" + insideH + "}+\\sqrt{" + inside + "}}=\\dfrac{h}{\\sqrt{" + insideH + "}+\\sqrt{" + inside + "}}") + ".",
      "Divide by " + tex("h") + " to get " + tex(answer) + ", for " + tex("h\\neq 0") + " and both roots defined."
    ) + answerPara([answer]);
    return pack(String(s), prompt, hint, solution, [fxs], [answer], { s: s, answer: answer });
  }

  function fnDqSqrt() {
    return fnDqSqrtFrom(null);
  }

  function openCuts(cuts) {
    var parts = [];
    var prev = "-\\infty";
    var i;
    for (i = 0; i < cuts.length; i++) {
      parts.push("\\left(" + prev + "," + cuts[i] + "\\right)");
      prev = String(cuts[i]);
    }
    parts.push("\\left(" + prev + ",\\infty\\right)");
    return parts.join("\\cup");
  }

  function fnDomRatFrom(spec) {
    var a = spec ? spec.a : randInt(-6, 5);
    var useTwo = spec ? spec.useTwo : choice([false, true]);
    var b = spec ? spec.b : a + randInt(1, 6);
    var numRoot = spec ? spec.numRoot : a + (useTwo ? b : 3);
    if (!spec) {
      while (numRoot === a || (useTwo && numRoot === b)) {
        numRoot = randInt(-6, 6);
      }
    }
    var num = axPlus(1, numRoot);
    var den = useTwo ? "(" + xPlus(-a) + ")(" + xPlus(-b) + ")" : xPlus(-a);
    var expr = "\\dfrac{" + num + "}{" + den + "}";
    var cuts = useTwo ? [a, b].sort(function (p, q) { return p - q; }) : [a];
    var answer = openCuts(cuts);
    var prompt = "Find the domain of " + tex(expr) + ", in interval notation.";
    var hint = para("A rational function is defined where its denominator is not zero. Factor the denominator and exclude each root, even if you could cancel it. The numerator does not create a domain restriction.");
    var solution = para(
      "Denominator zero at " + cuts.map(function (v) { return tex("x=" + v); }).join(" and ") + ".",
      "Those values are excluded, and every other real number is allowed."
    ) + answerPara([answer]);
    return pack([a, useTwo ? b : "one", numRoot].join(","), prompt, hint, solution, [expr], [answer], {
      a: a, b: useTwo ? b : null, numRoot: numRoot, answer: answer
    });
  }

  function fnDomRat() {
    return fnDomRatFrom(null);
  }

  function fnDomRadFrom(spec) {
    var kind = spec ? spec.kind : choice(["root-right", "root-left", "den-right", "den-left"]);
    var h = spec ? spec.h : randInt(-6, 6);
    var expr;
    var answer;
    var reason;
    if (kind === "root-right") {
      expr = "\\sqrt{" + xPlus(-h) + "}";
      answer = "\\left[" + h + ",\\infty\\right)";
      reason = tex(xPlus(-h) + "\\ge 0") + ", so " + tex("x\\ge " + h) + ". The endpoint is included because the square root of zero is zero.";
    } else if (kind === "root-left") {
      expr = "\\sqrt{" + (h === 0 ? "-x" : h > 0 ? h + "-x" : "-" + (-h) + "-x") + "}";
      if (h < 0) {
        expr = "\\sqrt{" + (-h) + "-x}";
        expr = "\\sqrt{-" + (-h) + "-x}";
      }
      answer = "\\left(-\\infty," + h + "\\right]";
      reason = "The radicand is nonnegative when " + tex("x\\le " + h) + ", including the endpoint.";
    } else if (kind === "den-right") {
      expr = "\\dfrac{1}{\\sqrt{" + xPlus(-h) + "}}";
      answer = "\\left(" + h + ",\\infty\\right)";
      reason = "The radicand must be positive, not just nonnegative, because it is in a denominator. So " + tex("x&gt;" + h) + ".";
    } else {
      expr = "\\dfrac{1}{\\sqrt{" + (h === 0 ? "-x" : (h > 0 ? h + "-x" : "-" + (-h) + "-x")) + "}}";
      answer = "\\left(-\\infty," + h + "\\right)";
      reason = "The radicand " + tex((h === 0 ? "-x" : (h > 0 ? h + "-x" : "-" + (-h) + "-x"))) + " must be positive, so " + tex("x&lt;" + h) + ".";
    }
    if (kind === "root-left") {
      var inside = h > 0 ? h + "-x" : h === 0 ? "-x" : "-" + (-h) + "-x";
      if (h < 0) {
        inside = "-" + (-h) + "-x";
      }
      expr = "\\sqrt{" + inside + "}";
    }
    var prompt = "Find the domain of " + tex(expr) + ", in interval notation.";
    var hint = para("An even root requires a nonnegative radicand. If that root is in a denominator, the radicand must be strictly positive.");
    var solution = para(reason) + answerPara([answer]);
    return pack(kind + "," + h, prompt, hint, solution, [expr], [answer], {
      kind: kind, h: h, answer: answer
    });
  }

  function fnDomRad() {
    return fnDomRadFrom(null);
  }

  function pointSlopeFrac(x1, y1, num, den) {
    if (den < 0) {
      num = -num;
      den = -den;
    }
    var g = gcd(num, den);
    num /= g;
    den /= g;
    if (den === 1) {
      return pointSlopeLatex(x1, y1, num);
    }
    var left = y1 > 0 ? "y-" + y1 : y1 < 0 ? "y+" + (-y1) : "y";
    var inner = x1 > 0 ? "x-" + x1 : x1 < 0 ? "x+" + (-x1) : "x";
    var frac = fracLatex(num, den);
    var right = x1 === 0 ? frac + "x" : frac + "(" + inner + ")";
    return left + "=" + right;
  }

  function parentBody(parent, h) {
    if (parent === "sqrt") {
      return "\\sqrt{" + (h === 0 ? "x" : xPlus(-h)) + "}";
    }
    if (parent === "square") {
      return h === 0 ? "x^{2}" : "(" + xPlus(-h) + ")^{2}";
    }
    return h === 0 ? "|x|" : "|" + xPlus(-h) + "|";
  }

  function parentTex(parent) {
    if (parent === "sqrt") {
      return "\\sqrt{x}";
    }
    if (parent === "square") {
      return "x^{2}";
    }
    return "|x|";
  }

  function applyCoef(reflect, A, body) {
    if (reflect && A === 1) {
      return "-" + body;
    }
    if (reflect) {
      return "-" + A + body;
    }
    if (A === 1) {
      return body;
    }
    return String(A) + body;
  }

  function fnReflectFrom(spec) {
    var kind = spec ? spec.kind : choice(["vert", "vert", "yaxis"]);
    if (kind === "yaxis") {
      var answerY = "reflection across the y-axis";
      var promptY = "Describe how the graph of " + tex("y=\\sqrt{-x}") + " is obtained from " + tex("y=\\sqrt{x}") + ".";
      var hintY = para("The minus sign is inside the root, so it changes the input. That is a reflection across the y-axis. The square root is not an even function, so this is not the same graph.");
      var solutionY = para("Replace " + tex("x") + " by " + tex("-x") + ". The graph is a " + answerY + ". The new starting point is still " + tex("(0,0)") + ", and the domain is " + tex("(-\\infty,0]") + ".") + "<p><strong>Answer:</strong> " + answerY + ".</p>";
      return pack("yaxis", promptY, hintY, solutionY, ["\\sqrt{-x}"], [answerY], { kind: "yaxis", answer: answerY });
    }
    var parent = spec ? spec.parent : choice(["sqrt", "square", "abs"]);
    var reflect = spec ? spec.reflect : choice([true, false]);
    var stretch = spec ? spec.stretch : choice([2, 3, 4, "1/2", "1/3"]);
    if (!spec && !reflect && stretch === "1/2" && false) {
      stretch = 2;
    }
    if (!reflect && stretch === 1) {
      stretch = 2;
    }
    var Atex = stretch === "1/2" ? "\\dfrac{1}{2}" : stretch === "1/3" ? "\\dfrac{1}{3}" : String(stretch);
    var Aval = stretch === "1/2" ? 0.5 : stretch === "1/3" ? 1 / 3 : stretch;
    var body = parentTex(parent);
    var eq = (reflect ? "-" : "") + Atex + body;
    var parts = [];
    if (reflect) {
      parts.push("reflection across the x-axis");
    }
    if (Aval > 1) {
      parts.push("vertical stretch by " + stretch);
    } else {
      parts.push("vertical compression by a factor of " + (stretch === "1/2" ? "1/2" : "1/3"));
    }
    var answer = parts.join(" and ");
    var prompt = "Describe how the graph of " + tex("y=" + eq) + " is obtained from " + tex("y=" + body) + ".";
    var hint = para("A negative sign outside the function is a reflection across the x-axis. A constant " + (Aval > 1 ? "greater than 1 multiplies heights, which is a vertical stretch." : "between 0 and 1 multiplies heights, which is a vertical compression."));
    var solution = para("Compared with " + tex("y=" + body) + ", the change is a " + answer + ".") + "<p><strong>Answer:</strong> " + answer + ".</p>";
    return pack(["vert", parent, reflect ? 1 : 0, stretch].join(","), prompt, hint, solution, [eq], [answer], {
      kind: "vert", parent: parent, reflect: reflect, stretch: stretch, answer: answer
    });
  }

  function fnReflect() {
    return fnReflectFrom(null);
  }

  function fnEquationFrom(spec) {
    var parent = spec ? spec.parent : choice(["sqrt", "square", "abs"]);
    var h = spec ? spec.h : randInt(-4, 4);
    var k = spec ? spec.k : randInt(-4, 4);
    var reflect = spec ? spec.reflect : choice([true, false, true]);
    var A = spec ? spec.A : choice([1, 2, 3, 4]);
    if (!reflect && A === 1) {
      A = spec ? A : choice([2, 3, 4]);
      if (!spec) {
        reflect = choice([true, false]);
        if (!reflect) {
          A = choice([2, 3, 4]);
        }
      }
    }
    var bits = [];
    if (h > 0) {
      bits.push("shifted right " + h);
    } else if (h < 0) {
      bits.push("shifted left " + (-h));
    }
    if (reflect) {
      bits.push("reflected across the x-axis");
    }
    if (A > 1) {
      bits.push("stretched vertically by " + A);
    }
    if (k > 0) {
      bits.push("shifted up " + k);
    } else if (k < 0) {
      bits.push("shifted down " + (-k));
    }
    var eq = applyCoef(reflect, A, parentBody(parent, h));
    if (k > 0) {
      eq += "+" + k;
    } else if (k < 0) {
      eq += "-" + (-k);
    }
    var answer = "y=" + eq;
    var prompt = "The graph of " + tex("y=" + parentTex(parent)) + " is " + bits.join(", ") + ". Write the equation.";
    var hint = para("Horizontal shifts go inside the parentheses or the root, opposite the sign you might expect. Reflect and stretch outside, then apply the vertical shift last.");
    var solution;
    if (k !== 0) {
      solution = para(
        "Build the inside first: " + tex(parentBody(parent, h)) + ".",
        (reflect ? "Reflect across the x-axis. " : "") + (A > 1 ? "Multiply heights by " + A + ". " : "") + "Then shift vertically.",
        "The equation is " + tex(answer) + "."
      );
    } else {
      solution = para(
        "Build the inside first: " + tex(parentBody(parent, h)) + ".",
        (reflect ? "Reflect across the x-axis. " : "") + (A > 1 ? "Multiply heights by " + A + "." : "No extra vertical stretch."),
        "The equation is " + tex(answer) + "."
      );
    }
    solution += answerPara([answer]);
    return pack([parent, h, k, reflect ? 1 : 0, A].join(","), prompt, hint, solution, [parentTex(parent)], [answer], {
      parent: parent, h: h, k: k, reflect: reflect, A: A, answer: answer
    });
  }

  function fnEquation() {
    return fnEquationFrom(null);
  }

  function quadPoly(p, q) {
    if (p === 1) {
      return q === 0 ? "x^{2}" : poly([1, 0, q], "x");
    }
    if (p === -1) {
      return q === 0 ? "-x^{2}" : poly([-1, 0, q], "x");
    }
    return poly([p, 0, q], "x");
  }

  function fnPieceFrom(spec) {
    var m = spec ? spec.m : nonzero(-4, 4);
    var b = spec ? spec.b : randInt(-5, 5);
    var p = spec ? spec.p : choice([-2, -1, 1, 2, 3]);
    var q = spec ? spec.q : randInt(-4, 4);
    var c = spec ? spec.c : randInt(-2, 3);
    var leftX = c - 1;
    var rightX = c + 1;
    var leftVal = m * leftX + b;
    var mid = p * c * c + q;
    var rightVal = p * rightX * rightX + q;
    var leftExpr = poly([m, b], "x");
    var rightExpr = quadPoly(p, q);
    var prompt = "Let " + tex("f(x)=" + leftExpr) + " when " + tex("x&lt;" + c) + ", and let " + tex("f(x)=" + rightExpr) + " when " + tex("x\\ge " + c) + ". Find " + tex("f(" + leftX + ")") + ", " + tex("f(" + c + ")") + ", and " + tex("f(" + rightX + ")") + ".";
    var hint = para("Check each input against the boundary " + tex("x=" + c) + ". The boundary belongs to the second piece because the condition is " + tex("x\\ge " + c) + ".");
    var a1 = "f(" + leftX + ")=" + leftVal;
    var a2 = "f(" + c + ")=" + mid;
    var a3 = "f(" + rightX + ")=" + rightVal;
    var solution = para(
      tex("x=" + leftX) + " satisfies " + tex("x&lt;" + c) + ", so " + tex(a1) + ".",
      tex("x=" + c) + " satisfies " + tex("x\\ge " + c) + ", so use " + tex(rightExpr) + ": " + tex(a2) + ".",
      tex("x=" + rightX) + " also uses the second piece: " + tex(a3) + "."
    ) + answerPara([a1, a2, a3]);
    return pack([m, b, p, q, c].join(","), prompt, hint, solution, [leftExpr, rightExpr], [a1, a2, a3], {
      m: m, b: b, p: p, q: q, c: c, leftX: leftX, rightX: rightX, leftVal: leftVal, mid: mid, rightVal: rightVal
    });
  }

  function fnPiece() {
    return fnPieceFrom(null);
  }

  function fnPieceMatchFrom(spec) {
    var m = spec ? spec.m : nonzero(-4, 4);
    var b = spec ? spec.b : randInt(-5, 5);
    var p = spec ? spec.p : choice([-2, -1, 1, 2]);
    var c = spec ? spec.c : randInt(-3, 4);
    var match = spec ? spec.match : choice([true, false]);
    var q;
    if (match) {
      q = m * c + b - p * c * c;
    } else {
      q = spec ? spec.q : randInt(-5, 5);
      if (q === m * c + b - p * c * c) {
        q += 1;
      }
    }
    var leftVal = m * c + b;
    var rightVal = p * c * c + q;
    var leftExpr = poly([m, b], "x");
    var rightExpr = quadPoly(p, q);
    var prompt = "Let " + tex("f(x)=" + leftExpr) + " when " + tex("x&lt;" + c) + ", and let " + tex("f(x)=" + rightExpr) + " when " + tex("x\\ge " + c) + ". Do the left-hand and right-hand values agree at " + tex("x=" + c) + "?";
    var hint = para("Substitute " + tex("x=" + c) + " into each formula separately. The function can meet at the boundary only when those two numbers are equal. That is the algebra behind continuity.");
    var answer = leftVal === rightVal
      ? "yes, both values equal " + leftVal
      : "no, left value " + leftVal + " and right value " + rightVal;
    var solution = para(
      "Left-hand formula at " + tex("x=" + c) + ": " + tex(leftVal + "") + ".",
      "Right-hand formula at " + tex("x=" + c) + ": " + tex(String(rightVal)) + ".",
      leftVal === rightVal
        ? "The values agree, so the pieces match at the boundary."
        : "The values differ, so the pieces jump at the boundary."
    ) + "<p><strong>Answer:</strong> " + answer + ".</p>";
    return pack([m, b, p, q, c].join(","), prompt, hint, solution, [leftExpr, rightExpr], [answer], {
      m: m, b: b, p: p, q: q, c: c, leftVal: leftVal, rightVal: rightVal, match: leftVal === rightVal
    });
  }

  function fnPieceMatch() {
    return fnPieceMatchFrom(null);
  }

  function fnComposeFormulaFrom(spec) {
    var a = spec ? spec.a : choice([-3, -2, -1, 1, 2, 3]);
    var b = spec ? spec.b : randInt(-5, 5);
    var c = spec ? spec.c : randInt(-4, 5);
    var fx = poly([a, b], "x");
    var gx = c === 0 ? "x^{2}" : poly([1, 0, c], "x");
    var answer = poly([a, 0, a * c + b], "x");
    var prompt = "Let " + tex("f(x)=" + fx) + " and " + tex("g(x)=" + gx) + ". Find a formula for " + tex("(f\\circ g)(x)") + ".";
    var hint = para("The function closest to " + tex("x") + " acts first. Substitute " + tex("g(x)") + " into " + tex("f") + ".");
    var solution = para(
      tex("f(g(x))=f(" + gx + ")=" + (a === 1 ? "(" + gx + ")" : a === -1 ? "-(" + gx + ")" : a + "(" + gx + ")") + (b === 0 ? "" : b > 0 ? "+" + b : "-" + (-b))) + ".",
      "Simplify to " + tex(answer) + "."
    ) + answerPara([answer]);
    return pack([a, b, c].join(","), prompt, hint, solution, [fx, gx], [answer], {
      a: a, b: b, c: c, answer: answer
    });
  }

  function fnComposeFormula() {
    return fnComposeFormulaFrom(null);
  }

  function fnDecomposeFrom(spec) {
    var mode = spec ? spec.mode : choice(["power-quad", "root", "power-lin"]);
    var outer;
    var inner;
    var expr;
    if (mode === "power-quad") {
      var n = spec ? spec.n : randInt(2, 5);
      var k = spec ? spec.k : nonzero(-6, 6);
      inner = poly([1, 0, k], "x");
      outer = "u^{" + n + "}";
      expr = "(" + inner + ")^{" + n + "}";
    } else if (mode === "root") {
      var ar = spec ? spec.a : choice([-3, -2, -1, 1, 2, 3]);
      var br = spec ? spec.b : nonzero(-6, 6);
      inner = poly([ar, br], "x");
      outer = "\\sqrt{u}";
      expr = "\\sqrt{" + inner + "}";
    } else {
      var al = spec ? spec.a : choice([-2, -1, 2, 3]);
      var bl = spec ? spec.b : nonzero(-5, 5);
      var nl = spec ? spec.n : randInt(2, 5);
      inner = poly([al, bl], "x");
      outer = "u^{" + nl + "}";
      expr = "(" + inner + ")^{" + nl + "}";
    }
    var fAns = "f(u)=" + outer;
    var gAns = "g(x)=" + inner;
    var prompt = "Decompose " + tex("h(x)=" + expr) + " as " + tex("h(x)=f(g(x))") + " with a nontrivial inner function. This is the setup for the Chain Rule.";
    var hint = para("Choose the inside function to be the piece you would differentiate first. The outer function is what is done to that result.");
    var solution = para(
      "One useful split is inner function " + tex(gAns) + " and outer function " + tex(fAns) + ".",
      "Then " + tex("f(g(x))=" + expr) + ". Other splits exist, but this is the one the Chain Rule wants."
    ) + answerPara([fAns, gAns]);
    return pack(mode + ":" + expr, prompt, hint, solution, [expr], [fAns, gAns], {
      mode: mode, outer: outer, inner: inner, answerF: fAns, answerG: gAns
    });
  }

  function fnDecompose() {
    return fnDecomposeFrom(null);
  }

  function fnInvOtherFrom(spec) {
    var mode = spec ? spec.mode : choice(["radical", "rational"]);
    if (mode === "radical") {
      var h = spec ? spec.h : randInt(-5, 5);
      var k = spec ? spec.k : randInt(0, 5);
      var fx = "\\sqrt{" + (h === 0 ? "x" : xPlus(-h)) + "}" + (k > 0 ? "+" + k : "");
      var inv = (k === 0 ? "x^{2}" : "(" + xPlus(-k) + ")^{2}") + (h === 0 ? "" : h > 0 ? "+" + h : "-" + (-h));
      var answer = "f^{-1}(x)=" + inv;
      var domain = "\\left[" + k + ",\\infty\\right)";
      var prompt = "Find " + tex("f^{-1}(x)") + " if " + tex("f(x)=" + fx) + ", and state the domain of the inverse.";
      var hint = para("Set " + tex("y=" + fx) + ". Isolate the root, square both sides, then swap the names. The range of " + tex("f") + " is the domain of the inverse.");
      var solution = para(
        "The range of " + tex("f") + " is " + tex(domain) + ", because a principal square root is at least 0" + (k > 0 ? " and then we add " + k : "") + ".",
        "Isolate the root" + (k > 0 ? " by subtracting " + k : "") + ", square both sides, and swap names to get " + tex("x=" + inv) + ".",
        "So " + tex(answer) + " for " + tex("x\\in" + domain) + "."
      ) + answerPara([answer, domain]);
      return pack("rad," + h + "," + k, prompt, hint, solution, [fx], [answer, domain], {
        mode: mode, h: h, k: k, answer: answer, domain: domain
      });
    }
    var a = spec ? spec.a : choice([1, 2, 3, 4, 5, 6]);
    var h2 = spec ? spec.h : randInt(-5, 5);
    var fx2 = "\\dfrac{" + a + "}{" + xPlus(-h2) + "}";
    var inv2 = "\\dfrac{" + a + "}{x}" + (h2 === 0 ? "" : h2 > 0 ? "+" + h2 : "-" + (-h2));
    var answer2 = "f^{-1}(x)=" + inv2;
    var prompt2 = "Find " + tex("f^{-1}(x)") + " if " + tex("f(x)=" + fx2) + ".";
    var hint2 = para("Set " + tex("y=" + fx2) + ", swap " + tex("x") + " and " + tex("y") + ", and solve. The original function excludes " + tex("x=" + h2) + ", so the inverse excludes " + tex("x=0") + ".");
    var solution2 = para(
      "From " + tex("x=\\dfrac{" + a + "}{y" + (h2 === 0 ? "" : h2 > 0 ? "-" + h2 : "+" + (-h2)) + "}") + ", " + tex("y=" + inv2) + ".",
      "Check: " + tex("f(" + inv2 + ")=" + a + "\\div\\left(" + inv2 + (h2 === 0 ? "" : h2 > 0 ? "-" + h2 : "+" + (-h2)) + "\\right)=x") + " for " + tex("x\\neq 0") + "."
    ) + answerPara([answer2]);
    return pack("rat," + a + "," + h2, prompt2, hint2, solution2, [fx2], [answer2], {
      mode: "rational", a: a, h: h2, answer: answer2
    });
  }

  function fnInvOther() {
    return fnInvOtherFrom(null);
  }

  function fnInvCheckFrom(spec) {
    var a = spec ? spec.a : randInt(2, 7);
    var b = spec ? spec.b : nonzero(-6, 6);
    var fx = poly([a, b], "x");
    var gx = "\\dfrac{" + xPlus(-b) + "}{" + a + "}";
    var prompt = "Let " + tex("f(x)=" + fx) + " and " + tex("g(x)=" + gx) + ". Show that " + tex("f") + " and " + tex("g") + " are inverses by computing both compositions.";
    var hint = para("Inverses undo each other. Compute " + tex("f(g(x))") + " and " + tex("g(f(x))") + ". Both should simplify to " + tex("x") + ".");
    var a1 = "f(g(x))=x";
    var a2 = "g(f(x))=x";
    var solution = para(
      tex("f(g(x))=" + a + "\\cdot\\dfrac{" + xPlus(-b) + "}{" + a + "}" + (b === 0 ? "" : b > 0 ? "+" + b : "-" + (-b)) + "=x") + ".",
      tex("g(f(x))=\\dfrac{(" + fx + ")" + (b > 0 ? "-" + b : b < 0 ? "+" + (-b) : "") + "}{" + a + "}=x") + ".",
      "Both compositions equal " + tex("x") + ", so the functions are inverses."
    ) + answerPara([a1, a2]);
    return pack(a + "," + b, prompt, hint, solution, [fx, gx], [a1, a2], { a: a, b: b });
  }

  function fnInvCheck() {
    return fnInvCheckFrom(null);
  }

  function powInt(base, exp) {
    return ipow(base, exp);
  }

  function exConvertFrom(spec) {
    var bank = [
      { base: 2, exp: 5, val: "32" },
      { base: 2, exp: 3, val: "8" },
      { base: 2, exp: 6, val: "64" },
      { base: 3, exp: 4, val: "81" },
      { base: 3, exp: 3, val: "27" },
      { base: 5, exp: 3, val: "125" },
      { base: 5, exp: 2, val: "25" },
      { base: 10, exp: 3, val: "1000" },
      { base: 10, exp: 2, val: "100" },
      { base: 2, exp: -2, val: "\\dfrac{1}{4}" },
      { base: 5, exp: -2, val: "\\dfrac{1}{25}" },
      { base: 10, exp: -1, val: "\\dfrac{1}{10}" },
      { base: 10, exp: -2, val: "\\dfrac{1}{100}" },
      { base: 4, exp: 3, val: "64" },
      { base: 3, exp: 5, val: "243" }
    ];
    var item = spec ? bank[spec.index] : choice(bank);
    var dir = spec ? spec.dir : choice(["exp", "log"]);
    var expShow = item.exp < 0 ? "{" + item.exp + "}" : String(item.exp);
    var expForm = item.base + "^{" + expShow + "}=" + item.val;
    var logForm = "\\log_{" + item.base + "}" + (item.val.indexOf("dfrac") === -1 ? item.val : "\\left(" + item.val + "\\right)") + "=" + item.exp;
    var prompt;
    var answer;
    var hint;
    var solution;
    if (dir === "exp") {
      prompt = "Write " + tex(expForm) + " in logarithmic form.";
      answer = logForm;
      hint = para("The base stays the base. The exponent becomes the output of the logarithm, and the result becomes the input.");
      solution = para(tex(expForm) + " means " + tex(answer) + ".") + answerPara([answer]);
    } else {
      prompt = "Write " + tex(logForm) + " in exponential form.";
      answer = expForm;
      hint = para("A logarithm is an exponent. The base stays the base, the log output moves to the exponent, and the input becomes the result.");
      solution = para(tex(logForm) + " means " + tex(answer) + ".") + answerPara([answer]);
    }
    return pack(dir + "," + item.base + "," + item.exp, prompt, hint, solution, [dir === "exp" ? expForm : logForm], [answer], {
      base: item.base, exp: item.exp, dir: dir, answer: answer
    });
  }

  function exConvert() {
    return exConvertFrom(null);
  }

  function exactLogList() {
    var primes = [2, 3, 5];
    var out = [];
    var i, a, b, base, arg, g;
    for (i = 0; i < primes.length; i++) {
      for (a = 1; a <= 5; a++) {
        for (b = 1; b <= 6; b++) {
          base = ipow(primes[i], a);
          arg = ipow(primes[i], b);
          if (base < 2 || base > 125 || arg < 2 || arg > 1024 || base === arg) {
            continue;
          }
          g = gcd(b, a);
          out.push({ base: base, arg: arg, num: b / g, den: a / g, prime: primes[i], a: a, b: b });
        }
      }
    }
    return out;
  }

  function exChangeFrom(spec) {
    if (spec && spec.mode === "rewrite" || (!spec && Math.random() < 0.3)) {
      var pairs = [[2, 7], [3, 5], [5, 2], [6, 5], [10, 3], [7, 2], [3, 10]];
      var pair = spec && spec.pair ? spec.pair : choice(pairs);
      var expr = "\\log_{" + pair[0] + "}" + pair[1];
      var answer = "\\dfrac{\\ln " + pair[1] + "}{\\ln " + pair[0] + "}";
      var prompt = "Rewrite " + tex(expr) + " with the change-of-base formula.";
      var hint = para("Any logarithm can be written as a quotient of natural logs, or of common logs. The new base is the same in the numerator and the denominator.");
      var solution = para(tex(expr + "=\\dfrac{\\log " + pair[1] + "}{\\log " + pair[0] + "}=" + answer) + ".") + answerPara([answer]);
      return pack("rewrite," + pair[0] + "," + pair[1], prompt, hint, solution, [expr], [answer], {
        mode: "rewrite", base: pair[0], arg: pair[1], answer: answer
      });
    }
    var bank = exactLogList();
    var item = spec && spec.item ? spec.item : choice(bank);
    var exprE = "\\log_{" + item.base + "}" + item.arg;
    var answerE = fracLatex(item.num, item.den);
    var promptE = "Evaluate " + tex(exprE) + " exactly.";
    var hintE = para("Use the change-of-base formula, or write both " + item.base + " and " + item.arg + " as powers of " + item.prime + ".");
    var solutionE = para(
      tex(item.base + "=" + item.prime + "^{" + item.a + "}") + " and " + tex(item.arg + "=" + item.prime + "^{" + item.b + "}") + ".",
      "If " + tex(item.prime + "^{" + (item.a === 1 ? "x" : item.a + "x") + "}=" + item.prime + "^{" + item.b + "}") + ", then " + tex((item.a === 1 ? "x" : item.a + "x") + "=" + item.b) + ", so " + tex("x=" + answerE) + ".",
      "The same value is " + tex("\\dfrac{\\ln " + item.arg + "}{\\ln " + item.base + "}") + "."
    ) + answerPara([answerE]);
    return pack("exact," + item.base + "," + item.arg, promptE, hintE, solutionE, [exprE], [answerE], {
      mode: "exact", base: item.base, arg: item.arg, num: item.num, den: item.den, prime: item.prime, a: item.a, b: item.b, answer: answerE
    });
  }

  function exChange() {
    return exChangeFrom(null);
  }

  function exCondenseFrom(spec) {
    var p = spec ? spec.p : nonzero(-3, 3);
    var q = spec ? spec.q : nonzero(-3, 3);
    var r = spec ? spec.r : nonzero(-3, 3);
    var expr = joinSigned([
      { coef: p, body: "\\log a" },
      { coef: q, body: "\\log b" },
      { coef: r, body: "\\log c" }
    ]);
    function powFactor(letter, exp) {
      return exp === 1 ? letter : letter + "^{" + exp + "}";
    }
    var numParts = [];
    var denParts = [];
    if (p > 0) numParts.push(powFactor("a", p)); else denParts.push(powFactor("a", -p));
    if (q > 0) numParts.push(powFactor("b", q)); else denParts.push(powFactor("b", -q));
    if (r > 0) numParts.push(powFactor("c", r)); else denParts.push(powFactor("c", -r));
    var inside;
    if (!denParts.length) {
      inside = numParts.join("");
    } else if (!numParts.length) {
      inside = "\\dfrac{1}{" + denParts.join("") + "}";
    } else {
      inside = "\\dfrac{" + numParts.join("") + "}{" + denParts.join("") + "}";
    }
    var answer = "\\log" + (inside.indexOf("dfrac") === -1 ? "(" + inside + ")" : inside);
    if (inside.indexOf("dfrac") !== -1) {
      answer = "\\log" + inside;
    }
    var prompt = "Condense " + tex(expr) + " into a single logarithm. Assume " + tex("a") + ", " + tex("b") + ", and " + tex("c") + " are positive.";
    var hint = para("Coefficients become exponents. Positive logs stay in the numerator and negative logs move to the denominator.");
    var solution = para("Move each coefficient to an exponent, then combine with the product and quotient laws.", tex(expr + "=" + answer) + ".") + answerPara([answer]);
    return pack([p, q, r].join(","), prompt, hint, solution, [expr], [answer], {
      p: p, q: q, r: r, answer: answer
    });
  }

  function exCondense() {
    return exCondenseFrom(null);
  }

  function exCommonFrom(spec) {
    var families = [
      { prime: 2, list: [[2, 4], [3, 8], [4, 16], [5, 32]] },
      { prime: 3, list: [[2, 9], [3, 27], [4, 81]] },
      { prime: 5, list: [[2, 25], [3, 125]] }
    ];
    var fam = spec ? families[spec.fam] : choice(families);
    var i = spec ? spec.i : randInt(0, fam.list.length - 1);
    var j = spec ? spec.j : randInt(0, fam.list.length - 1);
    var p = spec ? spec.p : nonzero(-3, 3);
    var q = spec ? spec.q : randInt(-4, 4);
    var r = spec ? spec.r : nonzero(-3, 3);
    var s = spec ? spec.s : randInt(-4, 4);
    var guard = 0;
    var m = fam.list[i][0];
    var baseL = fam.list[i][1];
    var n = fam.list[j][0];
    var baseR = fam.list[j][1];
    var den = m * p - n * r;
    if (!spec) {
      while ((j === i || den === 0) && guard < 30) {
        j = randInt(0, fam.list.length - 1);
        r = nonzero(-3, 3);
        n = fam.list[j][0];
        baseR = fam.list[j][1];
        den = m * p - n * r;
        guard += 1;
      }
    }
    var num = n * s - m * q;
    var answer = "x=" + fracLatex(num, den);
    var expr = baseL + "^{" + axPlus(p, q) + "}=" + baseR + "^{" + axPlus(r, s) + "}";
    var prompt = "Solve " + tex(expr) + ".";
    var hint = para("Write " + baseL + " and " + baseR + " as powers of " + fam.prime + ", then set the exponents equal.");
    var solution = para(
      tex(expr) + " becomes " + tex("(" + fam.prime + "^{" + m + "})^{" + axPlus(p, q) + "}=(" + fam.prime + "^{" + n + "})^{" + axPlus(r, s) + "}") + ".",
      "So " + tex(axPlus(m * p, m * q) + "=" + axPlus(n * r, n * s)) + ", and " + tex(answer) + "."
    ) + answerPara([answer]);
    return pack([fam.prime, baseL, baseR, p, q, r, s].join(","), prompt, hint, solution, [expr], [answer], {
      prime: fam.prime, m: m, n: n, p: p, q: q, r: r, s: s, num: num, den: den, answer: answer
    });
  }

  function exCommon() {
    return exCommonFrom(null);
  }

  function lnOf(root) {
    return root === 1 ? "0" : "\\ln " + root;
  }

  function exQuadFrom(spec) {
    var p = spec ? spec.p : randInt(1, 6);
    var q = spec ? spec.q : choice([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
    if (q > 0 && p > q) {
      var swapRoot = p;
      p = q;
      q = swapRoot;
    }
    if (q === p) {
      q = p + 1;
    }
    var expr = joinSigned([
      { coef: 1, body: "e^{2x}" },
      { coef: -(p + q), body: "e^{x}" },
      { coef: p * q, body: "" }
    ]);
    var answers = [];
    if (q > 0) {
      var lo = Math.min(p, q);
      var hi = Math.max(p, q);
      answers.push("x=" + lnOf(lo));
      if (hi !== lo) {
        answers.push("x=" + lnOf(hi));
      }
    } else {
      answers.push("x=" + lnOf(p));
    }
    var prompt = "Solve " + tex(expr + "=0") + ".";
    var hint = para("Substitute " + tex("u=e^{x}") + ". Remember " + tex("e^{x}&gt;0") + ", so reject any nonpositive root.");
    var solution = para(
      "Let " + tex("u=e^{x}") + ". Then " + tex("(u-" + p + ")(u" + (q >= 0 ? "-" + q : "+" + (-q)) + ")=0") + ".",
      q > 0
        ? "Both roots are positive, so " + answers.map(function (item) { return tex(item); }).join(" and ") + "."
        : tex("u=" + q) + " is not positive, so it is rejected. " + tex(answers[0]) + "."
    ) + answerPara(answers);
    return pack(p + "," + q, prompt, hint, solution, [expr], answers, {
      p: p, q: q, answers: answers
    });
  }

  function exQuad() {
    return exQuadFrom(null);
  }

  function exLogSingleFrom(spec) {
    var b = spec ? spec.b : choice([2, 3, 5]);
    var k = spec ? spec.k : randInt(1, 4);
    var m = spec ? spec.m : choice([1, 2, 3]);
    var x = spec ? spec.x : randInt(1, 8);
    var N = ipow(b, k);
    var c = N - m * x;
    var inside = axPlus(m, c);
    var expr = "\\log_{" + b + "}(" + inside + ")=" + k;
    var answer = "x=" + x;
    var prompt = "Solve " + tex(expr) + ".";
    var hint = para("Rewrite the logarithm as an exponential equation, then check that the argument is positive.");
    var solution = para(
      tex(inside + "=" + b + "^{" + k + "}=" + N) + ", so " + tex(answer) + ".",
      "Check: " + tex(inside) + " at this value is " + tex(String(N)) + ", which is positive, so the solution is allowed."
    ) + answerPara([answer]);
    return pack([b, k, m, x].join(","), prompt, hint, solution, [expr], [answer], {
      b: b, k: k, m: m, x: x, c: c, N: N, answer: answer
    });
  }

  function exLogSingle() {
    return exLogSingleFrom(null);
  }

  function exLogEqFrom(spec) {
    var valid = spec ? spec.valid : choice([true, true, false]);
    var M = spec ? spec.M : choice([2, 3, 4, 5, -2, -3]);
    var x = spec ? spec.x : randInt(-5, 6);
    var T = spec ? spec.T : (valid ? randInt(1, 8) : -randInt(1, 6));
    var L = T - x;
    var R = T - M * x;
    var base = spec ? spec.base : choice([2, 3, 5, 10]);
    var left = axPlus(1, L);
    var right = axPlus(M, R);
    var expr = "\\log_{" + base + "}(" + left + ")=\\log_{" + base + "}(" + right + ")";
    var prompt = "Solve " + tex(expr) + ".";
    var hint = para("Logs with the same base are one-to-one, so the arguments are equal. Then check that both arguments are positive.");
    var answer;
    var solution;
    if (T > 0) {
      answer = "x=" + x;
      solution = para(
        tex(left + "=" + right) + ", so " + tex(answer) + ".",
        "Both arguments equal " + tex(String(T)) + ", which is positive, so the solution is kept."
      );
    } else {
      answer = "\\text{no solution}";
      solution = para(
        tex(left + "=" + right) + " gives " + tex("x=" + x) + ".",
        "Both arguments equal " + tex(String(T)) + ", which is not positive. Reject that value. There is no solution."
      );
    }
    solution += answerPara([answer]);
    return pack([base, M, x, T].join(","), prompt, hint, solution, [expr], [answer], {
      base: base, M: M, x: x, T: T, L: L, R: R, answer: answer
    });
  }

  function exLogEq() {
    return exLogEqFrom(null);
  }

  var VALS = {
    "0": { latex: "0", sin: [0, 12], cos: [6, 18] },
    "1/2": { latex: "\\dfrac{1}{2}", sin: [2, 10], cos: [4, 20] },
    "-1/2": { latex: "-\\dfrac{1}{2}", sin: [14, 22], cos: [8, 16] },
    "s2": { latex: "\\dfrac{\\sqrt{2}}{2}", sin: [3, 9], cos: [3, 21] },
    "-s2": { latex: "-\\dfrac{\\sqrt{2}}{2}", sin: [15, 21], cos: [9, 15] },
    "s3": { latex: "\\dfrac{\\sqrt{3}}{2}", sin: [4, 8], cos: [2, 22] },
    "-s3": { latex: "-\\dfrac{\\sqrt{3}}{2}", sin: [16, 20], cos: [10, 14] },
    "1": { latex: "1", sin: [6], cos: [0] },
    "-1": { latex: "-1", sin: [18], cos: [12] }
  };

  function unitAngles(list) {
    var out = [];
    var i;
    var sorted = list.slice().sort(function (a, b) { return a - b; });
    for (i = 0; i < sorted.length; i++) {
      if (i === 0 || sorted[i] !== sorted[i - 1]) {
        out.push("x=" + piTimes(sorted[i], 12));
      }
    }
    return out;
  }

  function linearTrigEq(name, id) {
    var fn = "\\" + name + " x";
    if (id === "0") return fn + "=0";
    if (id === "1/2") return "2" + fn + "-1=0";
    if (id === "-1/2") return "2" + fn + "+1=0";
    if (id === "1") return fn + "-1=0";
    if (id === "-1") return fn + "+1=0";
    return fn + "=" + VALS[id].latex;
  }

  function trDegreesFrom(spec) {
    var options = [];
    var d;
    for (d = -180; d <= 360; d += 15) {
      if (d !== 0) options.push(d);
    }
    var deg = spec ? spec.deg : choice(options);
    var rad = piTimes(deg, 180);
    var answer = deg + "^{\\circ}";
    var prompt = "Convert " + tex(rad) + " to degrees.";
    var hint = para("Multiply by " + tex("\\dfrac{180}{\\pi}") + ". The " + tex("\\pi") + " cancels, and the remaining fraction reduces.");
    var solution = para(tex(rad + "\\cdot\\dfrac{180}{\\pi}=" + answer) + ".") + answerPara([answer]);
    return pack(String(deg), prompt, hint, solution, [rad], [answer], { deg: deg, answer: answer });
  }

  function trDegrees() {
    return trDegreesFrom(null);
  }

  function trCotermFrom(spec) {
    var k = spec ? spec.k : randInt(-36, 48);
    if (!spec && k >= 0 && k < 24) {
      k += 24;
    }
    var reduced = ((k % 24) + 24) % 24;
    var mod = reduced % 12;
    var dist = Math.min(mod, 12 - mod);
    var given = piTimes(k, 12);
    var coterm = piTimes(reduced, 12);
    var ref = piTimes(dist, 12);
    var a1 = coterm;
    var a2 = ref;
    var prompt = "For " + tex(given) + ", find a coterminal angle in " + tex("[0,2\\pi)") + " and its reference angle.";
    var hint = para("Add or subtract " + tex("2\\pi") + " until the angle lands in " + tex("[0,2\\pi)") + ". The reference angle is the acute angle between that side and the " + tex("x") + "-axis.");
    var solution = para(
      tex(given) + " is coterminal with " + tex(coterm) + ".",
      "The reference angle is " + tex(ref) + "."
    ) + answerPara([a1, a2]);
    return pack(String(k), prompt, hint, solution, [given], [a1, a2], {
      k: k, reduced: reduced, dist: dist, answer: coterm
    });
  }

  function trCoterm() {
    return trCotermFrom(null);
  }

  var UNIT_PARTS = {
    "0": { sign: 1, n: 0, d: 1, sq: 1 },
    "1": { sign: 1, n: 1, d: 1, sq: 1 },
    "-1": { sign: -1, n: 1, d: 1, sq: 1 },
    "\\dfrac{1}{2}": { sign: 1, n: 1, d: 2, sq: 1 },
    "-\\dfrac{1}{2}": { sign: -1, n: 1, d: 2, sq: 1 },
    "\\dfrac{\\sqrt{2}}{2}": { sign: 1, n: 1, d: 2, sq: 2 },
    "-\\dfrac{\\sqrt{2}}{2}": { sign: -1, n: 1, d: 2, sq: 2 },
    "\\dfrac{\\sqrt{3}}{2}": { sign: 1, n: 1, d: 2, sq: 3 },
    "-\\dfrac{\\sqrt{3}}{2}": { sign: -1, n: 1, d: 2, sq: 3 }
  };

  function unitQuotient(a, b) {
    if (!b || b.n === 0) return null;
    if (a.n === 0) return "0";
    var sign = a.sign * b.sign;
    var num = a.n * b.d;
    var den = a.d * b.n;
    var sqN = a.sq;
    var sqD = b.sq;
    var g;
    if (sqN === sqD) {
      sqN = 1;
      sqD = 1;
    }
    g = gcd(num, den);
    num /= g;
    den /= g;
    if (sqD > 1) {
      sqN = sqN * sqD;
      den = den * sqD;
      g = gcd(num, den);
      num /= g;
      den /= g;
    }
    var core;
    if (sqN === 1) {
      core = den === 1 ? String(num) : "\\dfrac{" + num + "}{" + den + "}";
    } else if (den === 1 && num === 1) {
      core = "\\sqrt{" + sqN + "}";
    } else if (den === 1) {
      core = num + "\\sqrt{" + sqN + "}";
    } else if (num === 1) {
      core = "\\dfrac{\\sqrt{" + sqN + "}}{" + den + "}";
    } else {
      core = "\\dfrac{" + num + "\\sqrt{" + sqN + "}}{" + den + "}";
    }
    return sign < 0 ? "-" + core : core;
  }

  function trOtherFrom(spec) {
    var row = spec ? EXACT[spec.index] : choice(EXACT);
    var sinP = UNIT_PARTS[row.sin];
    var cosP = UNIT_PARTS[row.cos];
    var one = { sign: 1, n: 1, d: 1, sq: 1 };
    var bank = [
      { name: "tan", latex: unitQuotient(sinP, cosP) },
      { name: "sec", latex: unitQuotient(one, cosP) },
      { name: "csc", latex: unitQuotient(one, sinP) },
      { name: "cot", latex: unitQuotient(cosP, sinP) }
    ];
    var defined = [];
    var i;
    for (i = 0; i < bank.length; i++) {
      if (bank[i].latex !== null) defined.push(bank[i]);
    }
    var first = spec ? defined[spec.i % defined.length] : choice(defined);
    var second = spec ? defined[(spec.i + 1) % defined.length] : choice(defined);
    var guard = 0;
    while (second.name === first.name && guard < 8) {
      second = defined[(defined.indexOf(first) + 1 + guard) % defined.length];
      guard += 1;
    }
    var angle = row.num === 0 ? "0" : piTimes(row.num, row.den);
    var e1 = "\\" + first.name + (angle === "0" ? " 0" : angle);
    var e2 = "\\" + second.name + (angle === "0" ? " 0" : angle);
    var prompt = "Give the exact values of " + tex(e1) + " and " + tex(e2) + ".";
    var hint = para("Start from sine and cosine on the unit circle, then use the quotient and reciprocal definitions. Watch the signs in that quadrant.");
    var solution = para(tex(e1 + "=" + first.latex) + " and " + tex(e2 + "=" + second.latex) + ".") + answerPara([first.latex, second.latex]);
    return pack(first.name + "," + second.name + "," + row.num + "/" + row.den, prompt, hint, solution, [e1, e2], [first.latex, second.latex], {
      num: row.num, den: row.den, f1: first.name, f2: second.name, a1: first.latex, a2: second.latex
    });
  }

  function trOther() {
    return trOtherFrom(null);
  }

  function signedFrac(sign, num, den) {
    var g = gcd(num, den);
    num /= g;
    den /= g;
    var body = den === 1 ? String(num) : "\\dfrac{" + num + "}{" + den + "}";
    return sign < 0 ? "-" + body : body;
  }

  function trTriangleFrom(spec) {
    var triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
    var trip = spec ? triples[spec.t] : choice(triples);
    var quad = spec ? spec.quad : randInt(1, 4);
    var given = spec ? spec.given : choice(["sin", "cos"]);
    var opp = trip[0];
    var adj = trip[1];
    var hyp = trip[2];
    var sSign = quad === 1 || quad === 2 ? 1 : -1;
    var cSign = quad === 1 || quad === 4 ? 1 : -1;
    var tSign = sSign * cSign;
    var sinV = signedFrac(sSign, opp, hyp);
    var cosV = signedFrac(cSign, adj, hyp);
    var tanV = signedFrac(tSign, opp, adj);
    var cscV = signedFrac(sSign, hyp, opp);
    var secV = signedFrac(cSign, hyp, adj);
    var cotV = signedFrac(tSign, adj, opp);
    var givenTex = given === "sin" ? sinV : cosV;
    var answers = given === "sin" ? [cosV, tanV, secV, cscV, cotV] : [sinV, tanV, secV, cscV, cotV];
    var names = given === "sin" ? ["\\cos\\theta", "\\tan\\theta", "\\sec\\theta", "\\csc\\theta", "\\cot\\theta"] : ["\\sin\\theta", "\\tan\\theta", "\\sec\\theta", "\\csc\\theta", "\\cot\\theta"];
    var prompt = "Suppose " + tex((given === "sin" ? "\\sin\\theta" : "\\cos\\theta") + "=" + givenTex) + " and " + tex("\\theta") + " is in quadrant " + ["I", "II", "III", "IV"][quad - 1] + ". Find the other five trigonometric values.";
    var hint = para("Draw a right triangle with the given ratio, find the third side with the Pythagorean theorem, then attach signs with ASTC.");
    var lines = [];
    var i;
    for (i = 0; i < names.length; i++) {
      lines.push(tex(names[i] + "=" + answers[i]));
    }
    var solution = para(
      "The third side is " + (given === "sin" ? adj : opp) + ", because " + tex(opp + "^{2}+" + adj + "^{2}=" + hyp + "^{2}") + ".",
      "Signs in quadrant " + ["I", "II", "III", "IV"][quad - 1] + " give " + lines.join(", ") + "."
    ) + answerPara(answers);
    return pack([trip.join(":"), quad, given].join(","), prompt, hint, solution, [givenTex], answers, {
      opp: opp, adj: adj, hyp: hyp, quad: quad, given: given, sin: sinV, cos: cosV, tan: tanV
    });
  }

  function trTriangle() {
    return trTriangleFrom(null);
  }

  function cosMultiple(mult) {
    if (mult === 1) return "\\cos x";
    return "\\cos(" + mult + "x)";
  }

  function trDoubleFrom(spec) {
    var mode = spec ? spec.mode : choice(["numeric", "power"]);
    if (mode === "power") {
      var n = spec ? spec.n : randInt(1, 4);
      var which = spec ? spec.which : choice(["sin", "cos"]);
      var expr = which === "sin" ? "\\sin^{2}(" + (n === 1 ? "x" : n + "x") + ")" : "\\cos^{2}(" + (n === 1 ? "x" : n + "x") + ")";
      if (n === 1) {
        expr = which === "sin" ? "\\sin^{2}x" : "\\cos^{2}x";
      }
      var answer = which === "sin"
        ? "\\dfrac{1-" + cosMultiple(2 * n) + "}{2}"
        : "\\dfrac{1+" + cosMultiple(2 * n) + "}{2}";
      var prompt = "Rewrite " + tex(expr) + " with a power-reduction identity.";
      var hint = para("The power-reduction identities come from the double-angle formula for cosine. The angle doubles.");
      var solution = para(tex(expr + "=" + answer) + ".") + answerPara([answer]);
      return pack("power," + which + "," + n, prompt, hint, solution, [expr], [answer], {
        mode: mode, which: which, n: n, answer: answer
      });
    }
    var triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
    var trip = spec ? triples[spec.t] : choice(triples);
    var sSign = spec ? spec.sSign : choice([1, -1]);
    var cSign = spec ? spec.cSign : choice([1, -1]);
    var sinV = signedFrac(sSign, trip[0], trip[2]);
    var cosV = signedFrac(cSign, trip[1], trip[2]);
    var value = 2 * sSign * cSign * trip[0] * trip[1];
    var answer = signedFrac(value < 0 ? -1 : 1, Math.abs(value), trip[2] * trip[2]);
    var prompt = "If " + tex("\\sin\\theta=" + sinV) + " and " + tex("\\cos\\theta=" + cosV) + ", find " + tex("\\sin(2\\theta)") + ".";
    var hint = para("Use " + tex("\\sin(2\\theta)=2\\sin\\theta\\cos\\theta") + ".");
    var solution = para(tex("\\sin(2\\theta)=2\\left(" + sinV + "\\right)\\left(" + cosV + "\\right)=" + answer) + ".") + answerPara([answer]);
    return pack(["num", trip[0], sSign, cSign].join(","), prompt, hint, solution, [sinV, cosV], [answer], {
      mode: "numeric", opp: trip[0], adj: trip[1], hyp: trip[2], sSign: sSign, cSign: cSign, answer: answer
    });
  }

  function trDouble() {
    return trDoubleFrom(null);
  }

  function trSincosFrom(spec) {
    var bank = [
      {
        id: "tan-cos",
        expr: "\\tan\\theta\\cos\\theta",
        answer: "\\sin\\theta",
        step: "\\tan\\theta\\cos\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}\\cdot\\cos\\theta=\\sin\\theta"
      },
      {
        id: "sin-cot",
        expr: "\\sin\\theta\\cot\\theta",
        answer: "\\cos\\theta",
        step: "\\sin\\theta\\cot\\theta=\\sin\\theta\\cdot\\dfrac{\\cos\\theta}{\\sin\\theta}=\\cos\\theta"
      },
      {
        id: "sec-sin",
        expr: "\\sec\\theta\\sin\\theta",
        answer: "\\tan\\theta",
        step: "\\sec\\theta\\sin\\theta=\\dfrac{1}{\\cos\\theta}\\cdot\\sin\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}=\\tan\\theta"
      },
      {
        id: "csc-sec",
        expr: "\\dfrac{\\csc\\theta}{\\sec\\theta}",
        answer: "\\cot\\theta",
        step: "\\dfrac{\\csc\\theta}{\\sec\\theta}=\\dfrac{1/\\sin\\theta}{1/\\cos\\theta}=\\dfrac{\\cos\\theta}{\\sin\\theta}=\\cot\\theta"
      },
      {
        id: "cos-tan",
        expr: "\\cos\\theta\\tan\\theta",
        answer: "\\sin\\theta",
        step: "\\cos\\theta\\tan\\theta=\\cos\\theta\\cdot\\dfrac{\\sin\\theta}{\\cos\\theta}=\\sin\\theta"
      },
      {
        id: "sec-over-tan",
        expr: "\\dfrac{\\sec\\theta}{\\tan\\theta}",
        answer: "\\csc\\theta",
        step: "\\dfrac{\\sec\\theta}{\\tan\\theta}=\\dfrac{1/\\cos\\theta}{\\sin\\theta/\\cos\\theta}=\\dfrac{1}{\\sin\\theta}=\\csc\\theta"
      }
    ];
    var item = spec ? bank[spec.index] : choice(bank);
    var prompt = "Simplify " + tex(item.expr) + " by rewriting it in terms of " + tex("\\sin\\theta") + " and " + tex("\\cos\\theta") + ".";
    var hint = para("Replace tangent, cotangent, secant, and cosecant. Then cancel a common factor.");
    var solution = para(tex(item.step) + ", wherever the original expression is defined.") + answerPara([item.answer]);
    return pack(item.id, prompt, hint, solution, [item.expr], [item.answer], { id: item.id, answer: item.answer });
  }

  function trSincos() {
    return trSincosFrom(null);
  }

  function trLinearFrom(spec) {
    var name = spec ? spec.name : choice(["sin", "cos"]);
    var ids = ["0", "1/2", "-1/2", "s2", "-s2", "s3", "-s3", "1", "-1"];
    var id = spec ? spec.id : choice(ids);
    var expr = linearTrigEq(name, id);
    var answers = unitAngles(VALS[id][name]);
    var prompt = "Solve " + tex(expr) + " for " + tex("x") + " in " + tex("[0,2\\pi)") + ".";
    var hint = para("Isolate the trigonometric function, find the reference angle, and place a solution in every quadrant where the sign matches.");
    var solution = para(
      "The equation says " + tex("\\" + name + " x=" + VALS[id].latex) + ".",
      "On " + tex("[0,2\\pi)") + " the solutions are " + answers.map(function (item) { return tex(item); }).join(" and ") + "."
    ) + answerPara(answers);
    return pack(name + "," + id, prompt, hint, solution, [expr], answers, { name: name, id: id, answers: answers });
  }

  function trLinear() {
    return trLinearFrom(null);
  }

  function trQuadFrom(spec) {
    var roots = [
      { n: -1, d: 1, id: "-1" },
      { n: -1, d: 2, id: "-1/2" },
      { n: 0, d: 1, id: "0" },
      { n: 1, d: 2, id: "1/2" },
      { n: 1, d: 1, id: "1" }
    ];
    var r1 = spec ? roots[spec.i] : choice(roots);
    var r2 = spec ? roots[spec.j] : choice(roots);
    var name = spec ? spec.name : choice(["sin", "cos"]);
    if (r1.n / r1.d > r2.n / r2.d) {
      var swapRoot = r1;
      r1 = r2;
      r2 = swapRoot;
    }
    var A = r1.d * r2.d;
    var B = -(r1.d * r2.n + r2.d * r1.n);
    var C = r1.n * r2.n;
    var g = gcdList([A, B, C]);
    A /= g;
    B /= g;
    C /= g;
    var expr = joinSigned([
      { coef: A, body: "\\" + name + "^{2}x" },
      { coef: B, body: "\\" + name + " x" },
      { coef: C, body: "" }
    ]) + "=0";
    var angles = VALS[r1.id][name].concat(VALS[r2.id][name]);
    var answers = unitAngles(angles);
    var prompt = "Solve " + tex(expr) + " for " + tex("x") + " in " + tex("[0,2\\pi)") + ".";
    var hint = para("Factor the quadratic in " + tex("\\" + name + " x") + ", set each factor equal to zero, and list every solution on one full turn.");
    var solution = para(
      "The solutions of the factored equation are " + tex("\\" + name + " x=" + VALS[r1.id].latex) + " and " + tex("\\" + name + " x=" + VALS[r2.id].latex) + ".",
      "On " + tex("[0,2\\pi)") + ": " + answers.map(function (item) { return tex(item); }).join(", ") + "."
    ) + answerPara(answers);
    return pack([name, r1.id, r2.id].join(","), prompt, hint, solution, [expr], answers, {
      name: name, id1: r1.id, id2: r2.id, answers: answers
    });
  }

  function trQuad() {
    return trQuadFrom(null);
  }

  function trMultiFrom(spec) {
    var name = spec ? spec.name : choice(["sin", "cos"]);
    var n = spec ? spec.n : choice([2, 3]);
    var ids = ["0", "1/2", "-1/2", "s2", "-s2", "s3", "-s3", "1", "-1"];
    var id = spec ? spec.id : choice(ids);
    var expr = "\\" + name + "(" + n + "x)=" + VALS[id].latex;
    var hits = [];
    var k, i, h;
    for (k = 0; k < n; k++) {
      for (i = 0; i < VALS[id][name].length; i++) {
        h = VALS[id][name][i] + 24 * k;
        if (h < 24 * n) hits.push(h);
      }
    }
    hits.sort(function (a, b) { return a - b; });
    var answers = [];
    for (i = 0; i < hits.length; i++) {
      if (i === 0 || hits[i] !== hits[i - 1]) {
        answers.push("x=" + piTimes(hits[i], 12 * n));
      }
    }
    var prompt = "Solve " + tex(expr) + " for " + tex("x") + " in " + tex("[0,2\\pi)") + ".";
    var hint = para("Set " + tex(n + "x") + " equal to a general solution, then divide by " + n + ". Because the angle is multiplied, there are more than two solutions on " + tex("[0,2\\pi)") + ".");
    var solution = para(
      "The solutions for the inside angle, scaled back by " + n + ", are " + answers.map(function (item) { return tex(item); }).join(", ") + "."
    ) + answerPara(answers);
    return pack([name, n, id].join(","), prompt, hint, solution, [expr], answers, {
      name: name, n: n, id: id, answers: answers
    });
  }

  function trMulti() {
    return trMultiFrom(null);
  }

  function trInvEvalFrom(spec) {
    var bank = [
      { expr: "\\arcsin\\left(-\\dfrac{1}{2}\\right)", answer: "-\\dfrac{\\pi}{6}", value: -Math.PI / 6 },
      { expr: "\\arcsin\\dfrac{\\sqrt{3}}{2}", answer: "\\dfrac{\\pi}{3}", value: Math.PI / 3 },
      { expr: "\\arcsin(-1)", answer: "-\\dfrac{\\pi}{2}", value: -Math.PI / 2 },
      { expr: "\\arccos\\left(-\\dfrac{1}{2}\\right)", answer: "\\dfrac{2\\pi}{3}", value: 2 * Math.PI / 3 },
      { expr: "\\arccos\\dfrac{\\sqrt{2}}{2}", answer: "\\dfrac{\\pi}{4}", value: Math.PI / 4 },
      { expr: "\\arccos(-1)", answer: "\\pi", value: Math.PI },
      { expr: "\\arctan(-1)", answer: "-\\dfrac{\\pi}{4}", value: -Math.PI / 4 },
      { expr: "\\arctan\\sqrt{3}", answer: "\\dfrac{\\pi}{3}", value: Math.PI / 3 },
      { expr: "\\arctan\\left(-\\sqrt{3}\\right)", answer: "-\\dfrac{\\pi}{3}", value: -Math.PI / 3 },
      { expr: "\\arcsin 0", answer: "0", value: 0 },
      { expr: "\\arccos 0", answer: "\\dfrac{\\pi}{2}", value: Math.PI / 2 },
      { expr: "\\arctan 0", answer: "0", value: 0 }
    ];
    var item = spec ? bank[spec.index] : choice(bank);
    var prompt = "Evaluate " + tex(item.expr) + " exactly.";
    var hint = para("Use the principal range. Arcsine and arctangent may be negative. Arccosine is never negative.");
    var solution = para(tex(item.expr + "=" + item.answer) + ", which lies in the principal range.") + answerPara([item.answer]);
    return pack(item.expr, prompt, hint, solution, [item.expr], [item.answer], { value: item.value, answer: item.answer });
  }

  function trInvEval() {
    return trInvEvalFrom(null);
  }

  function trInvCompFrom(spec) {
    var triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [4, 3, 5]];
    var trip = spec ? triples[spec.t] : choice(triples);
    var sign = spec ? spec.sign : choice([1, -1]);
    var kind = spec ? spec.kind : choice(["sin-arccos", "cos-arcsin", "tan-arcsin", "tan-arccos"]);
    var a = sign * trip[0];
    var other = trip[1];
    var b = trip[2];
    var ratio = signedFrac(sign, trip[0], b);
    var answer;
    var expr;
    if (kind === "sin-arccos") {
      expr = "\\sin\\left(\\arccos" + ratio + "\\right)";
      answer = signedFrac(1, other, b);
    } else if (kind === "cos-arcsin") {
      expr = "\\cos\\left(\\arcsin" + ratio + "\\right)";
      answer = signedFrac(1, other, b);
    } else if (kind === "tan-arcsin") {
      expr = "\\tan\\left(\\arcsin" + ratio + "\\right)";
      answer = signedFrac(sign, trip[0], other);
    } else {
      expr = "\\tan\\left(\\arccos" + ratio + "\\right)";
      answer = signedFrac(sign, other, trip[0]);
    }
    var prompt = "Evaluate " + tex(expr) + " exactly.";
    var hint = para("Draw a right triangle for the inverse function. Use its range to decide the sign, then read the requested ratio.");
    var solution = para(
      "The missing side is " + other + ".",
      kind.indexOf("arccos") !== -1
        ? "Arccosine returns an angle in " + tex("[0,\\pi]") + ", so sine is nonnegative."
        : "Arcsine returns an angle in " + tex("[-\\pi/2,\\pi/2]") + ", so cosine is nonnegative.",
      tex(expr + "=" + answer) + "."
    ) + answerPara([answer]);
    return pack([kind, a, b].join(","), prompt, hint, solution, [expr], [answer], {
      kind: kind, a: a, other: other, b: b, answer: answer
    });
  }

  function trInvComp() {
    return trInvCompFrom(null);
  }

  function reduceSigned(n, d) {
    if (d < 0) {
      n = -n;
      d = -d;
    }
    var g = gcd(n, d);
    return [n / g, d / g];
  }

  function trPhaseFrom(spec) {
    var A = spec ? spec.A : randInt(1, 3);
    var B = spec ? spec.B : randInt(1, 4);
    var cNum = spec ? spec.cNum : nonzero(-3, 3);
    var cDen = spec ? spec.cDen : choice([1, 2, 3, 4, 6]);
    var D = spec ? spec.D : nonzero(-4, 4);
    var cR = reduceSigned(cNum, cDen);
    cNum = cR[0];
    cDen = cR[1];
    var phi = reduceSigned(B * cNum, cDen);
    var bx = B === 1 ? "x" : B + "x";
    var arg = phi[0] > 0 ? bx + "-" + piTimes(phi[0], phi[1]) : bx + "+" + piTimes(-phi[0], phi[1]);
    var eq = (A === 1 ? "" : String(A)) + "\\sin(" + arg + ")" + (D > 0 ? "+" + D : "-" + (-D));
    var phaseWord = cNum > 0 ? "right" : "left";
    var vertWord = D > 0 ? "up" : "down";
    var phase = "\\text{" + phaseWord + " }" + piTimes(Math.abs(cNum), cDen);
    var vertical = "\\text{" + vertWord + " }" + Math.abs(D);
    var prompt = "For " + tex("y=" + eq) + ", state the phase shift and the vertical shift.";
    var hint = para("Factor the coefficient of " + tex("x") + " out of the argument before you read the phase shift. The constant added outside is the vertical shift.");
    var solution = para(
      tex("y=" + eq + "=" + (A === 1 ? "" : A) + "\\sin\\left(" + (B === 1 ? "x" : B + "\\left(x") + (cNum > 0 ? "-" : "+") + piTimes(Math.abs(cNum), cDen) + (B === 1 ? "" : "\\right)") + "\\right)" + (D > 0 ? "+" + D : "-" + (-D))) + ".",
      "The phase shift is " + phaseWord + " " + tex(piTimes(Math.abs(cNum), cDen)) + ", and the vertical shift is " + vertWord + " " + Math.abs(D) + "."
    ) + answerPara([phase, vertical]);
    return pack([A, B, cNum, cDen, D].join(","), prompt, hint, solution, [eq], [phase, vertical], {
      A: A, B: B, cNum: cNum, cDen: cDen, D: D, phase: phase, vertical: vertical
    });
  }

  function trPhase() {
    return trPhaseFrom(null);
  }

  function trAsymFrom(spec) {
    var name = spec ? spec.name : choice(["tan", "sec"]);
    var B = spec ? spec.B : randInt(1, 4);
    var answers = [];
    var odd;
    for (odd = 1; odd < 4 * B; odd += 2) {
      answers.push("x=" + piTimes(odd, 2 * B));
    }
    var wave = B === 1 ? "\\" + name + " x" : "\\" + name + "(" + B + "x)";
    var prompt = "List the vertical asymptotes of " + tex("y=" + wave) + " on " + tex("[0,2\\pi)") + ".";
    var hint = para(name === "tan"
      ? "Tangent has a vertical asymptote where cosine is zero."
      : "Secant has a vertical asymptote where cosine is zero.");
    var solution = para(
      tex("\\cos(" + (B === 1 ? "x" : B + "x") + ")=0") + " when " + tex((B === 1 ? "x" : B + "x") + "=\\dfrac{\\pi}{2}+k\\pi") + ".",
      "On " + tex("[0,2\\pi)") + " that gives " + answers.map(function (item) { return tex(item); }).join(", ") + "."
    ) + answerPara(answers);
    return pack(name + "," + B, prompt, hint, solution, [wave], answers, { name: name, B: B, answers: answers });
  }

  function trAsym() {
    return trAsymFrom(null);
  }

  function lnTwoFrom(spec) {
    var x1 = spec ? spec.x1 : randInt(-5, 4);
    var y1 = spec ? spec.y1 : randInt(-5, 5);
    var x2 = spec ? spec.x2 : randInt(x1 + 1, x1 + 6);
    var y2 = spec ? spec.y2 : randInt(-5, 6);
    if (!spec && y2 === y1 && x2 === x1) {
      y2 = y1 + 1;
    }
    var eq = pointSlopeFrac(x1, y1, y2 - y1, x2 - x1);
    var prompt = "Write the line through " + tex("(" + x1 + "," + y1 + ")") + " and " + tex("(" + x2 + "," + y2 + ")") + " in point-slope form.";
    var hint = para("Compute the slope from the two points first, reduce the fraction, then use either point in point-slope form.");
    var solution = para(
      "Slope " + tex(fracLatex(y2 - y1, x2 - x1)) + ".",
      "Using " + tex("(" + x1 + "," + y1 + ")") + " gives " + tex(eq) + "."
    ) + answerPara([eq]);
    return pack([x1, y1, x2, y2].join(","), prompt, hint, solution, ["(" + x1 + "," + y1 + ")"], [eq], {
      x1: x1, y1: y1, x2: x2, y2: y2, answer: eq
    });
  }

  function lnTwo() {
    return lnTwoFrom(null);
  }

  function lnNormalFrom(spec) {
    var m = spec ? spec.m : nonzero(-5, 5);
    var k = spec ? spec.k : randInt(-5, 5);
    var x1 = spec ? spec.x1 : randInt(-4, 4);
    var y1 = spec ? spec.y1 : nonzero(-5, 5);
    var line = "y=" + poly([m, k], "x");
    var parallel = pointSlopeLatex(x1, y1, m);
    var perp = pointSlopeFrac(x1, y1, -1, m);
    var prompt = "The line " + tex(line) + " passes near the point " + tex("(" + x1 + "," + y1 + ")") + ". Write the parallel line and the perpendicular line through that point, in point-slope form.";
    var hint = para("Parallel lines share a slope. Perpendicular lines have slopes that are negative reciprocals. Then use the given point.");
    var solution = para(
      "The given slope is " + tex(String(m)) + ", so the parallel line is " + tex(parallel) + ".",
      "The perpendicular slope is " + tex(fracLatex(-1, m)) + ", so that line is " + tex(perp) + "."
    ) + answerPara([parallel, perp]);
    return pack([m, k, x1, y1].join(","), prompt, hint, solution, [line], [parallel, perp], {
      m: m, k: k, x1: x1, y1: y1, parallel: parallel, perp: perp
    });
  }

  function lnNormal() {
    return lnNormalFrom(null);
  }

  function lnSecantFrom(spec) {
    var a = spec ? spec.a : choice([-2, -1, 1, 2, 3]);
    var r = spec ? spec.r : randInt(-2, 2);
    var s = spec ? spec.s : randInt(r + 1, r + 4);
    var fx = a === 1 ? "x^{2}" : a === -1 ? "-x^{2}" : a + "x^{2}";
    var yr = a * r * r;
    var slope = a * (r + s);
    var eq = pointSlopeLatex(r, yr, slope);
    var prompt = "Let " + tex("f(x)=" + fx) + ". Write the secant line through " + tex("(" + r + ",f(" + r + "))") + " and " + tex("(" + s + ",f(" + s + "))") + " in point-slope form.";
    var hint = para("The slope of the secant line is the average rate of change. For " + tex("x^{2}") + ", that slope is the sum of the x-values, scaled by the leading coefficient.");
    var solution = para(
      tex("f(" + r + ")=" + yr) + " and " + tex("f(" + s + ")=" + (a * s * s)) + ", so the slope is " + tex(String(slope)) + ".",
      "The secant line is " + tex(eq) + "."
    ) + answerPara([eq]);
    return pack([a, r, s].join(","), prompt, hint, solution, [fx], [eq], {
      a: a, r: r, s: s, slope: slope, answer: eq
    });
  }

  function lnSecant() {
    return lnSecantFrom(null);
  }

  function lnWordFrom(spec) {
    var a = spec ? spec.a : choice([1, 2, 3]);
    var b = spec ? spec.b : randInt(-4, 4);
    var t1 = spec ? spec.t1 : randInt(0, 3);
    var t2 = spec ? spec.t2 : randInt(t1 + 1, t1 + 5);
    var s1 = a * t1 * t1 + b * t1;
    var s2 = a * t2 * t2 + b * t2;
    var expr = poly([a, b, 0], "t");
    var rate = fracLatex(s2 - s1, t2 - t1);
    var answer = rate + "\\text{ m/s}";
    var prompt = "A particle’s position is " + tex("s(t)=" + expr) + " meters, with " + tex("t") + " in seconds. Find the average velocity from " + tex("t=" + t1) + " to " + tex("t=" + t2) + ".";
    var hint = para("Average velocity is the change in position divided by the change in time. Include the units.");
    var solution = para(
      tex("s(" + t2 + ")=" + s2) + " and " + tex("s(" + t1 + ")=" + s1) + ".",
      tex("\\dfrac{" + (s2 - s1) + "}{" + (t2 - t1) + "}=" + rate) + " meters per second."
    ) + answerPara([answer]);
    return pack([a, b, t1, t2].join(","), prompt, hint, solution, [expr], [answer], {
      a: a, b: b, t1: t1, t2: t2, s1: s1, s2: s2, answer: answer
    });
  }

  function lnWord() {
    return lnWordFrom(null);
  }

  function lnHoleFrom(spec) {
    var mode = spec ? spec.mode : choice(["both", "only"]);
    var h = spec ? spec.h : randInt(-4, 4);
    var r = spec ? spec.r : randInt(-5, 5);
    var v = spec ? spec.v : randInt(-5, 5);
    var guard = 0;
    if (!spec) {
      while ((r === h || (mode === "both" && (v === h || v === r))) && guard < 20) {
        r = randInt(-5, 5);
        v = randInt(-5, 5);
        guard += 1;
      }
    }
    var num = poly([1, -(h + r), h * r], "x");
    var expr;
    var answers;
    var solution;
    if (mode === "only") {
      var den = xPlus(-h);
      expr = "\\dfrac{" + num + "}{" + den + "}";
      var y = h - r;
      answers = ["x=" + h, "y=" + y, "\\text{no vertical asymptote}"];
      solution = para(
        tex(expr + "=\\dfrac{(" + xPlus(-h) + ")(" + xPlus(-r) + ")}{" + xPlus(-h) + "}=" + xPlus(-r)) + " for " + tex("x\\neq " + h) + ".",
        "The canceled factor is a hole at " + tex("x=" + h) + " with height " + tex(String(y)) + ". Nothing remains in the denominator, so there is no vertical asymptote."
      );
    } else {
      var denB = poly([1, -(h + v), h * v], "x");
      expr = "\\dfrac{" + num + "}{" + denB + "}";
      var yB = fracLatex(h - r, h - v);
      answers = ["\\text{hole }x=" + h, "y=" + yB, "x=" + v];
      solution = para(
        tex(expr + "=\\dfrac{(" + xPlus(-h) + ")(" + xPlus(-r) + ")}{(" + xPlus(-h) + ")(" + xPlus(-v) + ")}") + ".",
        "Cancel " + tex(xPlus(-h)) + ". That is a hole at " + tex("x=" + h) + ", and the simplified function has height " + tex(yB) + " there.",
        "The factor " + tex(xPlus(-v)) + " remains in the denominator, so there is a vertical asymptote at " + tex("x=" + v) + "."
      );
    }
    var prompt = "For " + tex("y=" + expr) + ", identify each hole and each vertical asymptote. For a hole, also give its " + tex("y") + "-value.";
    var hint = para("Factor first. A factor that cancels is a hole. A factor that remains in the denominator is a vertical asymptote.");
    solution += answerPara(answers);
    return pack(mode + "," + h + "," + r + "," + v, prompt, hint, solution, [expr], answers, {
      mode: mode, h: h, r: r, v: v, answers: answers
    });
  }

  function lnHole() {
    return lnHoleFrom(null);
  }

  function lnRadEndFrom(spec) {
    var p = spec ? spec.p : randInt(1, 6);
    var r = spec ? spec.r : nonzero(-6, 6);
    var q = spec ? spec.q : randInt(1, 9);
    var s = spec ? spec.s : randInt(-6, 6);
    var inside = (p === 1 ? "x^{2}" : (p * p) + "x^{2}") + "+" + q;
    var den = poly([r, s], "x");
    var expr = "\\dfrac{\\sqrt{" + inside + "}}{" + den + "}";
    var answer = fracLatex(p, r);
    var prompt = "Evaluate " + tex("\\lim_{x\\to\\infty}" + expr) + ".";
    var hint = para("For a positive large " + tex("x") + ", factor " + tex("x^{2}") + " out of the square root. Then " + tex("\\sqrt{x^{2}}=x") + ", not " + tex("|x|") + " with a minus, because " + tex("x") + " is positive.");
    var solution = para(
      "Divide the numerator and denominator by " + tex("x") + ": " + tex("\\dfrac{\\sqrt{" + (p === 1 ? "1" : String(p * p)) + "+\\dfrac{" + q + "}{x^{2}}}" + "}{" + (r === 1 ? "" : r === -1 ? "-" : String(r)) + "+\\dfrac{" + s + "}{x}}") + ".",
      "As " + tex("x\\to\\infty") + ", this approaches " + tex(answer) + "."
    ) + answerPara([answer]);
    return pack([p, r, q, s].join(","), prompt, hint, solution, [expr], [answer], {
      p: p, r: r, q: q, s: s, answer: answer
    });
  }

  function lnRadEnd() {
    return lnRadEndFrom(null);
  }

  var PRESETS = {
    "alg-gcf": function () { return algGcfFrom({ mode: "poly", g: 3, k: 1, a: 2, b: -3, c: 4 }); },
    "alg-diffsq": function () { return algDiffSqFrom({ g: 2, a: 3, b: 5 }); },
    "alg-ac": function () { return algAcFrom({ m: 2, p: 1, n: 1, q: -4 }); },
    "alg-group": function () { return algGroupFrom({ m: 1, p: 2, q: 5 }); },
    "alg-usub": function () { return algUsubFrom({ mode: "pos", p: 2, q: 3 }); },
    "alg-rat-add": function () { return algRatAddFrom({ op: "add", A: 2, B: 1, p: -3, q: 2 }); },
    "alg-rat-mul": function () { return algRatMulFrom({ op: "mul", roots: [2, -3, 4, -1] }); },
    "alg-cfrac-single": function () { return algCfracSingleFrom({ k: 1, a: 3, p: 0 }); },
    "alg-cfrac-bin": function () { return algCfracBinFrom({ mode: "dq", k: 1, p: 0 }); },
    "alg-rewrite": function () { return algRewriteFrom({ mode: "over-root", k: 3, n: 2, m: 1 }); },
    "alg-lowexp": function () { return algLowExpFrom({ lowNum: -1, A: 1, B: 4 }); },
    "alg-rat-num": function () { return algRatNumFrom({ mode: "shift", a: 4 }); },
    "fn-eval-xh": function () { return fnEvalXhFrom({ b: -3, c: 2 }); },
    "fn-dq-quad": function () { return fnDqQuadFrom({ b: 1, c: -4 }); },
    "fn-dq-sqrt": function () { return fnDqSqrtFrom({ s: 3 }); },
    "fn-dom-rat": function () { return fnDomRatFrom({ a: 4, useTwo: false, numRoot: 1 }); },
    "fn-dom-rad": function () { return fnDomRadFrom({ kind: "den-right", h: -2 }); },
    "fn-reflect": function () { return fnReflectFrom({ kind: "vert", parent: "sqrt", reflect: true, stretch: 2 }); },
    "fn-equation": function () { return fnEquationFrom({ parent: "sqrt", h: 2, k: 1, reflect: true, A: 3 }); },
    "fn-piece": function () { return fnPieceFrom({ m: 2, b: -1, p: 1, q: 1, c: 1 }); },
    "fn-piece-match": function () { return fnPieceMatchFrom({ m: 1, b: 1, p: 1, c: 2, match: false, q: 0 }); },
    "fn-compose-formula": function () { return fnComposeFormulaFrom({ a: 2, b: -1, c: 3 }); },
    "fn-decompose": function () { return fnDecomposeFrom({ mode: "power-quad", n: 3, k: 1 }); },
    "fn-inv-other": function () { return fnInvOtherFrom({ mode: "radical", h: 2, k: 1 }); },
    "fn-inv-check": function () { return fnInvCheckFrom({ a: 3, b: -2 }); },
    "ex-convert": function () { return exConvertFrom({ index: 3, dir: "exp" }); },
    "ex-change": function () { return exChangeFrom({ mode: "exact", item: { base: 4, arg: 8, num: 3, den: 2, prime: 2, a: 2, b: 3 } }); },
    "ex-condense": function () { return exCondenseFrom({ p: 2, q: 1, r: -3 }); },
    "ex-common": function () { return exCommonFrom({ fam: 0, i: 0, j: 1, p: 1, q: 1, r: 1, s: -2 }); },
    "ex-quad": function () { return exQuadFrom({ p: 2, q: 3 }); },
    "ex-log-single": function () { return exLogSingleFrom({ b: 2, k: 3, m: 1, x: 9 }); },
    "ex-log-eq": function () { return exLogEqFrom({ valid: true, M: 3, x: 3, T: 5, base: 3 }); },
    "tr-degrees": function () { return trDegreesFrom({ deg: 150 }); },
    "tr-coterm": function () { return trCotermFrom({ k: 33 }); },
    "tr-other": function () { return trOtherFrom({ index: 3, i: 0 }); },
    "tr-triangle": function () { return trTriangleFrom({ t: 0, quad: 2, given: "sin" }); },
    "tr-double": function () { return trDoubleFrom({ mode: "numeric", t: 0, sSign: 1, cSign: 1 }); },
    "tr-sincos": function () { return trSincosFrom({ index: 5 }); },
    "tr-linear": function () { return trLinearFrom({ name: "cos", id: "1/2" }); },
    "tr-quad": function () { return trQuadFrom({ name: "sin", i: 2, j: 3 }); },
    "tr-multi": function () { return trMultiFrom({ name: "sin", n: 2, id: "s3" }); },
    "tr-inv-eval": function () { return trInvEvalFrom({ index: 0 }); },
    "tr-inv-comp": function () { return trInvCompFrom({ t: 0, sign: 1, kind: "sin-arccos" }); },
    "tr-phase": function () { return trPhaseFrom({ A: 3, B: 2, cNum: 1, cDen: 2, D: -2 }); },
    "tr-asym": function () { return trAsymFrom({ name: "tan", B: 2 }); },
    "ln-two": function () { return lnTwoFrom({ x1: 1, y1: 2, x2: 4, y2: 8 }); },
    "ln-normal": function () { return lnNormalFrom({ m: 2, k: 1, x1: 3, y1: -1 }); },
    "ln-secant": function () { return lnSecantFrom({ a: 1, r: 1, s: 3 }); },
    "ln-word": function () { return lnWordFrom({ a: 1, b: -2, t1: 1, t2: 4 }); },
    "ln-hole": function () { return lnHoleFrom({ mode: "both", h: 1, r: -1, v: 2 }); },
    "ln-rad-end": function () { return lnRadEndFrom({ p: 3, r: 3, q: 4, s: -1 }); }
  };

  function fillDefaults() {
    var id;
    for (id in PRESETS) {
      if (Object.prototype.hasOwnProperty.call(PRESETS, id)) {
        DEFAULTS[id] = PRESETS[id]().key;
      }
    }
  }

  var BUILDERS = {
    "alg-quadratic": algQuadratic,
    "alg-cubes": algCubes,
    "alg-rational": algRational,
    "alg-rationalize": algRationalize,
    "alg-exponents": algExponents,
    "fn-difference": fnDifference,
    "fn-domain": fnDomain,
    "fn-transform": fnTransform,
    "fn-compose": fnCompose,
    "fn-inverse": fnInverse,
    "ex-simplify": exSimplify,
    "ex-expand": exExpand,
    "ex-solve-exp": exSolveExp,
    "ex-solve-log": exSolveLog,
    "ex-eval": exEval,
    "tr-radians": trRadians,
    "tr-exact": trExact,
    "tr-identity": trIdentity,
    "tr-range": trRange,
    "tr-period": trPeriod,
    "ln-point": lnPoint,
    "ln-rate": lnRate,
    "ln-horizontal": lnHorizontal,
    "ln-vertical": lnVertical,
    "ln-end": lnEnd,
    "alg-gcf": algGcf,
    "alg-diffsq": algDiffSq,
    "alg-ac": algAc,
    "alg-group": algGroup,
    "alg-usub": algUsub,
    "alg-rat-add": algRatAdd,
    "alg-rat-mul": algRatMul,
    "alg-cfrac-single": algCfracSingle,
    "alg-cfrac-bin": algCfracBin,
    "alg-rewrite": algRewrite,
    "alg-lowexp": algLowExp,
    "alg-rat-num": algRatNum,
    "fn-eval-xh": fnEvalXh,
    "fn-dq-quad": fnDqQuad,
    "fn-dq-sqrt": fnDqSqrt,
    "fn-dom-rat": fnDomRat,
    "fn-dom-rad": fnDomRad,
    "fn-reflect": fnReflect,
    "fn-equation": fnEquation,
    "fn-piece": fnPiece,
    "fn-piece-match": fnPieceMatch,
    "fn-compose-formula": fnComposeFormula,
    "fn-decompose": fnDecompose,
    "fn-inv-other": fnInvOther,
    "fn-inv-check": fnInvCheck,
    "ex-convert": exConvert,
    "ex-change": exChange,
    "ex-condense": exCondense,
    "ex-common": exCommon,
    "ex-quad": exQuad,
    "ex-log-single": exLogSingle,
    "ex-log-eq": exLogEq,
    "tr-degrees": trDegrees,
    "tr-coterm": trCoterm,
    "tr-other": trOther,
    "tr-triangle": trTriangle,
    "tr-double": trDouble,
    "tr-sincos": trSincos,
    "tr-linear": trLinear,
    "tr-quad": trQuad,
    "tr-multi": trMulti,
    "tr-inv-eval": trInvEval,
    "tr-inv-comp": trInvComp,
    "tr-phase": trPhase,
    "tr-asym": trAsym,
    "ln-two": lnTwo,
    "ln-normal": lnNormal,
    "ln-secant": lnSecant,
    "ln-word": lnWord,
    "ln-hole": lnHole,
    "ln-rad-end": lnRadEnd
  };

  var DEFAULTS = {
    "alg-quadratic": "-5,-4",
    "alg-cubes": "2,3,1",
    "alg-rational": "1,minus",
    "alg-rationalize": "2,5,1,-1",
    "alg-exponents": "1/3,6,-1",
    "fn-difference": "recip,0",
    "fn-domain": "1,5,left",
    "fn-transform": "-2,-3",
    "fn-compose": "1,-4,3",
    "fn-inverse": "frac,4,1",
    "ex-simplify": "5,2",
    "ex-expand": "1,2,1",
    "ex-solve-exp": "number,3,10",
    "ex-solve-log": "2,3,4,2",
    "ex-eval": "4,1",
    "tr-radians": "150",
    "tr-exact": "cos:1/3|sin:3/2",
    "tr-identity": "tan-sum",
    "tr-range": "all",
    "tr-period": "sin,2,1",
    "ln-point": "1,-2,4",
    "ln-rate": "linear,3,-1,0,5",
    "ln-horizontal": "5,3,1,1,3,-2",
    "ln-vertical": "nohole:-3,3:-1",
    "ln-end": "end,1,2,0,2,2,7"
  };

  fillDefaults();

  function generate(id, avoidKey) {
    var build = BUILDERS[id];
    if (!build) {
      throw new Error("Unknown practice generator");
    }
    var variant = build();
    var guard = 0;
    while (variant.key === avoidKey && guard < 40) {
      variant = build();
      guard += 1;
    }
    if (variant.key === avoidKey) {
      throw new Error("Could not build a new variant");
    }
    return variant;
  }

  return {
    generate: generate,
    ids: Object.keys(BUILDERS),
    defaults: DEFAULTS,
    presets: PRESETS
  };
});
