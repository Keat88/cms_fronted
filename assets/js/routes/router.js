import {
  updateActiveNav,
  updateShellTitles,
} from "../global/components/components.js";
import { closeModal } from "../global/components/ui.js";
import { escapeHtml } from "../global/utils.js";
import { mockApi } from "../global/api.js";
import { getLoginUrl, getRoleForPath, isWorkspaceUrl } from "./routes.js";
import { redirectToRoleDashboard } from "./route-guard.js";

let controller = null;

function closeMenus() {
  document.querySelectorAll(".dropdown-menu.show").forEach((menu) => {
    const toggle = menu.parentElement?.querySelector(
      '[data-bs-toggle="dropdown"]',
    );
    if (toggle && window.bootstrap?.Dropdown) {
      window.bootstrap.Dropdown.getOrCreateInstance(toggle).hide();
    }
  });
}

function hideOffcanvas() {
  const element = document.getElementById("mobileSidebar");
  if (element && window.bootstrap?.Offcanvas) {
    window.bootstrap.Offcanvas.getInstance(element)?.hide();
  }
}

function loadingMarkup() {
  return `
    <div class="app-nav-state">
      <div class="app-nav-state-inner">
        <div class="app-loading-line"><span></span></div>
        <h2>Loading page…</h2>
        <p>Preparing your workspace.</p>
      </div>
    </div>
  `;
}

function errorMarkup(message, href) {
  return `
    <div class="app-nav-state">
      <div class="app-nav-state-inner app-card">
        <div class="app-empty-icon mb-3"><i class="bi bi-exclamation-triangle"></i></div>
        <h2>This page could not be loaded</h2>
        <p>${escapeHtml(message || "Please try again.")}</p>
        <button type="button" class="btn btn-app" data-nav-retry="${escapeHtml(href)}"><i class="bi bi-arrow-clockwise me-2"></i>Try again</button>
      </div>
    </div>
  `;
}

export function initNavigation({ user, render }) {
  if (controller) return controller;

  let cleanup = () => {};
  let inFlight = false;
  let pending = null;
  function guard(target) {
    const activeUser = mockApi.currentUser();
    if (!activeUser) {
      window.location.replace(getLoginUrl());
      return false;
    }
    const role = getRoleForPath(target);
    if (role && role !== activeUser.role) {
      redirectToRoleDashboard(activeUser.role);
      return false;
    }
    return true;
  }

  async function load(
    input,
    { replace = false, fromHistory = false, force = false } = {},
  ) {
    const target = new URL(input, window.location.href);
    if (!isWorkspaceUrl(target)) {
      window.location.assign(target.href);
      return;
    }

    const signature = `${target.pathname}${target.search}`;
    const current = `${window.location.pathname}${window.location.search}`;
    if (!force && !fromHistory && signature === current) {
      closeMenus();
      hideOffcanvas();
      window.scrollTo(0, 0);
      return;
    }

    if (!guard(target)) return;

    if (inFlight) {
      pending = { url: target.href, options: { replace, fromHistory, force } };
      return;
    }

    const root = document.getElementById("page-content");
    if (!root) return;

    const activeUser = mockApi.currentUser() || user;
    inFlight = true;
    root.innerHTML = loadingMarkup();

    try {
      const response = await fetch(target.href, {
        headers: { "X-Requested-With": "fetch" },
      });
      if (!response.ok)
        throw new Error(`Request failed with status ${response.status}.`);

      const html = await response.text();
      const documentFragment = new DOMParser().parseFromString(
        html,
        "text/html",
      );
      const next = documentFragment.getElementById("page-content");
      if (!next) throw new Error("The target page is missing #page-content.");

      if (next.dataset.role && next.dataset.role !== activeUser.role) {
        redirectToRoleDashboard(activeUser.role);
        return;
      }

      cleanup();
      closeModal(true);
      closeMenus();
      hideOffcanvas();

      const imported = document.importNode(next, true);
      root.replaceWith(imported);

      const state = { page: imported.dataset.page || "" };
      if (fromHistory || replace) {
        window.history.replaceState(state, "", target.href);
      } else {
        window.history.pushState(state, "", target.href);
      }

      updateShellTitles(
        imported.dataset.title || "Dashboard",
        imported.dataset.subtitle || "",
      );
      updateActiveNav(target.pathname);

      cleanup = (await render(imported, activeUser)) || (() => {});
      window.scrollTo(0, 0);
      window.dispatchEvent(
        new CustomEvent("app:navigated", {
          detail: { url: target.href, page: imported.dataset.page || "" },
        }),
      );
    } catch (error) {
      const errorRoot = document.getElementById("page-content");
      if (errorRoot)
        errorRoot.innerHTML = errorMarkup(error.message, target.href);
    } finally {
      inFlight = false;
      if (pending) {
        const next = pending;
        pending = null;
        load(next.url, next.options);
      }
    }
  }

  document.addEventListener("click", (event) => {
    const retry = event.target.closest("[data-nav-retry]");
    if (retry) {
      event.preventDefault();
      load(retry.dataset.navRetry, { force: true });
      return;
    }

    const anchor = event.target.closest("a[href]");
    if (!anchor || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    if (anchor.target && anchor.target !== "_self") return;
    if (anchor.hasAttribute("download") || anchor.rel === "external") return;

    const target = new URL(anchor.href, window.location.href);
    if (target.origin !== window.location.origin || !isWorkspaceUrl(target))
      return;

    event.preventDefault();
    load(target);
  });

  window.addEventListener("popstate", () => {
    load(window.location.href, { fromHistory: true, force: true });
  });

  controller = {
    load,
    setCleanup(value) {
      cleanup = typeof value === "function" ? value : () => {};
    },
    getCleanup() {
      return cleanup;
    },
  };
  return controller;
}

export function navigateTo(url, options = {}) {
  if (!controller) {
    window.location.assign(new URL(url, window.location.href).href);
    return;
  }
  return controller.load(url, options);
}
