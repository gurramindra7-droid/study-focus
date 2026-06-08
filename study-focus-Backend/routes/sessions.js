const express = require("express");
const Session = require("../models/Session");
const verifyToken = require("../middleware/auth");

const router = express.Router();


// POST /api/session  — save a session
router.post("/", verifyToken, async (req, res) => {
  try {
    const { date, duration, timestamp } = req.body;

    if (!date || !duration || !timestamp) {
      return res.status(400).json({ message: "Missing session data" });
    }

    const session = new Session({
      userId: req.userId,
      date,
      duration,
      timestamp
    });

    await session.save();

    res.status(201).json({ message: "Session saved", session });

  } catch (error) {
    console.error("Save session error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


// GET /api/session  — get all sessions + stats
router.get("/", verifyToken, async (req, res) => {
  try {

    const sessions = await Session.find({ userId: req.userId })
      .sort({ timestamp: -1 });

    const totalSessions = sessions.length;
    const totalMinutes = totalSessions * 25;

    const today = new Date().toLocaleDateString();
    const todaySessions = sessions.filter(s => s.date === today);
    const todayMinutes = todaySessions.length * 25;

    res.json({
      sessions,
      stats: {
        totalSessions,
        totalMinutes,
        todayMinutes
      }
    });

  } catch (error) {
    console.error("Get analytics error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;