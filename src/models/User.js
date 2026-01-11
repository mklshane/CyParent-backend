import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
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
    role: {
      type: String,
      enum: ["PARENT", "CHILD"],
      required: true,
    },
    // For PARENTS: Array of child references
    children: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    // For CHILDREN: Single parent reference
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    // For both: Device info
    devices: [
      {
        deviceId: String,
        deviceName: String,
        platform: String, // 'ios' | 'android' | 'web'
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

// Indexes
userSchema.index({ clerkId: 1 });
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ parentId: 1 });

export const User = mongoose.model("User", userSchema);
