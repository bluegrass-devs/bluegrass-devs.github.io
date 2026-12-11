(function () {
  "use strict";

  // Mobile navigation toggle
  var navToggle = document.getElementById("nav-toggle");
  var primaryNav = document.getElementById("primary-nav");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    primaryNav.querySelectorAll("a, button").forEach(function (el) {
      el.addEventListener("click", function () {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Accessible Code of Conduct dialog
  var conductModal = document.getElementById("conduct-modal");
  if (conductModal) {
    document.querySelectorAll("[data-open-conduct]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (typeof conductModal.showModal === "function") {
          conductModal.showModal();
        } else {
          conductModal.setAttribute("open", "");
        }
      });
    });

    document.querySelectorAll("[data-close-conduct]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (typeof conductModal.close === "function") {
          conductModal.close();
        } else {
          conductModal.removeAttribute("open");
        }
      });
    });

    conductModal.addEventListener("click", function (event) {
      if (event.target === conductModal && typeof conductModal.close === "function") {
        conductModal.close();
      }
    });
  }

  // Company Directory rendering & filtering
  var grid = document.getElementById("company-grid");
  var searchInput = document.getElementById("company-search");
  var filterButtons = document.querySelectorAll(".filter-btn");

  if (!grid || typeof companyData === "undefined" || !Array.isArray(companyData)) {
    return;
  }

  var activeFilter = "all";
  var searchQuery = "";

  var localCount = companyData.filter(function (c) {
    return c.location === "local";
  }).length;
  var remoteCount = companyData.length - localCount;

  var countAllEl = document.getElementById("count-all");
  var countLocalEl = document.getElementById("count-local");
  var countRemoteEl = document.getElementById("count-remote");

  if (countAllEl) countAllEl.textContent = String(companyData.length);
  if (countLocalEl) countLocalEl.textContent = String(localCount);
  if (countRemoteEl) countRemoteEl.textContent = String(remoteCount);

  function extractHost(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch (_err) {
      return url;
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderCompanies() {
    var filtered = companyData.filter(function (company) {
      var matchesFilter = activeFilter === "all" || company.location === activeFilter;
      var matchesQuery =
        !searchQuery ||
        company.name.toLowerCase().indexOf(searchQuery) !== -1 ||
        extractHost(company.url).toLowerCase().indexOf(searchQuery) !== -1;
      return matchesFilter && matchesQuery;
    });

    if (filtered.length === 0) {
      grid.innerHTML = '<div class="empty-state">No companies match "' + escapeHtml(searchQuery) + '".</div>';
      return;
    }

    grid.innerHTML = filtered
      .map(function (company) {
        var isLocal = company.location === "local";
        var pillClass = isLocal ? "loc-pill is-local" : "loc-pill";
        var label = isLocal ? "Local" : "Remote";
        var host = extractHost(company.url);

        return (
          '<a class="company-card" href="' + escapeHtml(company.url) + '" target="_blank" rel="noopener noreferrer">' +
            '<div class="company-top">' +
              '<span class="company-name">' + escapeHtml(company.name) + '</span>' +
              '<span class="' + pillClass + '">' + label + '</span>' +
            '</div>' +
            '<div class="company-host">' +
              '<span>' + escapeHtml(host) + '</span>' +
              '<span aria-hidden="true">↗</span>' +
            '</div>' +
          '</a>'
        );
      })
      .join("");
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeFilter = btn.getAttribute("data-filter") || "all";
      filterButtons.forEach(function (other) {
        other.classList.toggle("is-active", other === btn);
      });
      renderCompanies();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", function (event) {
      searchQuery = event.target.value.trim().toLowerCase();
      renderCompanies();
    });
  }

  renderCompanies();
})();
