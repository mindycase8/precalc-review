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
    var a = nonzero(-6, 6);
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
    var family = choice(["recip", "quad", "sqrt"]);
    if (family === "recip") {
      var p = randInt(-4, 4);
      var fx = "\\dfrac{1}{" + xPlus(p) + "}";
      var left = xPlus(p);
      var right = p === 0 ? "x+h" : (p > 0 ? "x+h+" + p : "x+h-" + (-p));
      var answer = "-\\dfrac{1}{" + groupFactor(left) + groupFactor(right) + "}";
      var prompt = "Let " + tex("f(x)=" + fx) + ". Simplify " + tex("\\dfrac{f(x+h)-f(x)}{h}") + ".";
      var hint = para(
        "Write " + tex("f(x+h)=\\dfrac{1}{" + right + "}") + ". Combine the difference over the common denominator " +
          tex(groupFactor(left) + groupFactor(right)) + " before you divide by " + tex("h") + "."
      );
      var solution = para(
        tex("\\dfrac{1}{" + right + "}-\\dfrac{1}{" + left + "}=\\dfrac{" + left + "-(" + right + ")}{" + groupFactor(left) + groupFactor(right) + "}=\\dfrac{-h}{" + groupFactor(left) + groupFactor(right) + "}"),
        "Divide by " + tex("h") + ": " + tex("\\dfrac{-h}{h" + groupFactor(left) + groupFactor(right) + "}=" + answer) + ".",
        "Keep " + tex("h\\neq 0") + ", and keep both factors in the denominator nonzero."
      ) + answerPara([answer]);
      return pack("recip," + p, prompt, hint, solution, [fx], [answer], { family: family, p: p });
    }
    if (family === "quad") {
      var b = randInt(-5, 5);
      var c = randInt(-4, 4);
      var fxq = poly([1, b, c], "x");
      var pieces = [{ coef: 2, body: "x" }, { coef: 1, body: "h" }, { coef: b, body: "" }];
      var answerq = "";
      var started = false;
      for (var i = 0; i < pieces.length; i++) {
        if (pieces[i].coef === 0) {
          continue;
        }
        var mag = Math.abs(pieces[i].coef);
        var core = pieces[i].body ? (mag === 1 ? pieces[i].body : mag + pieces[i].body) : String(mag);
        if (!started) {
          answerq += (pieces[i].coef < 0 ? "-" : "") + core;
          started = true;
        } else {
          answerq += (pieces[i].coef < 0 ? "-" : "+") + core;
        }
      }
      var promptq = "Let " + tex("f(x)=" + fxq) + ". Simplify " + tex("\\dfrac{f(x+h)-f(x)}{h}") + ".";
      var hintq = para("Expand " + tex("f(x+h)") + " for " + tex("f(x)=" + fxq) + ", subtract " + tex("f(x)") + ", and cancel the factor " + tex("h") + "." + (c === 0 ? "" : " The constant " + tex(String(c)) + " cancels."));
      var solutionq = para(
        tex("f(x+h)-f(x)=2xh+h^{2}" + (b === 0 ? "" : (b > 0 ? "+" + b + "h" : "-" + (-b) + "h"))),
        "Divide by " + tex("h") + " to get " + tex(answerq) + ", for " + tex("h\\neq 0") + "."
      ) + answerPara([answerq]);
      return pack("quad," + b + "," + c, promptq, hintq, solutionq, [fxq], [answerq], { family: family, b: b, c: c });
    }
    var s = randInt(-4, 4);
    var inside = xPlus(s);
    var insideH = s === 0 ? "x+h" : (s > 0 ? "x+h+" + s : "x+h-" + (-s));
    var fxs = "\\sqrt{" + inside + "}";
    var answers = "\\dfrac{1}{\\sqrt{" + insideH + "}+\\sqrt{" + inside + "}}";
    var prompts = "Let " + tex("f(x)=" + fxs) + ". Simplify " + tex("\\dfrac{f(x+h)-f(x)}{h}") + ".";
    var hints = para("The numerator is a difference of square roots. Multiply by the conjugate " + tex("\\sqrt{" + insideH + "}+\\sqrt{" + inside + "}") + " before you divide by " + tex("h") + ".");
    var solutions = para(
      tex("\\sqrt{" + insideH + "}-\\sqrt{" + inside + "}"),
      "times the conjugate over itself is " + tex("\\dfrac{(" + insideH + ")-(" + inside + ")}{\\sqrt{" + insideH + "}+\\sqrt{" + inside + "}}=\\dfrac{h}{\\sqrt{" + insideH + "}+\\sqrt{" + inside + "}}") + ".",
      "Divide by " + tex("h") + " to get " + tex(answers) + ", for " + tex("h\\neq 0") + " and both roots defined."
    ) + answerPara([answers]);
    return pack("sqrt," + s, prompts, hints, solutions, [fxs], [answers], { family: "sqrt", p: s });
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
    "ln-end": lnEnd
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
    defaults: DEFAULTS
  };
});
