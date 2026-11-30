import { mockApi } from "./api.js";
import { updateShellUser } from "./components/components.js";
import { toast } from "./components/ui.js";
import { formatDate, isValidEmail } from "./utils.js";

function setError(inputId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(`${inputId}-error`);
  if (input) input.classList.add("is-invalid-app");
  if (error) {
    error.textContent = message;
    error.classList.add("show");
  }
}

function clearError(inputId) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(`${inputId}-error`);
  if (input) input.classList.remove("is-invalid-app");
  if (error) {
    error.textContent = "";
    error.classList.remove("show");
  }
}

export function initAccountPage(user) {
  let photoRemoved = false;

  document.getElementById("profile-name").value = user.name;
  document.getElementById("profile-email").value = user.email;
  document.getElementById("profile-phone").value = user.phone || "";
  document.getElementById("profile-company").value = user.company || "";
  document.getElementById("profile-location").value = user.location || "";
  document.getElementById("profile-bio").value = user.bio || "";
  document.getElementById("account-created").textContent = formatDate(
    user.joinedAt,
  );
  document.getElementById("account-role").textContent = user.role;
  document.getElementById("avatar-initials").textContent = user.name
    .slice(0, 2)
    .toUpperCase();
  if (user.avatar) {
    document.getElementById("profile-photo").src = user.avatar;
    document.getElementById("profile-photo").classList.remove("d-none");
    document.getElementById("avatar-initials").classList.add("d-none");
  }

  const fields = [
    "profile-name",
    "profile-email",
    "profile-phone",
    "profile-company",
    "profile-location",
    "profile-bio",
  ];
  fields.forEach((id) =>
    document.getElementById(id).addEventListener("input", () => clearError(id)),
  );

  document
    .getElementById("profile-form")
    .addEventListener("submit", async (event) => {
      event.preventDefault();
      fields.forEach(clearError);
      const name = document.getElementById("profile-name").value.trim();
      const email = document.getElementById("profile-email").value.trim();
      let valid = true;
      if (name.length < 2) {
        setError("profile-name", "Enter your full name.");
        valid = false;
      }
      if (!isValidEmail(email)) {
        setError("profile-email", "Enter a valid email address.");
        valid = false;
      }
      if (!valid) return;

      const button = event.submitter;
      button.disabled = true;
      const original = button.innerHTML;
      button.innerHTML =
        '<span class="spinner-border spinner-border-sm me-2"></span>Saving…';
      try {
        await mockApi.updateProfile(user.id, {
          name,
          email,
          phone: document.getElementById("profile-phone").value,
          company: document.getElementById("profile-company").value,
          location: document.getElementById("profile-location").value,
          bio: document.getElementById("profile-bio").value,
          avatar: photoRemoved
            ? ""
            : document
                  .getElementById("profile-photo")
                  .src.startsWith("data:image")
              ? document.getElementById("profile-photo").src
              : user.avatar,
        });
        const updatedUser = mockApi.currentUser();
        if (updatedUser) Object.assign(user, updatedUser);
        photoRemoved = false;
        updateShellUser(user);
        document.getElementById("profile-summary-name").textContent = user.name;
        document.getElementById("profile-summary-email").textContent =
          user.email;
        toast("Your profile has been updated.", "success", "Profile saved");
      } catch (error) {
        toast(error.message, "error", "Update failed");
      } finally {
        button.disabled = false;
        button.innerHTML = original;
      }
    });

  document.getElementById("photo-input").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Choose an image file.", "error", "Invalid file");
      return;
    }
    if (file.size > 1024 * 1024) {
      toast(
        "Please choose an image smaller than 1 MB for this demo.",
        "error",
        "File too large",
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const photo = document.getElementById("profile-photo");
      photoRemoved = false;
      photo.src = reader.result;
      photo.classList.remove("d-none");
      document.getElementById("avatar-initials").classList.add("d-none");
      toast(
        "Photo selected. Save your profile to keep it.",
        "success",
        "Photo updated",
      );
    };
    reader.onerror = () =>
      toast("That image could not be read.", "error", "Invalid file");
    reader.readAsDataURL(file);
  });

  document.getElementById("remove-photo").addEventListener("click", () => {
    const photo = document.getElementById("profile-photo");
    photoRemoved = true;
    photo.src = "";
    photo.classList.add("d-none");
    document.getElementById("avatar-initials").classList.remove("d-none");
    document.getElementById("photo-input").value = "";
    toast(
      "Photo removed from the form. Save your profile to apply.",
      "success",
      "Photo removed",
    );
  });

  const passwordFields = [
    "current-password",
    "new-password",
    "confirm-new-password",
  ];
  passwordFields.forEach((id) =>
    document.getElementById(id).addEventListener("input", () => clearError(id)),
  );

  document.querySelectorAll("[data-password-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      button.innerHTML = `<i class="bi ${showing ? "bi-eye" : "bi-eye-slash"}"></i>`;
    });
  });

  document
    .getElementById("password-form")
    .addEventListener("submit", async (event) => {
      event.preventDefault();
      passwordFields.forEach(clearError);
      const currentPassword = document.getElementById("current-password").value;
      const newPassword = document.getElementById("new-password").value;
      const confirmPassword = document.getElementById(
        "confirm-new-password",
      ).value;
      let valid = true;
      if (!currentPassword) {
        setError("current-password", "Enter your current password.");
        valid = false;
      }
      if (newPassword.length < 8) {
        setError("new-password", "Use at least 8 characters.");
        valid = false;
      }
      if (newPassword !== confirmPassword) {
        setError("confirm-new-password", "Passwords do not match.");
        valid = false;
      }
      if (!valid) return;

      const button = event.submitter;
      button.disabled = true;
      try {
        await mockApi.changePassword(user.id, currentPassword, newPassword);
        event.target.reset();
        toast("Your password has been changed.", "success", "Password updated");
      } catch (error) {
        setError("current-password", error.message);
        toast(error.message, "error", "Password change failed");
      } finally {
        button.disabled = false;
      }
    });
  document.getElementById("profile-summary-name").textContent = user.name;
  document.getElementById("profile-summary-email").textContent = user.email;
  document.getElementById("profile-summary-role").textContent = user.role;
  document
    .getElementById("profile-summary")
    .setAttribute("aria-label", user.name);
}
