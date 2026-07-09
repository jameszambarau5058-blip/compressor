// ===============================
// DOCUMENT TOOLS SERVER
// server.js
// ===============================

require("dotenv").config();

const express = require("express");
const path = require("path");
const fs = require("fs");
const cors = require("cors");
const bodyParser = require("body-parser");
const fileUpload = require("express-fileupload");

const app = express();

// ===============================
// PORT
// ===============================
const PORT = process.env.PORT || 3000;

// ===============================
// MIDDLEWARE
// ===============================
app.use(cors());

app.use(bodyParser.json());

app.use(bodyParser.urlencoded({
    extended: true
}));

app.use(fileUpload({
    createParentPath: true,
    limits: {
        fileSize: 200 * 1024 * 1024 //200MB
    },
    abortOnLimit: true
}));

// ===============================
// STATIC FILES
// ===============================
app.use(express.static(path.join(__dirname, "public")));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/outputs", express.static(path.join(__dirname, "outputs")));

// ===============================
// CREATE REQUIRED FOLDERS
// ===============================
const folders = [
    "uploads",
    "outputs",
    "temp"
];

folders.forEach(folder => {

    const folderPath = path.join(__dirname, folder);

    if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath);
    }

});

// ===============================
// ROUTES
// ===============================
const mergeRoute = require("./routes/merge");
const compressRoute = require("./routes/compress");
const convertRoute = require("./routes/convert");
const imageRoute = require("./routes/image");
const splitRoute = require("./routes/split");
const watermarkRoute = require("./routes/watermark");
const passwordRoute = require("./routes/password");

// ===============================
// API ROUTES
// ===============================
app.use("/merge", mergeRoute);

app.use("/compress", compressRoute);

app.use("/convert", convertRoute);

app.use("/image", imageRoute);

app.use("/split", splitRoute);

app.use("/watermark", watermarkRoute);

app.use("/password", passwordRoute);

// ===============================
// HOME PAGE
// ===============================
app.get("/", (req, res) => {

    res.sendFile(path.join(__dirname, "public", "index.html"));

});

// ===============================
// STATUS API
// ===============================
app.get("/api/status", (req, res) => {

    res.json({

        success: true,

        application: "Kombo_James  Document Tools",

        version: "1.0.0",

        status: "Running"

    });

});

// ===============================
// 404 PAGE
// ===============================
app.use((req, res) => {

    res.status(404).json({

        success: false,

        message: "Page Not Found"

    });

});

// ===============================
// START SERVER
// ===============================
app.listen(PORT, () => {

    console.log("==================================");

    console.log(" DOCUMENT TOOLS SERVER RUNNING ");

    console.log("==================================");

    console.log(`Server : http://localhost:${PORT}`);

    console.log("==================================");

});