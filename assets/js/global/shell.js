import { mockApi } from "./api.js";
import { escapeHtml, relativeTime, wait } from "./utils.js";
import { showAuthModal, toast } from "./components/ui.js";
import { cycleTheme, refreshThemeIcon } from "./theme.js";
import { navigateTo } from "./layout/navigation.js";
import { getContactsUrl } from "../routes/routes.js";

let initialized = false;

function notificationMarkup(notification) {
  return `
    <div class="notification-item ${notification.read ? "" : "unread"}">
      <div class="activity-icon flex-shrink-0"><i class="bi ${escapeHtml(notification.icon || "bi-bell")}"></i></div>
      <div class="min-w-0 flex-grow-1">
        <strong class="d-block" style="font-size:.8rem">${escapeHtml(notification.title)}</strong>
        <small>${escapeHtml(notification.message)}</small>
        <small>${relativeTime(notification.createdAt)}</small>
      </div>
      ${notification.read ? "" : `<button type="button" class="btn btn-sm btn-app-soft flex-shrink-0" data-notification-id="${escapeHtml(notification.id)}" style="font-size:.68rem">Read</button>`}
    </div>
  `;
}

async function loadNotifications(user) {
  const list = document.getElementById("notification-list");
  const count = document.getElementById("notification-count");
  if (!list) return;
  try {
    const notifications = await mockApi.getNotifications(user);
    const unread = notifications.filter((item) => !item.read).length;
    list.innerHTML = notifications.length
      ? notifications.map(notificationMarkup).join("")
      : '<div class="text-app-muted small p-3 text-center">You are all caught up.</div>';
    if (count) {
      count.textContent = String(unread);
      count.classList.toggle("d-none", unread === 0);
    }
  } catch (error) {
    list.innerHTML = `<div class="text-app-muted small p-3 text-center">${escapeHtml(error.message)}</div>`;
  }
}

export function initShellInteractions(user) {
  if (initialized) return;
  initialized = true;
  refreshThemeIcon();

  document
    .querySelectorAll('[data-action="toggle-sidebar"]')
    .forEach((button) => {
      button.addEventListener("click", () => {
        const element = document.getElementById("mobileSidebar");
        if (element && window.bootstrap) {
          window.bootstrap.Offcanvas.getOrCreateInstance(element).show();
        }
      });
    });

  document.querySelectorAll('[data-action="cycle-theme"]').forEach((button) => {
    button.addEventListener("click", async () => {
      const theme = cycleTheme();
      refreshThemeIcon();
      toast(`Theme switched to ${theme}.`, "success", "Appearance");
    });
  });

  document.querySelectorAll('[data-action="logout"]').forEach((button) => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      showAuthModal("loading", {
        title: "Signing out",
        message: "Ending your session safely…",
      });
      try {
        await Promise.all([mockApi.logout(), wait(500)]);
        showAuthModal("success", {
          title: "Signed out",
          message: "You have been signed out. Redirecting to sign in…",
        });
        await wait(800);
        window.location.href = new URL(
          "../auth/login.html",
          window.location.href,
        ).href;
      } catch (error) {
        showAuthModal("fail", {
          title: "Sign out failed",
          message: error.message,
        });
        button.disabled = false;
      }
    });
  });

  const notificationDropdown = document.getElementById("notificationDropdown");
  if (notificationDropdown) {
    notificationDropdown.addEventListener("show.bs.dropdown", () =>
      loadNotifications(user),
    );
  }

  document.addEventListener("click", async (event) => {
    const readButton = event.target.closest("[data-notification-id]");
    if (readButton) {
      await mockApi.markNotificationRead(readButton.dataset.notificationId);
      await loadNotifications(user);
      return;
    }
    const markAll = event.target.closest('[data-action="mark-all-read"]');
    if (markAll) {
      await mockApi.markAllNotificationsRead();
      await loadNotifications(user);
      toast("All notifications marked as read.", "success", "Notifications");
    }
  });

  const searchInput = document.getElementById("topbar-search");
  if (searchInput) {
    const initial = new URLSearchParams(window.location.search).get("q") || "";
    searchInput.value = initial;
    searchInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        navigateTo(getContactsUrl(user.role, searchInput.value.trim()));
      }
    });
    searchInput.addEventListener("input", () => {
      window.dispatchEvent(
        new CustomEvent("app:search", { detail: { query: searchInput.value } }),
      );
    });

    window.addEventListener("app:navigated", (event) => {
      const query = new URL(
        event.detail.url,
        window.location.href,
      ).searchParams.get("q");
      if (query !== null) searchInput.value = query;
    });
  }
}
