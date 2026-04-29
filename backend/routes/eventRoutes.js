const express = require("express");
const router = express.Router();
const Event = require("../models/Event");

function validateAndNormalizeEventPayload(body) {
  const { title, description, date, budget, guests = [] } = body || {};

  if (!title || !description || !date || budget === undefined || budget === "") {
    return {
      ok: false,
      status: 400,
      message: "Title, description, date, and budget are required.",
    };
  }

  const parsedDate = new Date(date);
  const parsedBudget = Number(budget);

  if (Number.isNaN(parsedDate.getTime())) {
    return { ok: false, status: 400, message: "Please provide a valid event date." };
  }

  if (Number.isNaN(parsedBudget) || parsedBudget < 0) {
    return { ok: false, status: 400, message: "Budget must be a valid positive number." };
  }

  const normalizedGuests = Array.isArray(guests)
    ? guests.map((guest) => String(guest).trim()).filter(Boolean)
    : [];

  return {
    ok: true,
    value: {
      title: String(title).trim(),
      description: String(description).trim(),
      date: parsedDate,
      budget: parsedBudget,
      guests: normalizedGuests,
    },
  };
}

// Create Event
router.post("/create", async (req, res) => {
  try {
    const validated = validateAndNormalizeEventPayload(req.body);
    if (!validated.ok) {
      return res.status(validated.status).json({ message: validated.message });
    }

    const event = await Event.create(validated.value);

    return res.status(201).json(event);
  } catch (err) {
    return res.status(500).json({
      message: "Unable to create event right now.",
      error: err.message,
    });
  }
});

// Update Event
router.put("/:id", async (req, res) => {
  try {
    const validated = validateAndNormalizeEventPayload(req.body);
    if (!validated.ok) {
      return res.status(validated.status).json({ message: validated.message });
    }

    const updated = await Event.findByIdAndUpdate(req.params.id, validated.value, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Event not found." });
    }

    return res.json(updated);
  } catch (err) {
    return res.status(500).json({
      message: "Unable to update event right now.",
      error: err.message,
    });
  }
});

// Delete Event
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Event not found." });
    }

    return res.json({ status: "ok" });
  } catch (err) {
    return res.status(500).json({
      message: "Unable to delete event right now.",
      error: err.message,
    });
  }
});

// Get Events
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1, createdAt: -1 });
    return res.json(events);
  } catch (err) {
    return res.status(500).json({
      message: "Unable to fetch events right now.",
      error: err.message,
    });
  }
});

module.exports = router;