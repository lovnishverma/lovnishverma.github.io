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
  const QUOTES_PER_PAGE = 10;

  // Slugs that have pre-generated static SEO directories at /quotes/<slug>/
  const STATIC_SLUGS = new Set(["dream-big-sacrifice-wisely"]);

  /**
   * Normalizes a quote object and applies default author if omitted.
   */
  function normalizeQuote(item) {
    const author = item && typeof item.author === "string" && item.author.trim()
      ? item.author.trim()
      : FALLBACK_AUTHOR;
    const id = item && item.id ? String(item.id).trim() : "";
    const slug = item && item.slug ? String(item.slug).trim() : "";
    const text = item && item.text ? String(item.text) : "";
    const date = item && item.date ? String(item.date).trim() : "";
    const displayDate = formatDisplayDate(date);

    return {
      id: id,
      slug: slug,
      text: text,
      author: author,
      date: date,
      displayDate: displayDate,
      searchIndex: [text, author, date, displayDate, id, id ? "#" + id : ""].join(" ").toLowerCase()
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
   * Escapes special RegExp characters in a search token.
   */
  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /**
   * Appends text with safe <mark> highlights for matched search tokens (no innerHTML).
   */
  function appendHighlightedText(parentEl, text, tokens) {
    if (!tokens || tokens.length === 0) {
      parentEl.textContent = text;
      return;
    }

    const pattern = new RegExp("(" + tokens.map(escapeRegExp).join("|") + ")", "gi");
    const parts = text.split(pattern);

    parts.forEach(function (part) {
      if (!part) return;
      const isMatch = tokens.some(function (t) {
        return part.toLowerCase() === t;
      });
      if (isMatch) {
        const mark = document.createElement("mark");
        mark.className = "search-highlight";
        mark.textContent = part;
        parentEl.appendChild(mark);
      } else {
        parentEl.appendChild(document.createTextNode(part));
      }
    });
  }

  /**
   * Computes a compact page number list with ellipses for large page counts.
   */
  function getPaginationItems(currentPage, totalPages) {
    if (totalPages <= 7) {
      const all = [];
      for (let i = 1; i <= totalPages; i += 1) all.push(i);
      return all;
    }

    const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
    const sortedPages = Array.from(pages)
      .filter(function (p) { return p >= 1 && p <= totalPages; })
      .sort(function (a, b) { return a - b; });

    const result = [];
    for (let i = 0; i < sortedPages.length; i += 1) {
      if (i > 0 && sortedPages[i] - sortedPages[i - 1] > 1) {
        result.push("ellipsis");
      }
      result.push(sortedPages[i]);
    }
    return result;
  }

  /**
   * Syncs search query and page number with URL query parameters cleanly.
   */
  function syncArchiveUrlState(query, page) {
    if (!window.history || !window.history.replaceState) return;
    const params = new URLSearchParams(window.location.search);
    if (query) {
      params.set("q", query);
    } else {
      params.delete("q");
    }
    if (page > 1) {
      params.set("page", String(page));
    } else {
      params.delete("page");
    }
    const qs = params.toString();
    const nextUrl = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
    window.history.replaceState(null, "", nextUrl);
  }

  /**
   * Renders the Quotes Homepage archive list (/quotes/) with search and pagination.
   */
  function renderArchivePage() {
    const container = document.getElementById("quotesList");
    const countEl = document.getElementById("quoteCount");
    const searchInput = document.getElementById("quoteSearch");
    const clearBtn = document.getElementById("clearSearchBtn");
    const statusEl = document.getElementById("searchStatus");
    const paginationEl = document.getElementById("paginationNav");
    if (!container) return;

    const allQuotes = getSortedQuotes();
    const initialParams = new URLSearchParams(window.location.search);
    const state = {
      query: (initialParams.get("q") || "").trim(),
      page: Math.max(1, parseInt(initialParams.get("page") || "1", 10) || 1)
    };

    if (countEl) {
      countEl.textContent = allQuotes.length + (allQuotes.length === 1 ? " Published Quote" : " Published Quotes");
    }

    if (searchInput && state.query) {
      searchInput.value = state.query;
    }

    function createQuoteCard(quote, isFeatured, tokens) {
      const urls = getQuoteUrls(quote.slug);

      const article = document.createElement("article");
      article.className = isFeatured ? "quote-card quote-card--featured" : "quote-card";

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
      appendHighlightedText(quoteLink, quote.text, tokens);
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
        timeEl.textContent = quote.displayDate;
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

      return article;
    }

    function renderPagination(currentPage, totalPages) {
      if (!paginationEl) return;
      paginationEl.textContent = "";

      if (totalPages <= 1) {
        paginationEl.classList.add("hidden");
        return;
      }

      paginationEl.classList.remove("hidden");

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "page-btn";
      prevBtn.textContent = "\u2190 Prev";
      prevBtn.disabled = currentPage <= 1;
      prevBtn.setAttribute("aria-label", "Previous page");
      prevBtn.addEventListener("click", function () {
        goToPage(currentPage - 1);
      });
      paginationEl.appendChild(prevBtn);

      getPaginationItems(currentPage, totalPages).forEach(function (item) {
        if (item === "ellipsis") {
          const span = document.createElement("span");
          span.className = "page-ellipsis";
          span.setAttribute("aria-hidden", "true");
          span.textContent = "\u2026";
          paginationEl.appendChild(span);
          return;
        }

        const pageBtn = document.createElement("button");
        pageBtn.type = "button";
        pageBtn.className = item === currentPage ? "page-btn is-active" : "page-btn";
        pageBtn.textContent = String(item);
        pageBtn.setAttribute("aria-label", "Page " + item);
        if (item === currentPage) {
          pageBtn.setAttribute("aria-current", "page");
        }
        pageBtn.addEventListener("click", function () {
          goToPage(item);
        });
        paginationEl.appendChild(pageBtn);
      });

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "page-btn";
      nextBtn.textContent = "Next \u2192";
      nextBtn.disabled = currentPage >= totalPages;
      nextBtn.setAttribute("aria-label", "Next page");
      nextBtn.addEventListener("click", function () {
        goToPage(currentPage + 1);
      });
      paginationEl.appendChild(nextBtn);
    }

    function goToPage(nextPage) {
      state.page = nextPage;
      updateView(true);
      const controls = document.querySelector(".archive-controls");
      if (controls) {
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        controls.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
    }

    function clearSearch() {
      state.query = "";
      state.page = 1;
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      updateView(true);
    }

    function updateView(syncUrl) {
      const tokens = state.query
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

      if (clearBtn) {
        clearBtn.classList.toggle("hidden", state.query.length === 0);
      }

      const filtered = tokens.length === 0
        ? allQuotes
        : allQuotes.filter(function (quote) {
          return tokens.every(function (token) {
            return quote.searchIndex.indexOf(token) !== -1;
          });
        });

      const totalPages = Math.max(1, Math.ceil(filtered.length / QUOTES_PER_PAGE));
      if (state.page > totalPages) {
        state.page = totalPages;
      }

      const startIndex = (state.page - 1) * QUOTES_PER_PAGE;
      const pageQuotes = filtered.slice(startIndex, startIndex + QUOTES_PER_PAGE);

      if (syncUrl) {
        syncArchiveUrlState(state.query, state.page);
      }

      if (statusEl) {
        if (allQuotes.length === 0) {
          statusEl.textContent = "";
        } else if (tokens.length > 0) {
          statusEl.textContent = filtered.length === 0
            ? 'No matches for "' + state.query + '"'
            : filtered.length + (filtered.length === 1 ? " match" : " matches") +
              (totalPages > 1 ? " · Page " + state.page + " of " + totalPages : "");
        } else if (totalPages > 1) {
          const endIndex = startIndex + pageQuotes.length;
          statusEl.textContent = "Showing " + (startIndex + 1) + "\u2013" + endIndex + " of " + filtered.length + " · Page " + state.page + " of " + totalPages;
        } else {
          statusEl.textContent = "";
        }
      }

      container.textContent = "";

      if (pageQuotes.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        const p = document.createElement("p");
        p.textContent = allQuotes.length === 0
          ? "No quotations published yet."
          : 'No quotations matched "' + state.query + '".';
        empty.appendChild(p);

        if (tokens.length > 0) {
          const resetBtn = document.createElement("button");
          resetBtn.type = "button";
          resetBtn.className = "btn btn-primary";
          resetBtn.textContent = "Clear search";
          resetBtn.addEventListener("click", clearSearch);
          empty.appendChild(resetBtn);
        }

        container.appendChild(empty);
        renderPagination(1, 1);
        return;
      }

      pageQuotes.forEach(function (quote, index) {
        const isFeatured = tokens.length === 0 && state.page === 1 && index === 0;
        container.appendChild(createQuoteCard(quote, isFeatured, tokens));
      });

      renderPagination(state.page, totalPages);
    }

    if (searchInput) {
      let debounceTimer = null;
      searchInput.addEventListener("input", function () {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function () {
          state.query = searchInput.value.trim();
          state.page = 1;
          updateView(true);
        }, 120);
      });

      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && searchInput.value) {
          e.preventDefault();
          clearSearch();
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", clearSearch);
    }

    // Press "/" anywhere outside inputs to focus quote search
    document.addEventListener("keydown", function (e) {
      if (e.key !== "/" || !searchInput) return;
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      searchInput.focus();
    });

    updateView(false);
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
