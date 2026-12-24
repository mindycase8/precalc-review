/* Shared behavior for the Pre-Calculus Review site.
   Typesets math with MathJax, opens hints and solutions, scores the diagnostic
   in memory only, and copies Canvas iframe snippets.
   Nothing is stored, sent, or written to localStorage. */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mathQueue = Promise.resolve();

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

  function standaloneHref() {
    var url = new URL(window.location.href);
    url.searchParams.delete("embed");
    var search = url.searchParams.toString();
    return url.pathname + (search ? "?" + search : "") + url.hash;
  }

  function initEmbedOpen() {
    var href = standaloneHref();
    Array.prototype.forEach.call(document.querySelectorAll("a.embed-open"), function (link) {
      link.setAttribute("href", href);
    });
  }

  function mathJaxReady() {
    if (window.MathJax && window.MathJax.startup && window.MathJax.startup.promise) {
      return window.MathJax.startup.promise;
    }
    return new Promise(function (resolve) {
      var tries = 0;
      (function wait() {
        if (window.MathJax && window.MathJax.startup && window.MathJax.startup.promise) {
          window.MathJax.startup.promise.then(resolve, resolve);
          return;
        }
        tries += 1;
        if (tries > 200) {
          resolve();
          return;
        }
        window.setTimeout(wait, 50);
      })();
    });
  }

  function clearMath(nodes) {
    if (window.MathJax && typeof window.MathJax.typesetClear === "function") {
      window.MathJax.typesetClear(nodes);
    }
  }

  function typesetMath(nodes) {
    mathQueue = mathQueue.then(function () {
      return mathJaxReady().then(function () {
        if (!window.MathJax || typeof window.MathJax.typesetPromise !== "function") {
          return;
        }
        return window.MathJax.typesetPromise(nodes);
      });
    }).catch(function (err) {
      if (window.console && console.error) {
        console.error(err && err.message ? err.message : err);
      }
    });
    return mathQueue;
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
      stripMarks(form);
      clearResults(results);
      var still = form.querySelectorAll(".quiz-item.needs-answer");
      if (!still.length) {
        alertBox.hidden = true;
      } else if (!alertBox.hidden) {
        alertBox.textContent = unansweredMessage(still.length);
      }
    });
  }

  function unansweredMessage(count) {
    return count === 1
      ? "One question still needs an answer. It is marked so every topic can be included."
      : count + " questions still need an answer. They are marked so every topic can be included.";
  }

  function clearResults(results) {
    results.hidden = true;
    while (results.firstChild) {
      results.removeChild(results.firstChild);
    }
  }

  function stripMarks(form) {
    Array.prototype.forEach.call(form.querySelectorAll(".quiz-item"), function (item) {
      item.classList.remove("is-correct", "is-incorrect", "is-graded");
      var feedback = item.querySelector(".q-feedback");
      if (feedback) {
        feedback.hidden = true;
      }
      Array.prototype.forEach.call(item.querySelectorAll(".option"), function (label) {
        label.classList.remove("is-correct-option", "is-wrong-option");
        var tag = label.querySelector(".option-tag");
        if (tag && tag.parentNode) {
          tag.parentNode.removeChild(tag);
        }
      });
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
      stripMarks(form);
      clearResults(results);
      alertBox.hidden = false;
      alertBox.textContent = unansweredMessage(unanswered.length);
      var focusTarget = unanswered[0].querySelector("input");
      if (focusTarget) {
        focusTarget.focus();
      }
      unanswered[0].scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      return;
    }

    stripMarks(form);
    alertBox.hidden = true;
    var byModule = {};
    TRACK.forEach(function (entry) {
      byModule[entry[0]] = { name: entry[1], missed: [], correct: 0, total: 0 };
    });

    var correctCount = 0;
    items.forEach(function (item) {
      var moduleId = item.getAttribute("data-module");
      var bucket = byModule[moduleId];
      var chosen = item.querySelector("input:checked");
      var right = chosen && chosen.value === item.getAttribute("data-answer");
      if (bucket) {
        bucket.total += 1;
        if (right) {
          bucket.correct += 1;
        } else {
          bucket.missed.push({
            moduleId: moduleId,
            topic: item.getAttribute("data-topic"),
            title: item.getAttribute("data-topic-title") || ""
          });
        }
      }
      if (right) {
        correctCount += 1;
      }
      markItem(item, right);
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
    score.setAttribute("aria-label", correctCount + " out of " + total);
    score.appendChild(document.createTextNode(String(correctCount)));
    var denom = document.createElement("span");
    denom.textContent = " / " + total;
    score.appendChild(denom);
    results.appendChild(score);

    var summary = document.createElement("p");
    if (correctCount === total) {
      summary.textContent = "Every module is ready on these core skills. A worked solution is under each question. This score stays in this tab only. Refresh or reset clears it.";
    } else {
      summary.textContent = "Ready means 4 out of 4. Three out of 4 still lists the topic you missed, and that topic is not optional. Two or fewer means start that module from the beginning. A worked solution is under each question. This score stays in this tab only. Refresh or reset clears it.";
    }
    results.appendChild(summary);

    var breakdown = document.createElement("h3");
    breakdown.textContent = "Module breakdown";
    results.appendChild(breakdown);

    var list = document.createElement("ul");
    list.className = "rec-list";

    TRACK.forEach(function (entry) {
      var id = entry[0];
      var info = byModule[id];
      var item = document.createElement("li");
      item.className = "rec";
      item.setAttribute("data-module", id);

      var head = document.createElement("div");
      head.className = "rec-head";
      var title = document.createElement("h3");
      title.textContent = info.name;
      head.appendChild(title);
      var scoreLine = document.createElement("p");
      scoreLine.className = "module-score";
      scoreLine.textContent = info.correct + " / " + info.total;
      head.appendChild(scoreLine);
      item.appendChild(head);

      var status = document.createElement("p");
      status.className = "rec-status";
      var pill = document.createElement("span");
      var detail = document.createElement("p");
      if (info.correct === info.total) {
        pill.className = "pill pill-ready";
        pill.textContent = "Ready";
        detail.textContent = "Ready — solid on this module's core skills.";
      } else if (info.total > 0 && info.correct === info.total - 1) {
        pill.className = "pill pill-target";
        pill.textContent = "Targeted refresh needed";
        detail.textContent = "Targeted refresh needed. Do not skip the topic below.";
      } else {
        pill.className = "pill pill-start";
        pill.textContent = "Start here";
        detail.textContent = "Start here — full module review recommended.";
      }
      status.appendChild(pill);
      item.appendChild(status);
      item.appendChild(detail);
      if (info.missed.length) {
        appendTopicLinks(item, info.missed);
      }
      list.appendChild(item);
    });

    results.appendChild(list);

    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn btn-secondary";
    reset.id = "reset-diagnostic";
    reset.textContent = "Reset diagnostic";
    reset.addEventListener("click", function () {
      resetDiagnostic(results);
    });
    var actions = document.createElement("div");
    actions.className = "quiz-actions";
    actions.appendChild(reset);
    results.appendChild(actions);
  }

  function markItem(item, right) {
    item.classList.add("is-graded");
    item.classList.add(right ? "is-correct" : "is-incorrect");
    var answer = item.getAttribute("data-answer");
    Array.prototype.forEach.call(item.querySelectorAll(".option"), function (label) {
      var input = label.querySelector("input");
      if (!input) {
        return;
      }
      if (input.value === answer) {
        label.classList.add("is-correct-option");
        label.appendChild(optionTag("Correct answer"));
      } else if (input.checked) {
        label.classList.add("is-wrong-option");
        label.appendChild(optionTag("Your answer"));
      }
    });
    var feedback = item.querySelector(".q-feedback");
    if (!feedback) {
      return;
    }
    var lead = feedback.querySelector(".q-feedback-lead");
    if (lead) {
      lead.textContent = right ? "Correct." : "Not quite.";
    }
    feedback.hidden = false;
  }

  function optionTag(text) {
    var tag = document.createElement("span");
    tag.className = "option-tag";
    tag.textContent = text;
    return tag;
  }

  function topicHref(moduleId, topic) {
    var embedded = document.documentElement.classList.contains("is-embedded");
    var query = embedded ? "?embed=1" : "";
    return "calc1/" + moduleId + ".html" + query + "#topic-" + topic;
  }

  function appendTopicLinks(parent, missed) {
    var list = document.createElement("ul");
    list.className = "miss-links";
    missed.forEach(function (miss) {
      var li = document.createElement("li");
      var link = document.createElement("a");
      link.href = topicHref(miss.moduleId, miss.topic);
      link.textContent = "Review Topic " + miss.topic + ": " + miss.title + " \u2192";
      li.appendChild(link);
      list.appendChild(li);
    });
    parent.appendChild(list);
  }

  function resetDiagnostic(results) {
    var form = document.getElementById("diagnostic-form");
    var alertBox = document.getElementById("quiz-alert");
    if (form) {
      form.reset();
      Array.prototype.forEach.call(form.querySelectorAll(".needs-answer"), function (node) {
        node.classList.remove("needs-answer");
      });
      stripMarks(form);
    }
    if (alertBox) {
      alertBox.hidden = true;
    }
    clearResults(results);
    var first = form && form.querySelector("input");
    if (first) {
      first.focus();
    }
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
        mathJaxReady().then(function () {
          clearMath([prompt, hint, solution]);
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
          return typesetMath([card]);
        });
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
    initEmbedOpen();
    initToggles();
    initPractice();
    initDiagnostic();
    initCopy();
  }
})();
