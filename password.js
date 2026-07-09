const express = require("express");
const router = express.Router();

router.post("/", async (req, res) => {
    res.json({
        success: true,
        message: "Password feature coming soon."
    });
});

module.exports = router;
