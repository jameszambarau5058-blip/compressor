const express = require("express");
const router = express.Router();

router.post("/", async (req, res) => {
    res.json({
        success: true,
        message: "Split PDF feature coming soon."
    });
});

module.exports = router;
