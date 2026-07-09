// controllers/compressController.js
const fs = require("fs-extra");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { PDFDocument } = require("pdf-lib");

// Note: pdf-lib does not do true image-recompression like Ghostscript,
// but re-saving with object streams strips redundant data and
// typically shrinks file size somewhat. For heavier compression,
// swap this out for a Ghostscript-based approach later.
exports.compressPDF = async (req, res) => {
    try {
        if (!req.files || !req.files.files) {
            return res.status(400).json({
                success: false,
                message: "No file uploaded."
            });
        }

        let uploaded = req.files.files;
        if (Array.isArray(uploaded)) uploaded = uploaded[0];

        const pdfBytes = uploaded.data;
        const pdf = await PDFDocument.load(pdfBytes);

        const compressedBytes = await pdf.save({
            useObjectStreams: true
        });

        const outputName = `compressed-${uuidv4()}.pdf`;
        const outputPath = path.join(__dirname, "..", "outputs", outputName);

        await fs.outputFile(outputPath, compressedBytes);

        const originalKB = (pdfBytes.length / 1024).toFixed(1);
        const newKB = (compressedBytes.length / 1024).toFixed(1);

        res.json({
            success: true,
            message: `Compressed from ${originalKB}KB to ${newKB}KB.`,
            file: `/outputs/${outputName}`
        });

    } catch (err) {
        console.error("Compress error:", err);
        res.status(500).json({
            success: false,
            message: "Failed to compress PDF: " + err.message
        });
    }
};
