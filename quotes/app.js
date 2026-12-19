/**
 * Lovnish Verma — Original Quotes Archive Application Script
 * -----------------------------------------------------------
 * Safely renders quotations from quotes.js using DOM textContent (no unsafe innerHTML).
 * Handles sorting (newest first), theme persistence, copy/share actions, and routing.
 */

(function () {
  "use strict";

  const SITE_ORIGIN = "https://www.lovnishverma.in";
  const AUTHOR_URL = SITE_ORIGIN + "/";
  const FALLBACK_AUTHOR = typeof DEFAULT_AUTHOR === "string" ? DEFAULT_AUTHOR : "Lovnish Verma";

  // Slugs that have pre-generated static SEO directories at /quotes/<slug>/
  const STATIC_SLUGS = new Set(["dream-big-sacrifice-wisely"]);

  /**
   * Normalizes a quote object and applies default author if omitted.
   */
  function normalizeQuote(item) {
    const author = item && typeof item.author === "string" && item.author.trim()
      ? item.author.trim()
      : FALLBACK_AUTHOR;

    return {
      id: item && item.id ? String(item.id).trim() : "",
      slug: item && item.slug ? String(item.slug).trim() : "",
      text: item && item.text ? String(item.text) : "",
      author: author,
      date: item && item.date ? String(item.date).trim() : ""
    };
  }

  /**
   * Returns all quotes sorted newest-first by date, then by id descending.
   */
  function getSortedQuotes() {
    if (typeof quotes === "undefined" || !Array.isArray(quotes)) {
      return [];
    }

    return quotes
      .map(normalizeQuote)
      .filter(function (q) {
        return q.text.length > 0 && q.slug.length > 0;
      })
      .sort(function (a, b) {
        const timeA = Date.parse(a.date) || 0;
        const timeB = Date.parse(b.date) || 0;
        if (timeB !== timeA) {
          return timeB - timeA;
        }
        return b.id.localeCompare(a.id, undefined, { numeric: true });
      });
  }

  /**
   * Formats YYYY-MM-DD into "19 December 2026" using UTC to prevent timezone day shifts.
   */
  function formatDisplayDate(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;

    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    const dateObj = new Date(Date.UTC(year, month, day));

    if (Number.isNaN(dateObj.getTime())) return isoDate;

    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    }).format(dateObj);
  }

  /**
   * Builds the relative URL and canonical absolute URL for a given quote slug.
   */
  function getQuoteUrls(slug) {
    const isStatic = STATIC_SLUGS.has(slug);
    const relativePath = isStatic
      ? "/quotes/" + encodeURIComponent(slug) + "/"
      : "/quotes/view/?slug=" + encodeURIComponent(slug);

    return {
      relative: relativePath,
      absolute: SITE_ORIGIN + relativePath
    };
  }

  /**
   * Creates an inline SVG icon safely without innerHTML.
   */
  function createSvgIcon(pathD) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("btn-icon-svg");

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", pathD);
    svg.appendChild(path);
    return svg;
  }

  const ICON_PATHS = {
    copy: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2 M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z",
    share: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8 M16 6l-4-4-4 4 M12 2v13",
    arrowRight: "M5 12h14 M12 5l7 7-7 7"
  };

  /**
   * Displays a brief accessible toast notification.
   */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  /**
   * Copies text to clipboard with fallback for non-HTTPS local previews.
   */
  function copyToClipboard(text, successMessage) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(successMessage);
        },
        function () {
          fallbackCopy(text, successMessage);
        }
      );
      return;
    }
    fallbackCopy(text, successMessage);
  }

  function fallbackCopy(text, successMessage) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      showToast(successMessage);
    } catch (err) {
      showToast("Unable to copy automatically.");
    }
    document.body.removeChild(textarea);
  }

  /**
   * Shares a quote via the Web Share API or falls back to copying its permalink.
   */
  function shareQuote(quote, shareUrl) {
    const formatted = '"' + quote.text + '" — ' + quote.author;
    if (navigator.share) {
      navigator.share({
        title: "Quote by " + quote.author,
        text: formatted,
        url: shareUrl
      }).catch(function (err) {
        if (err && err.name !== "AbortError") {
          copyToClipboard(shareUrl, "Link copied to clipboard");
        }
      });
    } else {
      copyToClipboard(shareUrl, "Share link copied to clipboard");
    }
  }

  /**
   * Creates a Copy button element bound to a quote.
   */
  function createCopyButton(quote) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.setAttribute("aria-label", "Copy quotation text");
    btn.appendChild(createSvgIcon(ICON_PATHS.copy));

    const label = document.createElement("span");
    label.textContent = "Copy";
    btn.appendChild(label);

    btn.addEventListener("click", function () {
      const formatted = '"' + quote.text + '" — ' + quote.author;
      copyToClipboard(formatted, "Quote copied to clipboard");
    });

    return btn;
  }

  /**
   * Creates a Share button element bound to a quote.
   */
  function createShareButton(quote, shareUrl) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.setAttribute("aria-label", "Share quotation");
    btn.appendChild(createSvgIcon(ICON_PATHS.share));

    const label = document.createElement("span");
    label.textContent = "Share";
    btn.appendChild(label);

    btn.addEventListener("click", function () {
      shareQuote(quote, shareUrl);
    });

    return btn;
  }

  /**
   * Renders the Quotes Homepage archive list (/quotes/).
   */
  function renderArchivePage() {
    const container = document.getElementById("quotesList");
    const countEl = document.getElementById("quoteCount");
    if (!container) return;

    const sorted = getSortedQuotes();
    container.textContent = "";

    if (countEl) {
      countEl.textContent = sorted.length + (sorted.length === 1 ? " Published Quote" : " Published Quotes");
    }

    if (sorted.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const p = document.createElement("p");
      p.textContent = "No quotations published yet.";
      empty.appendChild(p);
      container.appendChild(empty);
      return;
    }

    sorted.forEach(function (quote, index) {
      const urls = getQuoteUrls(quote.slug);

      const article = document.createElement("article");
      article.className = index === 0 ? "quote-card quote-card--featured" : "quote-card";

      const mark = document.createElement("span");
      mark.className = "quote-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = "\u201C";
      article.appendChild(mark);

      const blockquote = document.createElement("blockquote");
      blockquote.className = "quote-blockquote";

      const quoteLink = document.createElement("a");
      quoteLink.href = urls.relative;
      quoteLink.className = "quote-text";
      quoteLink.textContent = quote.text;
      blockquote.appendChild(quoteLink);
      article.appendChild(blockquote);

      const footer = document.createElement("footer");
      footer.className = "quote-footer";

      const attribution = document.createElement("div");
      attribution.className = "quote-attribution";

      const authorSpan = document.createElement("span");
      authorSpan.className = "quote-author";
      authorSpan.textContent = "\u2014 " + quote.author;
      attribution.appendChild(authorSpan);

      if (quote.date) {
        const sep = document.createElement("span");
        sep.className = "quote-sep";
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "\u00B7";
        attribution.appendChild(sep);

        const timeEl = document.createElement("time");
        timeEl.className = "quote-date";
        timeEl.setAttribute("datetime", quote.date);
        timeEl.textContent = formatDisplayDate(quote.date);
        attribution.appendChild(timeEl);
      }

      footer.appendChild(attribution);

      const actions = document.createElement("div");
      actions.className = "quote-actions";
      actions.appendChild(createCopyButton(quote));
      actions.appendChild(createShareButton(quote, urls.absolute));

      const viewLink = document.createElement("a");
      viewLink.href = urls.relative;
      viewLink.className = "btn btn-primary";
      const viewLabel = document.createElement("span");
      viewLabel.textContent = "Read";
      viewLink.appendChild(viewLabel);
      viewLink.appendChild(createSvgIcon(ICON_PATHS.arrowRight));
      actions.appendChild(viewLink);

      footer.appendChild(actions);
      article.appendChild(footer);

      container.appendChild(article);
    });
  }

  /**
   * Renders an individual quote page (/quotes/<slug>/ or /quotes/view/?slug=<slug>).
   */
  function renderSingleQuotePage() {
    const mount = document.getElementById("singleQuoteMount");
    if (!mount) return;

    const params = new URLSearchParams(window.location.search);
    const slugFromAttr = mount.getAttribute("data-quote-slug");
    const slug = slugFromAttr || params.get("slug") || "";

    const sorted = getSortedQuotes();
    const quote = sorted.find(function (q) {
      return q.slug === slug;
    });

    mount.textContent = "";

    if (!quote) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const heading = document.createElement("h1");
      heading.textContent = "Quotation Not Found";
      const desc = document.createElement("p");
      desc.textContent = "The requested quotation could not be found in the archive.";
      desc.style.margin = "0.75rem 0 1.5rem";
      const backBtn = document.createElement("a");
      backBtn.href = "/quotes/";
      backBtn.className = "btn btn-primary";
      backBtn.textContent = "Browse All Quotes";
      empty.appendChild(heading);
      empty.appendChild(desc);
      empty.appendChild(backBtn);
      mount.appendChild(empty);
      return;
    }

    const urls = getQuoteUrls(quote.slug);

    // Update dynamic metadata when viewed via /quotes/view/?slug=...
    if (!slugFromAttr) {
      document.title = "\u201C" + quote.text + "\u201D \u2014 " + quote.author;
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) {
        canonical.setAttribute("href", urls.absolute);
      }
      injectDynamicJsonLd(quote, urls.absolute);
    }

    const card = document.createElement("article");
    card.className = "single-quote-card";
    card.setAttribute("itemscope", "");
    card.setAttribute("itemtype", "https://schema.org/CreativeWork");

    const mark = document.createElement("span");
    mark.className = "quote-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "\u201C";
    card.appendChild(mark);

    const blockquote = document.createElement("blockquote");
    blockquote.className = "quote-blockquote";

    const quoteHeading = document.createElement("h1");
    quoteHeading.className = "single-quote-text";
    quoteHeading.setAttribute("itemprop", "text");
    quoteHeading.textContent = quote.text;
    blockquote.appendChild(quoteHeading);
    card.appendChild(blockquote);

    const meta = document.createElement("div");
    meta.className = "single-quote-meta";

    const attribution = document.createElement("div");
    attribution.className = "quote-attribution";

    const authorSpan = document.createElement("span");
    authorSpan.className = "quote-author";
    authorSpan.setAttribute("itemprop", "author");
    authorSpan.textContent = "\u2014 " + quote.author;
    attribution.appendChild(authorSpan);

    if (quote.date) {
      const sep = document.createElement("span");
      sep.className = "quote-sep";
      sep.setAttribute("aria-hidden", "true");
      sep.textContent = "\u00B7";
      attribution.appendChild(sep);

      const timeEl = document.createElement("time");
      timeEl.className = "quote-date";
      timeEl.setAttribute("datetime", quote.date);
      timeEl.setAttribute("itemprop", "datePublished");
      timeEl.textContent = formatDisplayDate(quote.date);
      attribution.appendChild(timeEl);
    }

    meta.appendChild(attribution);

    if (quote.id) {
      const idSpan = document.createElement("span");
      idSpan.className = "single-quote-id";
      idSpan.textContent = "Archive #" + quote.id;
      meta.appendChild(idSpan);
    }

    card.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "single-quote-actions";
    actions.appendChild(createCopyButton(quote));
    actions.appendChild(createShareButton(quote, urls.absolute));

    const archiveLink = document.createElement("a");
    archiveLink.href = "/quotes/";
    archiveLink.className = "btn btn-primary";
    archiveLink.textContent = "All Quotes";
    actions.appendChild(archiveLink);

    card.appendChild(actions);
    mount.appendChild(card);
  }

  /**
   * Injects CreativeWork JSON-LD on dynamic fallback pages.
   */
  function injectDynamicJsonLd(quote, canonicalUrl) {
    const existing = document.getElementById("dynamicQuoteJsonLd");
    if (existing) existing.remove();

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "dynamicQuoteJsonLd";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      "@id": canonicalUrl,
      "url": canonicalUrl,
      "name": "Original Quote #" + quote.id + " by " + quote.author,
      "text": quote.text,
      "datePublished": quote.date,
      "inLanguage": "en",
      "author": {
        "@type": "Person",
        "@id": SITE_ORIGIN + "/#person",
        "name": quote.author,
        "url": AUTHOR_URL
      },
      "isPartOf": {
        "@type": "CollectionPage",
        "name": "Original Thoughts & Quotes — Lovnish Verma",
        "url": SITE_ORIGIN + "/quotes/"
      }
    });
    document.head.appendChild(script);
  }

  /**
   * Initializes dark/light theme synced with lovnishverma.in localStorage key.
   */
  function initTheme() {
    const toggle = document.getElementById("themeToggle");
    const themeMeta = document.getElementById("themeColorMeta");

    function applyTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      if (themeMeta) {
        themeMeta.setAttribute("content", theme === "light" ? "#f4f7f6" : "#0a0a0a");
      }
      if (toggle) {
        const isLight = theme === "light";
        toggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
        toggle.textContent = isLight ? "\u2600" : "\u263D";
      }
    }

    const saved = localStorage.getItem("theme");
    applyTheme(saved === "light" ? "light" : "dark");

    if (toggle) {
      toggle.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "light" ? "dark" : "light";
        localStorage.setItem("theme", next);
        applyTheme(next);
      });
    }
  }

  /**
   * Initializes responsive mobile navigation menu.
   */
  function initMobileMenu() {
    const btn = document.getElementById("mobileMenuBtn");
    const menu = document.getElementById("navbarMenu");
    if (!btn || !menu) return;

    btn.addEventListener("click", function () {
      const isOpen = menu.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menu.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initMobileMenu();
    renderArchivePage();
    renderSingleQuotePage();
  });
})();
