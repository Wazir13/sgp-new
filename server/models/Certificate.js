const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      required: true,
      trim: true
    },
    templateUsed: {
      type: String,
      required: true
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    certificates: [
      {
        studentName: String,
        studentEmail: String,
        studentRollNo: String,
        certificateNumber: String,
        generatedAt: {
          type: Date,
          default: Date.now
        },
        metadata: mongoose.Schema.Types.Mixed
      }
    ],
    studentData: {
      type: [mongoose.Schema.Types.Mixed],
      default: []
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Certificate', certificateSchema);
