const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

const params = new URLSearchParams(
    window.location.search
);

const leadId = params.get("id");

if (!leadId) {
    alert("Lead ID is missing.");
    window.location.href = "dashboard.html";
}

const leadInfo = document.getElementById("leadInfo");
const notesContainer = document.getElementById("notesContainer");
const noteText = document.getElementById("noteText");

async function loadLead() {
    try {
        const response = await fetch(
            `${API_URL}/leads/${leadId}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        if (
            response.status === 401 ||
            response.status === 403
        ) {
            localStorage.removeItem("token");
            window.location.href =
                "login.html";
            return;
        }
        if (!response.ok) {
            throw new Error(
                "Lead not found"
            );
        }
        const lead =
            await response.json();
        displayLeadInfo(lead);
        displayNotes(lead.notes);
    } catch (error) {
        console.error(error);
        alert(
            "Unable to load lead details."
        );
    }
}

function displayLeadInfo(lead) {
    leadInfo.innerHTML = `
        <p>
            <strong>Name:</strong>
            ${lead.name}
        </p>
        <p>
            <strong>Email:</strong>
            ${lead.email}
        </p>
        <p>
            <strong>Phone:</strong>
            ${lead.phone || "-"}
        </p>
        <p>
            <strong>Source:</strong>
            ${lead.source || "-"}
        </p>
        <p>
            <strong>Status:</strong>
            ${lead.status}
        </p>
        <p>
            <strong>Created:</strong>
            ${new Date(
                lead.created_at
            ).toLocaleString()}
        </p>
    `;
}
function displayNotes(notes) {
    notesContainer.innerHTML = "";
    if (!notes || notes.length === 0) {
        notesContainer.innerHTML = `
            <div class="note">
                No follow-up notes yet.
            </div>
        `;
        return;
    }
    notes.forEach((note) => {
        const noteDiv =
            document.createElement("div");
        noteDiv.classList.add("note");
        noteDiv.innerHTML = `
            <p>${note.note}</p>
            <small>
                ${new Date(
                    note.created_at
                ).toLocaleString()}
            </small>
        `;
        notesContainer.appendChild(
            noteDiv
        );
    });
}
async function addNote() {
    const note =
        noteText.value.trim();
    if (!note) {
        alert(
            "Please enter a note."
        );
        return;
    }
    try {
        const response = await fetch(
            `${API_URL}/leads/${leadId}/notes`,
            {
                method: "POST",
                headers: {
                    "Content-Type":
                        "application/json",
                    Authorization:
                        `Bearer ${token}`
                },
                body: JSON.stringify({
                    note
                })
            }
        );
        if (!response.ok) {
            throw new Error(
                "Failed to add note"
            );
        }
        noteText.value = "";
        await loadLead();
    } catch (error) {
        console.error(error);
        alert(
            "Could not save note."
        );
    }
}
loadLead();