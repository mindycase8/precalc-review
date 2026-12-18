/* Shared behavior for the Pre-Calculus Review site.
   Typesets math, opens hints and solutions, scores the diagnostic
   in memory only, and copies Canvas iframe snippets.
   Nothing is stored, sent, or written to localStorage. */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function embedClass() {
    var framed = false;
    try {
      framed = window.self !== window.top;
    } catch (err) {
      framed = true;
    }
    var query = /(?:^|[?&])embed=1(?:&|$)/.test(window.location.search);
    if (framed || query) {
      document.documentElement.classList.add("is-embedded");
    }
  }

  function typesetMath(root) {
    if (typeof window.renderMathInElement !== "function") {
      return;
    }
    window.renderMathInElement(root || document.body, {
      delimiters: [
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false }
      ],
      throwOnError: false,
      strict: "ignore",
      trust: false
    });
  }

  function initToggles() {
    var buttons = document.querySelectorAll(".toggle[aria-controls]");
    Array.prototype.forEach.call(buttons, function (button) {
      var panel = document.getElementById(button.getAttribute("aria-controls"));
      if (!panel) {
        return;
      }
      button.setAttribute("aria-expanded", "false");
      panel.setAttribute("aria-hidden", "true");
      button.addEventListener("click", function () {
        var open = button.getAttribute("aria-expanded") === "true";
        setToggle(button, panel, !open);
      });
    });
  }

  function setToggle(button, panel, open) {
    button.setAttribute("aria-expanded", open ? "true" : "false");
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    var show = button.getAttribute("data-label-show") || button.textContent;
    var hide = button.getAttribute("data-label-hide") || show;
    button.textContent = open ? hide : show;
    if (open) {
      panel.classList.add("is-open");
      return;
    }
    panel.classList.remove("is-open");
  }

  var TRACK = [
    ["algebra-factoring", "Algebra, Factoring & Exponents"],
    ["functions-graphs", "Functions, Domain & Transformations"],
    ["exponentials-logs", "Exponentials & Logarithms"],
    ["trigonometry", "Trigonometry & the Unit Circle"],
    ["lines-limits-prep", "Lines, Rates of Change & Limits Prep"]
  ];

  function initDiagnostic() {
    var form = document.getElementById("diagnostic-form");
    var gradeButton = document.getElementById("grade-diagnostic");
    var results = document.getElementById("quiz-results");
    var alertBox = document.getElementById("quiz-alert");
    if (!form || !gradeButton || !results || !alertBox) {
      return;
    }

    gradeButton.addEventListener("click", function () {
      grade(form, results, alertBox);
    });

    form.addEventListener("change", function (event) {
      var item = event.target && event.target.closest
        ? event.target.closest(".quiz-item")
        : null;
      if (item && item.querySelector("input:checked")) {
        item.classList.remove("needs-answer");
      }
      if (!results.hidden) {
        results.hidden = true;
      }
    });
  }

  function grade(form, results, alertBox) {
    var items = Array.prototype.slice.call(form.querySelectorAll(".quiz-item"));
    var unanswered = [];
    items.forEach(function (item) {
      item.classList.remove("needs-answer");
      if (!item.querySelector("input:checked")) {
        unanswered.push(item);
        item.classList.add("needs-answer");
      }
    });

    if (unanswered.length) {
      results.hidden = true;
      alertBox.hidden = false;
      alertBox.textContent = unanswered.length === 1
        ? "One question still needs an answer. It is marked so every topic can be included."
        : unanswered.length + " questions still need an answer. They are marked so every topic can be included.";
      var focusTarget = unanswered[0].querySelector("input");
      if (focusTarget) {
        focusTarget.focus();
      }
      unanswered[0].scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      return;
    }

    alertBox.hidden = true;
    var byModule = {};
    TRACK.forEach(function (entry) {
      byModule[entry[0]] = { name: entry[1], missed: [], correct: 0, total: 0 };
    });

    var correctCount = 0;
    items.forEach(function (item, index) {
      var moduleId = item.getAttribute("data-module");
      var bucket = byModule[moduleId];
      var chosen = item.querySelector("input:checked");
      var right = chosen && chosen.value === item.getAttribute("data-answer");
      if (bucket) {
        bucket.total += 1;
        if (right) {
          bucket.correct += 1;
        } else {
          bucket.missed.push(index + 1);
        }
      }
      if (right) {
        correctCount += 1;
      }
    });

    renderResults(results, correctCount, items.length, byModule);
    results.hidden = false;
    results.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    var heading = results.querySelector("h2");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    }
  }

  function renderResults(results, correctCount, total, byModule) {
    while (results.firstChild) {
      results.removeChild(results.firstChild);
    }

    var heading = document.createElement("h2");
    heading.id = "diagnostic-results";
    heading.textContent = "Your readiness map";
    results.appendChild(heading);

    var score = document.createElement("p");
    score.className = "score-num";
    score.appendChild(document.createTextNode(String(correctCount)));
    var denom = document.createElement("span");
    denom.textContent = "/" + total;
    score.appendChild(denom);
    results.appendChild(score);

    var summary = document.createElement("p");
    if (correctCount === total) {
      summary.textContent = "These five topics look familiar. Skim any module you want a refresher on before the first week. This score stays in this tab only — refreshing the page clears it.";
    } else {
      summary.textContent = "Start with the modules marked Review. A focused page beats rereading everything. This score stays in this tab only — refreshing the page clears it.";
    }
    results.appendChild(summary);

    var list = document.createElement("ul");
    list.className = "rec-list";

    TRACK.forEach(function (entry) {
      var id = entry[0];
      var info = byModule[id];
      var needsReview = info.missed.length > 0;
      var item = document.createElement("li");
      item.className = "rec";

      var copy = document.createElement("div");
      var title = document.createElement("h3");
      title.appendChild(document.createTextNode(info.name));
      var pill = document.createElement("span");
      pill.className = needsReview ? "pill pill-review" : "pill pill-solid";
      pill.textContent = needsReview ? "Review" : "Solid";
      title.appendChild(pill);
      copy.appendChild(title);

      var detail = document.createElement("p");
      if (needsReview) {
        detail.textContent = "Revisit question" + (info.missed.length > 1 ? "s " : " ") + formatList(info.missed) + ".";
      } else {
        detail.textContent = "Both questions matched the review standard.";
      }
      copy.appendChild(detail);
      item.appendChild(copy);

      var link = document.createElement("a");
      link.className = needsReview ? "btn" : "btn btn-secondary";
      link.href = "calc1/" + id + ".html";
      link.textContent = needsReview ? "Review this module" : "Skim this module";
      item.appendChild(link);
      list.appendChild(item);
    });

    results.appendChild(list);

    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn btn-secondary";
    reset.textContent = "Clear and try again";
    reset.addEventListener("click", function () {
      var form = document.getElementById("diagnostic-form");
      if (form) {
        form.reset();
        Array.prototype.forEach.call(form.querySelectorAll(".needs-answer"), function (node) {
          node.classList.remove("needs-answer");
        });
      }
      results.hidden = true;
      while (results.firstChild) {
        results.removeChild(results.firstChild);
      }
      var first = form && form.querySelector("input");
      if (first) {
        first.focus();
      }
    });
    var actions = document.createElement("div");
    actions.className = "quiz-actions";
    actions.appendChild(reset);
    results.appendChild(actions);
  }

  function formatList(numbers) {
    if (numbers.length === 1) {
      return String(numbers[0]);
    }
    if (numbers.length === 2) {
      return numbers[0] + " and " + numbers[1];
    }
    return numbers.slice(0, -1).join(", ") + ", and " + numbers[numbers.length - 1];
  }

  function initPractice() {
    if (!window.PracticeGenerators) {
      return;
    }
    var buttons = document.querySelectorAll(".generate-btn[data-generator]");
    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener("click", function () {
        var card = button.closest(".problem");
        if (!card) {
          return;
        }
        var variant = window.PracticeGenerators.generate(
          button.getAttribute("data-generator"),
          card.getAttribute("data-variant") || ""
        );
        var prompt = card.querySelector(".problem-prompt");
        var hint = card.querySelector(".hint");
        var solution = card.querySelector(".solution");
        if (!prompt || !hint || !solution) {
          return;
        }
        prompt.innerHTML = variant.prompt;
        hint.innerHTML = variant.hint;
        solution.innerHTML = variant.solution;
        card.setAttribute("data-variant", variant.key);
        Array.prototype.forEach.call(card.querySelectorAll(".toggle[aria-controls]"), function (toggle) {
          var panel = document.getElementById(toggle.getAttribute("aria-controls"));
          if (panel) {
            setToggle(toggle, panel, false);
          }
        });
        typesetMath(card);
      });
    });
  }

  function initCopy() {
    var buttons = document.querySelectorAll(".copy-btn[data-copy]");
    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener("click", function () {
        var source = document.getElementById(button.getAttribute("data-copy"));
        if (!source) {
          return;
        }
        var text = source.textContent.replace(/^\s+|\s+$/g, "");
        copyText(text).then(function () {
          var original = button.getAttribute("data-label") || button.textContent;
          button.setAttribute("data-label", original);
          button.dataset.state = "copied";
          button.textContent = "Copied";
          window.setTimeout(function () {
            button.dataset.state = "";
            button.textContent = original;
          }, 1800);
        }).catch(function () {
          button.textContent = "Copy failed — select the snippet";
        });
      });
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        if (ok) {
          resolve();
        } else {
          reject(new Error("copy"));
        }
      } catch (err) {
        document.body.removeChild(area);
        reject(err);
      }
    });
  }

  embedClass();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  function start() {
    typesetMath();
    initToggles();
    initPractice();
    initDiagnostic();
    initCopy();
  }
})();
