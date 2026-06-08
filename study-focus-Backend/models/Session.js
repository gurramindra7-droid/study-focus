const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  date: {
    type: String,
    required: true
  },

  duration: {
    type: Number,
    required: true
  },

  timestamp: {
    type: Number,
    required: true
  }

});

module.exports = mongoose.model("Session", sessionSchema);