const express = require("express");
const auth = require("../middleware/auth");
const { searchAllContent } = require("../services/searchService");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const { q = "", type = "auto" } = req.query;
    const results = await searchAllContent({ query: q, type });
    return res.json(results);
  } catch (error) {
    return res.status(500).json({ message: "Search failed. Please try again." });
  }
});

module.exports = router;
