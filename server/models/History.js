const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema({
  tabId: {
    type: String,
    required: true,
    enum: ['blog', 'social', 'email', 'seo']
  },
  inputs: {
    type: Map,
    of: String,
    required: true
  },
  output: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('History', HistorySchema);
