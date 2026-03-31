import express from "express";
import Feedback from "../models/FeedBack.js"

const router = express.Router();

// POST: Add feedback
router.post("/", async (req, res) => {
  try {
    const { name, email, rating, message } = req.body;

    if (!name || !email || !rating || !message) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const feedback = new Feedback({ name, email, rating, message });
    await feedback.save();

    res.status(201).json({ success: true, message: "Feedback submitted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// GET: View all feedback (for admin)
router.get("/", async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      message: feedbacks
    });

  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: "Failed to fetch feedbacks"
    });
  }
});

export default router;
