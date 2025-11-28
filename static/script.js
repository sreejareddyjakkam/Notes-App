const API_BASE = "/api/notes";

const notesContainer = document.getElementById("notes");
const emptyState = document.getElementById("empty-state");
const form = document.getElementById("note-form");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const saveBtn = document.getElementById("save-btn");
const formModeLabel = document.getElementById("form-mode");

// track whether we are editing or creating
let editingId = null;

function handleAuthError(res) {
  if (res.status === 401) {
    window.location.href = "/login";
    return true;
  }
  return false;
}

function setCreateMode() {
  editingId = null;
  formModeLabel.textContent = "Mode: Create new note";
  saveBtn.textContent = "Save Note";
  titleInput.value = "";
  contentInput.value = "";
}

function setEditMode(note) {
  editingId = note.id;
  formModeLabel.textContent = `Mode: Editing note #${note.id}`;
  saveBtn.textContent = "Update Note";
  titleInput.value = note.title || "";
  contentInput.value = note.content || "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function fetchNotes() {
  const res = await fetch(API_BASE);
  if (handleAuthError(res)) return;
  if (!res.ok) {
    alert("Failed to load notes");
    return;
  }
  const notes = await res.json();
  renderNotes(notes);
}

function renderNotes(notes) {
  notesContainer.innerHTML = "";

  if (!notes.length) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  notes.forEach((note) => {
    const card = document.createElement("div");
    card.className = "note-card";

    const main = document.createElement("div");
    main.className = "note-main";

    const titleEl = document.createElement("div");
    titleEl.className = "note-title";
    titleEl.textContent = note.title || "Untitled";

    const contentEl = document.createElement("div");
    contentEl.className = "note-content";
    contentEl.textContent = note.content;

    const metaEl = document.createElement("div");
    metaEl.className = "note-meta";
    metaEl.textContent = `Created at: ${note.created_at || "N/A"}`;

    main.appendChild(titleEl);
    main.appendChild(contentEl);
    main.appendChild(metaEl);

    const actions = document.createElement("div");
    actions.className = "note-actions";

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "edit-btn";
    editBtn.onclick = () => setEditMode(note);

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";
    deleteBtn.onclick = () => deleteNote(note.id);

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    card.appendChild(main);
    card.appendChild(actions);

    notesContainer.appendChild(card);
  });
}

async function deleteNote(id) {
  if (!confirm("Delete this note?")) return;
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  if (handleAuthError(res)) return;
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    alert(data.error || "Failed to delete note");
    return;
  }

  if (editingId === id) {
    setCreateMode();
  }

  fetchNotes();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!content) {
    alert("Note content cannot be empty");
    return;
  }

  saveBtn.disabled = true;

  try{
    // if editingId is set → update note, else create new
    const url = editingId ? `${API_BASE}/${editingId}` : API_BASE;
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    });

    if (handleAuthError(res)) return;

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Failed to save note");
    } else {
      setCreateMode();
      fetchNotes();
    }
  } catch (err) {
    console.error(err);
    alert("Network error");
  } finally {
    saveBtn.disabled = false;
  }
});

// Initial state
setCreateMode();
fetchNotes();
