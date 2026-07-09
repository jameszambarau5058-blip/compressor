// controllers/mergeController.js
const fs = require("fs-extra");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { PDFDocument } = require("pdf-lib");

exports.mergePDF = async (req, res) => {
    try {
        if (!req.files || !req.files.files) {
            return res.status(400).json({
                success: false,
                message: "No files uploaded."
            });
        }

        // Normalize to an array (express-fileupload gives a single object if only 1 file)
        let uploaded = req.files.files;
        if (!Array.isArray(uploaded)) uploaded = [uploaded];

        if (uploaded.length < 2) {
            return res.status(400).json({
                success: false,
                message: "Please upload at least 2 PDF files to merge."
            });
        }

        const mergedPdf = await PDFDocument.create();

        for (const file of uploaded) {
            const pdfBytes = file.data; // buffer in memory
            const pdf = await PDFDocument.load(pdfBytes);
            const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
            copiedPages.forEach(page => mergedPdf.addPage(page));
        }

        const mergedBytes = await mergedPdf.save();

        const outputName = `merged-${uuidv4()}.pdf`;
        const outputPath = path.join(__dirname, "..", "outputs", outputName);

        await fs.outputFile(outputPath, mergedBytes);

        res.json({
            success: true,
            message: `${uploaded.length} PDFs merged successfully.`,
            file: `/outputs/${outputName}`
        });

    } catch (err) {
        console.error("Merge error:", err);
        res.status(500).json({
            success: false,
            message: "Failed to merge PDFs: " + err.message
        });
    }
};
