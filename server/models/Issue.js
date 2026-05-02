const mongoose = require('mongoose');

const CATEGORIES = [
  'road_damage',
  'streetlight',
  'water_leak',
  'garbage',
  'public_safety',
  'drainage',
  'tree_hazard',
  'other',
];

const STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
const SEVERITIES = ['low', 'medium', 'high', 'critical'];

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: CATEGORIES,
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'open',
    },
    severity: {
      type: String,
      enum: SEVERITIES,
      default: 'medium',
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: [true, 'Coordinates are required'],
        validate: {
          validator: function (v) {
            return (
              v.length === 2 &&
              v[0] >= -180 && v[0] <= 180 &&
              v[1] >= -90 && v[1] <= 90
            );
          },
          message: 'Invalid coordinates. Format: [longitude, latitude]',
        },
      },
    },
    address: {
      type: String,
      default: '',
    },
    images: {
      type: [String],
      validate: {
        validator: function (v) {
          return v.length <= 5;
        },
        message: 'Maximum 5 images allowed',
      },
      default: [],
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reporter is required'],
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Geospatial index for location queries
issueSchema.index({ location: '2dsphere' });

// Index for common queries
issueSchema.index({ status: 1, category: 1 });
issueSchema.index({ reporter: 1 });
issueSchema.index({ createdAt: -1 });

// Virtual for upvote count
issueSchema.virtual('upvoteCount').get(function () {
  return this.upvotes ? this.upvotes.length : 0;
});

// Ensure virtuals are included in JSON
issueSchema.set('toJSON', { virtuals: true });
issueSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Issue', issueSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.STATUSES = STATUSES;
module.exports.SEVERITIES = SEVERITIES;
