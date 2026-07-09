// ======================================
// Document Tools Frontend
// script.js
// ======================================

// Elements
const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");
const dropZone = document.getElementById("dropZone");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const resultArea = document.getElementById("resultArea");
const toolTitle = document.getElementById("toolTitle");

let currentTool = "merge";

// ================================
// Select Tool
// ================================
document.querySelectorAll("nav button").forEach(button => {

    button.addEventListener("click", () => {

        currentTool = button.dataset.tool;

        toolTitle.textContent = button.textContent;

        document.querySelectorAll("nav button").forEach(btn => {
            btn.style.background = "#1f4db8";
        });

        button.style.background = "#28a745";

        resultArea.innerHTML =
            "<p><strong>Selected Tool:</strong> " +
            button.textContent +
            "</p>";

    });

});

// ================================
// Drag Events
// ================================

dropZone.addEventListener("dragover", (e) => {

    e.preventDefault();

    dropZone.style.background = "#eef5ff";

});

dropZone.addEventListener("dragleave", () => {

    dropZone.style.background = "#ffffff";

});

dropZone.addEventListener("drop", (e) => {

    e.preventDefault();

    dropZone.style.background = "#ffffff";

    fileInput.files = e.dataTransfer.files;

});

// ================================
// Upload Button
// ================================

uploadBtn.addEventListener("click", uploadFiles);

// ================================
// Upload Function
// ================================

async function uploadFiles() {

    if (fileInput.files.length === 0) {

        alert("Please choose file(s).");

        return;

    }

    const formData = new FormData();

    for (let file of fileInput.files) {

        formData.append("files", file);

    }

    progressBar.value = 0;
    progressText.textContent = "0%";

    resultArea.innerHTML = "<p>Uploading...</p>";

    const timer = setInterval(() => {

        if (progressBar.value < 90) {

            progressBar.value += 5;

            progressText.textContent = progressBar.value + "%";

        }

    }, 150);

    try {

        const response = await fetch("/" + currentTool, {

            method: "POST",

            body: formData

        });

        clearInterval(timer);

        progressBar.value = 100;

        progressText.textContent = "100%";

        const data = await response.json();

        if (data.success) {

            resultArea.innerHTML = `

                <h3>Completed Successfully</h3>

                <p>${data.message}</p>

                ${
                    data.file
                    ? `<a href="${data.file}" download>Download File</a>`
                    : ""
                }

            `;

        } else {

            resultArea.innerHTML = `

                <h3>Error</h3>

                <p>${data.message}</p>

            `;

        }

    } catch (err) {

        clearInterval(timer);

        resultArea.innerHTML = `

            <h3>Server Error</h3>

            <p>${err.message}</p>

        `;

    }

}

// ================================
// File Selection
// ================================

fileInput.addEventListener("change", () => {

    if (fileInput.files.length > 0) {

        resultArea.innerHTML = `

            <h3>${fileInput.files.length} File(s) Selected</h3>

            <ul>

            ${Array.from(fileInput.files)

                .map(file => `<li>${file.name}</li>`)

                .join("")}

            </ul>

        `;

    }

});

// ================================
// Check Server Status
// ================================

async function checkServer() {

    try {

        const res = await fetch("/api/status");

        const data = await res.json();

        console.log("Server:", data.status);

    } catch (err) {

        console.error("Server is offline.");

    }

}

checkServer();