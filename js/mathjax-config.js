/* MathJax v3 configuration for the Pre-Calculus Review site.
   Loads before the MathJax script. Accessibility features stay on:
   semantic enrichment, speech, Assistive MathML, and the keyboard explorer.
   Menu preferences are kept in memory only so nothing is written to
   localStorage or cookies. */
(function () {
  "use strict";

  var MENU_KEY = "MathJax-Menu-Settings";

  function guardMenuStorage() {
    var proto = window.Storage && window.Storage.prototype;
    if (!proto || proto.__precalcMenuGuard) {
      return;
    }
    var getItem = proto.getItem;
    var setItem = proto.setItem;
    var removeItem = proto.removeItem;
    proto.getItem = function (key) {
      if (key === MENU_KEY) {
        return null;
      }
      return getItem.call(this, key);
    };
    proto.setItem = function (key, value) {
      if (key === MENU_KEY) {
        return;
      }
      return setItem.call(this, key, value);
    };
    proto.removeItem = function (key) {
      if (key === MENU_KEY) {
        return;
      }
      return removeItem.call(this, key);
    };
    proto.__precalcMenuGuard = true;
  }

  guardMenuStorage();

  window.MathJax = {
    loader: {
      load: [
        "a11y/semantic-enrich",
        "a11y/explorer",
        "a11y/assistive-mml"
      ]
    },
    tex: {
      inlineMath: [["\\(", "\\)"]],
      displayMath: [["\\[", "\\]"]],
      processEscapes: true,
      packages: { "[+]": ["ams", "newcommand", "noundefined"] },
      formatError: function (jax, err) {
        if (window.console && console.error) {
          console.error("MathJax: " + err.message);
        }
        return jax.formatError(err);
      }
    },
    options: {
      enableMenu: true,
      enableEnrichment: true,
      enableExplorer: true,
      enableAssistiveMml: true,
      menuOptions: {
        settings: {
          assistiveMml: true,
          explorer: true,
          collapsible: false,
          inTabOrder: true
        }
      },
      sre: {
        speech: "deep",
        domain: "mathspeak",
        style: "default",
        locale: "en"
      },
      a11y: {
        speech: true,
        braille: true,
        subtitles: true,
        viewBraille: false,
        backgroundColor: "Blue",
        foregroundColor: "Black"
      }
    },
    chtml: {
      matchFontHeight: true,
      displayAlign: "center"
    },
    startup: {
      typeset: true
    }
  };
})();
