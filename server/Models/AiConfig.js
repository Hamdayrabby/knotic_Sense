const mongoose = require('mongoose');

const aiProviderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Provider name is required'],
    trim: true,
    maxlength: 60
  },
  baseUrl: {
    type: String,
    required: [true, 'Base URL is required'],
    trim: true
  },
  apiKey: {
    type: String,
    default: ''
  },
  model: {
    type: String,
    required: [true, 'Model ID is required'],
    trim: true
  },
  availableModels: {
    type: [String],
    default: []
  },
  isPrimary: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastVerifiedAt: {
    type: Date,
    default: null
  }
}, { _id: true, timestamps: true });

const aiConfigSchema = new mongoose.Schema({
  key: {
    type: String,
    unique: true,
    default: 'default'
  },
  providers: {
    type: [aiProviderSchema],
    default: []
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.models.AiConfig || mongoose.model('AiConfig', aiConfigSchema);
