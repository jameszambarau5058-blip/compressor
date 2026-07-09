// controllers/imageController.js
const fs = require("fs-extra");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const sharp = require("sharp");
const archiver = require("archiver");

// Converts uploaded image(s) to a target format (default: png) using sharp.
// If multiple images are uploaded, they're zipped into one download.
exports.convertImage = async (req, res) => {
    try {
        if (!req.files || !req.files.files) {
            return res.status(400).json({
                success: false,
                message: "No file uploaded."
            });
        }

        let uploaded = req.files.files;
        if (!Array.isArray(uploaded)) uploaded = [uploaded];

        const targetFormat = (req.body.format || "png").toLowerCase();
        const outputsDir = path.join(__dirname, "..", "outputs");
        await fs.ensureDir(outputsDir);

        if (uploaded.length === 1) {
            const converted = await sharp(uploaded[0].data)
                .toFormat(targetFormat)
                .toBuffer();

            const outputName = `image-${uuidv4()}.${targetFormat}`;
            const outputPath = path.join(outputsDir, outputName);
            await fs.outputFile(outputPath, converted);

            return res.json({
                success: true,
                message: "Image converted successfully.",
                file: `/outputs/${outputName}`
            });
        }

        // Multiple images -> zip them
        const zipName = `images-${uuidv4()}.zip`;
        const zipPath = path.join(outputsDir, zipName);
        const output = fs.createWriteStream(zipPath);
        const archive = archiver("zip", { zlib: { level: 9 } });

        const zipDone = new Promise((resolve, reject) => {
            output.on("close", resolve);
            archive.on("error", reject);
        });

        archive.pipe(output);

        for (let i = 0; i < uploaded.length; i++) {
            const converted = await sharp(uploaded[i].data)
                .toFormat(targetFormat)
                .toBuffer();
            archive.append(converted, { name: `image-${i + 1}.${targetFormat}` });
        }

        await archive.finalize();
        await zipDone;

        res.json({
            success: true,
            message: `${uploaded.length} images converted and zipped.`,
            file: `/outputs/${zipName}`
        });

    } catch (err) {
        console.error("Image conversion error:", err);
        res.status(500).json({
            success: false,
            message: "Failed to convert image(s): " + err.message
        });
    }
};
