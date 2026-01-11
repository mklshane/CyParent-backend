import mongoose from "mongoose";

const parentSchema = new mongoose.Schema(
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
    // For PARENTS: Array of child references
    children: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Child",
      },
    ],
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

parentSchema.index({ email: 1 });

export const Parent = mongoose.model("Parent", parentSchema);
