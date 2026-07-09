// controllers/convertController.js
const fs = require("fs-extra");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const libre = require("libreoffice-convert");
const util = require("util");

const libreConvertAsync = util.promisify(libre.convert);

// Converts office documents (docx, pptx, xlsx, etc.) to another format
// (default: pdf) using LibreOffice.
// IMPORTANT: this requires LibreOffice to be installed on the server/host.
// Most standard Node hosting (e.g. basic Render web services) does NOT
// have LibreOffice preinstalled - you'll need a Docker image that includes it.
exports.convertFile = async (req, res) => {
    try {
        if (!req.files || !req.files.files) {
            return res.status(400).json({
                success: false,
                message: "No file uploaded."
            });
        }

        let uploaded = req.files.files;
        if (Array.isArray(uploaded)) uploaded = uploaded[0];

        const targetFormat = (req.body.format || "pdf").toLowerCase();
        const inputBuffer = uploaded.data;

        const outputBuffer = await libreConvertAsync(inputBuffer, `.${targetFormat}`, undefined);

        const outputName = `converted-${uuidv4()}.${targetFormat}`;
        const outputPath = path.join(__dirname, "..", "outputs", outputName);

        await fs.outputFile(outputPath, outputBuffer);

        res.json({
            success: true,
            message: `File converted to .${targetFormat} successfully.`,
            file: `/outputs/${outputName}`
        });

    } catch (err) {
        console.error("Convert error:", err);
        res.status(500).json({
            success: false,
            message: "Failed to convert file: " + err.message
        });
    }
};
