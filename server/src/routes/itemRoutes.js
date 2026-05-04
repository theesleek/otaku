const express = require("express");
const Item = require("../models/Item");
const auth = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const items = await Item.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch items" });
  }
});

router.post("/", async (req, res) => {
  try {
    const item = await Item.create({ ...req.body, userId: req.user.id });
    return res.status(201).json(item);
  } catch (error) {
    return res.status(400).json({ message: "Failed to add item" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const item = await Item.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    return res.json(item);
  } catch (error) {
    return res.status(400).json({ message: "Failed to update item" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Item.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Item not found" });
    }

    return res.json({ message: "Item deleted" });
  } catch (error) {
    return res.status(400).json({ message: "Failed to delete item" });
  }
});

module.exports = router;
