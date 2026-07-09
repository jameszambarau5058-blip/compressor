const express = require("express");
const router = express.Router();

const mergeController = require("./controllers/mergeController");
const compressController = require("./controllers/compressController");
const convertController = require("./controllers/convertController");
const imageController = require("./controllers/imageController");

// Merge PDF
router.post("/merge", mergeController.mergePDF);

// Compress PDF
router.post("/compress", compressController.compressPDF);

// Convert Documents
router.post("/convert", convertController.convertFile);

// Image Conversion
router.post("/image", imageController.convertImage);

// Split PDF
router.post("/split", async (req, res) => {
    res.json({
        success: true,
        message: "Split PDF feature coming soon."
    });
});

// Watermark PDF
router.post("/watermark", async (req, res) => {
    res.json({
        success: true,
        message: "Watermark feature coming soon."
    });
});

// Password Protect PDF
router.post("/password", async (req, res) => {
    res.json({
        success: true,
        message: "Password feature coming soon."
    });
});

module.exports = router;