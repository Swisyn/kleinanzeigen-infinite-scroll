(function () {
  const ADLIST_SELECTOR = "#srchrslt-adtable";
  const PAGINATION_SELECTOR = "#srchrslt-pagination";
  // "Nächste" renders as <a href> near the start of the page-number window,
  // but as <span data-url> (JS-click only, no href) once the current page
  // drifts away from it — same pattern as the far numbered-page links.
  const NEXT_LINK_SELECTOR = '[title="Nächste"]';

  const adList = document.querySelector(ADLIST_SELECTOR);
  const pagination = document.querySelector(PAGINATION_SELECTOR);
  if (!adList || !pagination) return; // not a search-results page

  function getNextUrl(paginationEl) {
    const link = paginationEl.querySelector(NEXT_LINK_SELECTOR);
    if (!link) return null;
    return link.getAttribute("href") || link.getAttribute("data-url") || null;
  }

  let nextUrl = getNextUrl(pagination);
  if (!nextUrl) return; // single page of results, nothing to extend

  // Original numbered pagination becomes redundant once we auto-load pages.
  pagination.style.display = "none";

  const pageMatch = location.pathname.match(/\/seite:(\d+)\//);
  let currentPage = pageMatch ? parseInt(pageMatch[1], 10) : 1;

  const badge = document.createElement("div");
  badge.id = "kais-page-badge";
  badge.textContent = "Seite " + currentPage;
  document.body.appendChild(badge);

  const seenAdIds = new Set(
    Array.from(adList.querySelectorAll("article[data-adid]")).map(
      (a) => a.dataset.adid
    )
  );

  const sentinel = document.createElement("div");
  sentinel.id = "kais-sentinel";
  sentinel.textContent = "Lade weitere Anzeigen …";
  adList.insertAdjacentElement("afterend", sentinel);

  let loading = false;

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) loadNextPage();
    },
    { rootMargin: "600px" }
  );
  observer.observe(sentinel);

  async function loadNextPage() {
    if (loading || !nextUrl) return;
    loading = true;
    sentinel.onclick = null;
    sentinel.classList.remove("kais-error");
    sentinel.textContent = "Lade weitere Anzeigen …";

    try {
      const res = await fetch(nextUrl, { credentials: "same-origin" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");

      const newAdList = doc.querySelector(ADLIST_SELECTOR);
      const newPagination = doc.querySelector(PAGINATION_SELECTOR);

      if (newAdList) {
        for (const li of Array.from(newAdList.children)) {
          const article = li.querySelector("article[data-adid]");
          const adId = article ? article.dataset.adid : null;
          if (adId && seenAdIds.has(adId)) continue;
          if (adId) seenAdIds.add(adId);
          adList.appendChild(li);
        }
      }

      nextUrl = newPagination ? getNextUrl(newPagination) : null;
      currentPage += 1;
      badge.textContent = "Seite " + currentPage;

      if (nextUrl) {
        loading = false;
      } else {
        observer.disconnect();
        sentinel.textContent = "— Ende der Ergebnisse —";
        badge.textContent = "Seite " + currentPage + " (letzte)";
      }
    } catch (err) {
      loading = false;
      sentinel.textContent = "Laden fehlgeschlagen – zum erneuten Versuch klicken";
      sentinel.classList.add("kais-error");
      sentinel.onclick = () => loadNextPage();
    }
  }
})();
