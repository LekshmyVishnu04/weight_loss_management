
document.addEventListener("DOMContentLoaded", function () {

    const signupForm = document.getElementById("signupForm");

    if (signupForm) {

        signupForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const username = document.getElementById("username").value;
            const email = document.getElementById("signup-email").value;
            const password = document.getElementById("signup-password").value;

            const errorMessage = document.getElementById("signup-error");
            const successMessage = document.getElementById("signup-success");

            errorMessage.textContent = "";
            successMessage.textContent = "";

            try {

                const response = await fetch("/auth/signup", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        username: username,
                        email: email,
                        password: password
                    })

                });

                const data = await response.json();

                if (response.ok) {

                    successMessage.textContent = "Registration successful! Please login.";

                    signupForm.reset();

                } else {

                    errorMessage.textContent = data.detail || "Signup failed";

                }

            } catch (error) {

                errorMessage.textContent = "Unable to connect to server.";

            }

        });

    }

});


document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const email = document.getElementById("login-email").value;
            const password = document.getElementById("login-password").value;

            const errorMessage = document.getElementById("login-error");

            errorMessage.textContent = "";

            try {

                const formData = new URLSearchParams();

                formData.append("username", email);
                formData.append("password", password);

                const response = await fetch("/auth/login", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },

                    body: formData

                });

                const data = await response.json();

                if (response.ok) {

                    // Store JWT token
                    sessionStorage.setItem(
                        "access_token",
                        data.access_token
                    );

                    // Redirect to dashboard
                    window.location.href = "/dashboard";

                } else {

                    errorMessage.textContent =
                        data.detail || "Invalid email or password";

                }

            } catch (error) {

                errorMessage.textContent =
                    "Unable to connect to server.";

            }

        });

    }

});


document.addEventListener("DOMContentLoaded", async function () {

    const currentWeightElement =
        document.getElementById("current-weight");

    if (!currentWeightElement) return;

    const token = sessionStorage.getItem("access_token");

    if (!token) {
        window.location.href = "/";
        return;
    }

    try {

        const response = await fetch("/weights/", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            sessionStorage.removeItem("access_token");
            window.location.href = "/";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load weight records");
        }

        const records = await response.json();

        if (records.length > 0) {

            document.getElementById("current-weight").textContent =
                records[0].weight + " kg";

        }

        if (records.length > 1) {

            const current = records[0].weight;
            const previous = records[1].weight;

            document.getElementById("previous-weight").textContent =
                previous + " kg";

            const difference = current - previous;

            document.getElementById("weight-change").textContent =
                (difference > 0 ? "+" : "") +
                difference.toFixed(2) + " kg";

        }

    } catch (error) {

        document.getElementById("dashboard-error").textContent =
            error.message;

    }

});

document.addEventListener("DOMContentLoaded", function () {

    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", function () {

            sessionStorage.removeItem("access_token");

            window.location.href = "/";

        });

    }

});

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("addWeightForm");

    if (!form) return;

    const token = sessionStorage.getItem("access_token");

    if (!token) {
        window.location.href = "/";
        return;
    }

    // Set today's date by default
    document.getElementById("weight-date").value =
        new Date().toLocaleDateString("en-CA");

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const weight = parseFloat(
            document.getElementById("weight").value
        );

        const date = document.getElementById("weight-date").value;

        const error = document.getElementById("weight-error");
        const success = document.getElementById("weight-success");

        error.textContent = "";
        success.textContent = "";

        try {

            const response = await fetch("/weights/", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    weight: weight,
                    date: date
                })

            });

            const data = await response.json();

            if (response.ok) {

                success.textContent = "Weight saved successfully!";

                form.reset();

                setTimeout(() => {
                    window.location.href = "/dashboard";
                }, 1000);

            } else if (response.status === 401) {

                sessionStorage.removeItem("access_token");
                window.location.href = "/";

            } else {

                error.textContent = data.detail || "Unable to save weight";

            }

        } catch (err) {

            error.textContent = "Unable to connect to server.";

        }

    });

});


document.addEventListener("DOMContentLoaded", function () {

    const weightList = document.getElementById("weight-list");

    if (!weightList) return;

    const token = sessionStorage.getItem("access_token");

    if (!token) {
        window.location.href = "/";
        return;
    }

    async function loadWeightHistory(selectedDate = "") {

        const error = document.getElementById("history-error");

        error.textContent = "";
        weightList.innerHTML = "";

        try {

            let url = "/weights/";

            if (selectedDate) {
                url += `?start_date=${selectedDate}&end_date=${selectedDate}`;
            }

            const response = await fetch(url, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (response.status === 401) {
                sessionStorage.removeItem("access_token");
                window.location.href = "/";
                return;
            }

            const records = await response.json();

            if (!response.ok) {
                throw new Error(records.detail || "Unable to load records");
            }

            if (records.length === 0) {
                weightList.innerHTML =
                    `<tr><td colspan="5">No weight records found</td></tr>`;
                return;
            }

            records.forEach(record => {

                const row = document.createElement("tr");

                const idCell = document.createElement("td");
                idCell.textContent = record.id;

                const dateCell = document.createElement("td");
                dateCell.textContent = record.date;

                const weightCell = document.createElement("td");
                weightCell.textContent = `${record.weight} kg`;

                const addedCell = document.createElement("td");
                addedCell.textContent = record.created_at
                    ? new Date(record.created_at).toLocaleString()
                    : "-";

                const actionCell = document.createElement("td");

                const editButton = document.createElement("button");
                editButton.textContent = "Edit";
                editButton.className = "btn";
                editButton.onclick = () => {
                    window.location.href = `/edit-weight-page/${record.id}`;
                };

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete";
                deleteButton.className = "logout-btn";
                deleteButton.onclick = () => deleteWeight(record.id);

                actionCell.append(editButton, deleteButton);

                row.append(
                    idCell,
                    dateCell,
                    weightCell,
                    addedCell,
                    actionCell
                );

                weightList.appendChild(row);

            });

        } catch (err) {

            error.textContent = err.message;

        }
    }

    async function deleteWeight(id) {

        if (!confirm("Are you sure you want to delete this record?")) {
            return;
        }

        try {

            const response = await fetch(`/weights/${id}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (response.ok) {
                alert("Weight record deleted successfully");
                loadWeightHistory(
                    document.getElementById("search-date").value
                );
            } else {
                alert(data.detail || "Unable to delete record");
            }

        } catch (err) {
            alert("Unable to connect to server");
        }
    }

    document.getElementById("search-button").addEventListener("click", function () {
        loadWeightHistory(
            document.getElementById("search-date").value
        );
    });

    document.getElementById("clear-search").addEventListener("click", function () {
        document.getElementById("search-date").value = "";
        loadWeightHistory();
    });

    loadWeightHistory();

});
