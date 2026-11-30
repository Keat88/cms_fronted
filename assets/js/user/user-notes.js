import { mockApi } from "../global/api.js";
import {
  confirmDialog,
  emptyState,
  openModal,
  toast,
} from "../global/components/ui.js";
import { escapeHtml, relativeTime } from "../global/utils.js";

let user = null;
let notes = [];
let contacts = [];

export async function initUserNotes(currentUser) {
  user = currentUser;
  const body = document.getElementById("note-body");
  body.addEventListener("input", () => {
    body.classList.remove("is-invalid-app");
    document.getElementById("note-body-error").textContent = "";
  });

  document
    .getElementById("note-form")
    .addEventListener("submit", async (event) => {
      event.preventDefault();
      const content = body.value.trim();
      if (!content) {
        body.classList.add("is-invalid-app");
        document.getElementById("note-body-error").textContent =
          "Write something before saving.";
        body.focus();
        return;
      }
      const button = event.submitter;
      button.disabled = true;
      try {
        await mockApi.createNote(user.id, {
          title: document.getElementById("note-title").value.trim(),
          body: content,
          contactId: document.getElementById("note-contact").value,
        });
        event.target.reset();
        toast("Note saved.", "success", "Created");
        await loadNotes();
      } catch (error) {
        toast(error.message, "error", "Unable to create");
      } finally {
        button.disabled = false;
      }
    });

  await loadNotes();
}

async function loadNotes() {
  try {
    const [allNotes, allContacts] = await Promise.all([
      mockApi.getNotes(user.id),
      mockApi.getContacts({ ownerId: user.id }),
    ]);
    notes = allNotes;
    contacts = allContacts;
    const select = document.getElementById("note-contact");
    select.innerHTML =
      '<option value="">No contact</option>' +
      contacts
        .map(
          (contact) =>
            `<option value="${contact.id}">${escapeHtml(contact.name)}</option>`,
        )
        .join("");
    renderNotes();
  } catch (error) {
    document.getElementById("notes-list").innerHTML =
      `<div class="alert alert-danger">${escapeHtml(error.message)}</div>`;
  }
}

function contactName(contactId) {
  return contacts.find((item) => item.id === contactId)?.name || "";
}

function renderNotes() {
  document.getElementById("note-count").textContent = String(notes.length);
  const root = document.getElementById("notes-list");
  if (!notes.length) {
    root.innerHTML = emptyState({
      icon: "bi-journal-text",
      title: "No notes yet",
      message: "Create a note to remember a detail or follow-up.",
    });
    return;
  }
  root.innerHTML = `
    <div class="row g-3">
      ${notes
        .map(
          (note) => `
        <div class="col-12 col-md-6">
          <article class="app-card note-card p-3 h-100">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <h3 style="font-size:.92rem;font-weight:800;margin:0">${escapeHtml(note.title)}</h3>
              <div class="d-flex gap-1">
                <button type="button" class="btn btn-icon" data-edit="${note.id}" aria-label="Edit note"><i class="bi bi-pencil"></i></button>
                <button type="button" class="btn btn-icon danger" data-delete="${note.id}" aria-label="Delete note"><i class="bi bi-trash3"></i></button>
              </div>
            </div>
            ${note.contactId ? `<span class="tag-chip mb-2"><i class="bi bi-person me-1"></i>${escapeHtml(contactName(note.contactId))}</span>` : ""}
            <p class="mb-3">${escapeHtml(note.body)}</p>
            <div class="text-app-muted" style="font-size:.7rem"><i class="bi bi-clock me-1"></i>${relativeTime(note.updatedAt)}</div>
          </article>
        </div>
      `,
        )
        .join("")}
    </div>
  `;

  root.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () =>
      openEditModal(notes.find((item) => item.id === button.dataset.edit)),
    );
  });
  root.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      const note = notes.find((item) => item.id === button.dataset.delete);
      if (!note) return;
      confirmDialog({
        title: "Delete note",
        message: `${note.title} will be permanently removed.`,
        confirmLabel: "Delete note",
        onConfirm: async () => {
          await mockApi.deleteNote(note.id);
          await loadNotes();
          toast("Note deleted.", "success", "Removed");
        },
      });
    });
  });
}

function openEditModal(note) {
  if (!note) return;
  openModal({
    title: "Edit note",
    size: "modal-md",
    body: `
      <div class="mb-3"><label class="form-label" for="edit-note-title">Title</label><input class="form-control" id="edit-note-title" value="${escapeHtml(note.title)}"></div>
      <div class="mb-3"><label class="form-label" for="edit-note-contact">Associated contact</label><select class="form-select" id="edit-note-contact"><option value="">No contact</option>${contacts.map((contact) => `<option value="${contact.id}" ${contact.id === note.contactId ? "selected" : ""}>${escapeHtml(contact.name)}</option>`).join("")}</select></div>
      <div class="mb-1"><label class="form-label" for="edit-note-body">Note</label><textarea class="form-control" id="edit-note-body" rows="6">${escapeHtml(note.body)}</textarea><div class="field-error" id="edit-note-body-error"></div></div>
    `,
    confirmLabel: "Save changes",
    onConfirm: async (modal) => {
      const bodyInput = modal.querySelector("#edit-note-body");
      const content = bodyInput.value.trim();
      if (!content) {
        bodyInput.classList.add("is-invalid-app");
        modal.querySelector("#edit-note-body-error").textContent =
          "Note content is required.";
        return false;
      }
      await mockApi.updateNote(note.id, {
        title: modal.querySelector("#edit-note-title").value.trim(),
        body: content,
        contactId: modal.querySelector("#edit-note-contact").value,
      });
      await loadNotes();
      toast("Note updated.", "success", "Saved");
    },
  });
}
