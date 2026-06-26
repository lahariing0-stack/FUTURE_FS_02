const API_URL = "http://localhost:5000/api";

const loginForm = document.getElementById("loginForm");
const messageBox = document.getElementById("message");

const existingToken = localStorage.getItem("token");

if (existingToken) {
    window.location.href = "dashboard.html";
}

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    messageBox.innerHTML = "Logging in...";
    try {
        const response = await fetch(
            `${API_URL}/auth/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            }
        );
        const data = await response.json();
        if (!response.ok) {
            messageBox.style.color = "red";
            messageBox.innerHTML =
                data.message || "Login failed";
            return;
        }
        localStorage.setItem(
            "token",
            data.token
        );
        messageBox.style.color = "green";
        messageBox.innerHTML =
            "Login successful!";
        setTimeout(() => {
            window.location.href =
                "dashboard.html";
        }, 1000);
    } catch (error) {
        console.error(error);
        messageBox.style.color = "red";
        messageBox.innerHTML =
            "Server connection failed.";
    }
});