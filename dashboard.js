const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

let allLeads = [];

const tableBody =
    document.querySelector("#leadTable tbody");

const searchInput =
    document.getElementById("searchInput");

const logoutBtn =
    document.getElementById("logoutBtn");

async function loadLeads() {
    try {
        const response = await fetch(
            `${API_URL}/leads`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        if (response.status === 401 ||
            response.status === 403) {
            localStorage.removeItem("token");
            window.location.href =
                "login.html";
            return;
        }
        allLeads = await response.json();
        renderLeads(allLeads);
        updateStatistics();
    } catch (error) {
        console.error(error);
        alert("Failed to load leads.");
    }
}
function renderLeads(leads) {
    tableBody.innerHTML = "";
    if (leads.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">
                    No leads found
                </td>
            </tr>
        `;
        return;
    }
    leads.forEach((lead) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${lead.id}</td>
            <td>${lead.name}</td>
            <td>${lead.email}</td>
            <td>${lead.phone || "-"}</td>
            <td>${lead.source || "-"}</td>
            <td>
                <select
                    onchange="updateStatus(${lead.id}, this.value)"
                >
                    <option
                        value="New"
                        ${lead.status === "New" ? "selected" : ""}
                    >
                        New
                    </option>
                    <option
                        value="Contacted"
                        ${lead.status === "Contacted" ? "selected" : ""}
                    >
                        Contacted
                    </option>
                    <option
                        value="Converted"
                        ${lead.status === "Converted" ? "selected" : ""}
                    >
                        Converted
                    </option>
                </select>
            </td>
            <td>
                ${new Date(
                    lead.created_at
                ).toLocaleDateString()}
            </td>
            <td>
                <a href="lead.html?id=${lead.id}">
                    View
                </a>
            </td>
        `;
        tableBody.appendChild(row);
    });
}
async function updateStatus(id, status) {
    try {
        const response = await fetch(
            `${API_URL}/leads/${id}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type":
                        "application/json",
                    Authorization:
                        `Bearer ${token}`
                },

                body: JSON.stringify({
                    status
                })
            }
        );
        if (!response.ok) {
            throw new Error(
                "Failed to update status"
            );
        }
        await loadLeads();
    } catch (error) {
        console.error(error);
        alert(
            "Could not update lead status."
        );
    }
}
function updateStatistics() {
    const total =
        allLeads.length;
    const newLeads =
        allLeads.filter(
            lead => lead.status === "New"
        ).length;
    const contacted =
        allLeads.filter(
            lead => lead.status === "Contacted"
        ).length;
    const converted =
        allLeads.filter(
            lead => lead.status === "Converted"
        ).length;
    document.getElementById(
        "totalLeads"
    ).textContent = total;
    document.getElementById(
        "newLeads"
    ).textContent = newLeads;
    document.getElementById(
        "contactedLeads"
    ).textContent = contacted;
    document.getElementById(
        "convertedLeads"
    ).textContent = converted;
}
searchInput.addEventListener(
    "input",
    function () {
        const keyword =
            this.value.toLowerCase();
        const filtered =
            allLeads.filter((lead) => {
                return (
                    lead.name
                        .toLowerCase()
                        .includes(keyword)
                    ||
                    lead.email
                        .toLowerCase()
                        .includes(keyword)
                    ||
                    (lead.phone || "")
                        .toLowerCase()
                        .includes(keyword)
                );
            });
        renderLeads(filtered);
    }
);
logoutBtn.addEventListener(
    "click",
    () => {
        const confirmLogout =
            confirm(
                "Are you sure you want to logout?"
            );
        if (!confirmLogout)
            return;
        localStorage.removeItem("token");
        window.location.href =
            "login.html";
    }
);
loadLeads();