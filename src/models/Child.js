import mongoose from "mongoose";

const childSchema = new mongoose.Schema(
  {
    clerkId: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Parent",
      default: null,
    },
    devices: [
      {
        deviceId: String,
        deviceName: String,
        platform: String,
        lastActive: Date,
        fcmToken: String, // For push notifications
      },
    ],
    profilePicture: {
      type: String,
    },
    // Child-specific settings (controlled by parent)
    childSettings: {
      dailyScreenTime: {
        // in minutes
        type: Number,
        default: 120,
      },
      bedtimeStart: {
        // 24-hour format: "22:00"
        type: String,
        default: "22:00",
      },
      bedtimeEnd: {
        // 24-hour format: "07:00"
        type: String,
        default: "07:00",
      },
      blockedApps: [String],
      blockedWebsites: [String],
      locationTracking: {
        type: Boolean,
        default: true,
      },
    },
    // User preferences (personal settings)
    preferences: {
      theme: { type: String, default: "light" },
      notifications: { type: Boolean, default: true },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
    },
  },
  { timestamps: true }
);

childSchema.index({ email: 1 });
childSchema.index({ parentId: 1 });

export const Child = mongoose.model("Child", childSchema);
