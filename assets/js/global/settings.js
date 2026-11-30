import { mockApi } from "./api.js";
import { confirmDialog, showAuthModal, toast } from "./components/ui.js";
import { getTheme, refreshThemeIcon, setTheme } from "./theme.js";
import { wait } from "./utils.js";

export async function initSettingsPage(user) {
  const role = user.role;

  if (role === "ADMIN") {
    document
      .querySelectorAll("[data-user-only]")
      .forEach((element) => element.classList.add("d-none"));
  }

  const settings = await mockApi.getSettings(user.id);
  const theme = getTheme();
  document.querySelector(`input[name="theme"][value="${theme}"]`).checked =
    true;
  document.getElementById("density").value = settings.density || "comfortable";
  document.getElementById("language").value = settings.language || "en";
  document.getElementById("email-notifications").checked =
    settings.emailNotifications !== false;
  document.getElementById("desktop-notifications").checked =
    settings.desktopNotifications !== false;
  document.getElementById("birthday-notifications").checked =
    settings.birthdayReminders !== false;
  document.getElementById("weekly-digest").checked = Boolean(
    settings.weeklyDigest,
  );
  document.getElementById("reminder-lead-days").value =
    settings.reminderLeadDays || 7;

  document.querySelectorAll('input[name="theme"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.checked) {
        setTheme(radio.value);
        refreshThemeIcon();
        toast(
          `${radio.value.charAt(0).toUpperCase() + radio.value.slice(1)} theme applied.`,
          "success",
          "Appearance",
        );
      }
    });
  });

  document
    .getElementById("settings-form")
    .addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = event.submitter;
      button.disabled = true;
      const original = button.innerHTML;
      button.innerHTML =
        '<span class="spinner-border spinner-border-sm me-2"></span>Saving…';
      try {
        await mockApi.updateSettings(user.id, {
          theme: document.querySelector('input[name="theme"]:checked').value,
          density: document.getElementById("density").value,
          language: document.getElementById("language").value,
          emailNotifications: document.getElementById("email-notifications")
            .checked,
          desktopNotifications: document.getElementById("desktop-notifications")
            .checked,
          birthdayReminders: document.getElementById("birthday-notifications")
            .checked,
          weeklyDigest: document.getElementById("weekly-digest").checked,
          reminderLeadDays: Number(
            document.getElementById("reminder-lead-days").value,
          ),
        });
        toast("Your preferences have been saved.", "success", "Settings saved");
      } catch (error) {
        toast(error.message, "error", "Save failed");
      } finally {
        button.disabled = false;
        button.innerHTML = original;
      }
    });

  document.getElementById("reset-demo").addEventListener("click", () => {
    confirmDialog({
      title: "Reset demo data",
      message:
        "This restores the sample users, contacts and notes, and signs you out.",
      confirmLabel: "Reset demo",
      onConfirm: async () => {
        showAuthModal("loading", {
          title: "Resetting demo data",
          message: "Preparing a fresh workspace…",
        });
        try {
          await mockApi.resetDemoData();
          await Promise.all([mockApi.logout(), wait(500)]);
          showAuthModal("success", {
            title: "Reset complete",
            message: "Demo data is restored. Redirecting to sign in…",
          });
          await wait(800);
          window.location.href = "../auth/login.html";
        } catch (error) {
          showAuthModal("fail", {
            title: "Reset failed",
            message: error.message,
          });
          return false;
        }
      },
    });
  });
}
