import { Parent } from "../models/Parent.js";
import { Child } from "../models/Child.js";
import { createClerkClient } from "@clerk/clerk-sdk-node";

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
});

export const syncUser = async (req, res) => {
  try {
    const { userId, role, email, name } = req.body;

    if (!userId || !role || !email) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: userId, role, and email",
      });
    }

    if (!["PARENT", "CHILD"].includes(role)) {
      return res.status(400).json({
        success: false,
        error: "Invalid role. Must be 'PARENT' or 'CHILD'",
      });
    }

    if (req.auth.userId !== userId) {
      return res.status(403).json({
        success: false,
        error: "Unauthorized: User ID mismatch",
      });
    }

    let profilePicture = null;
    try {
      const clerkUser = await clerkClient.users.getUser(userId);
      profilePicture = clerkUser.imageUrl;
    } catch (error) {
      console.log("Could not fetch user details from Clerk:", error.message);
    }

    let user;
    let isNewUser = false;

    if (role === "PARENT") {
      user = await Parent.findOne({ clerkId: userId });

      if (user) {
        user.email = email.toLowerCase();
        user.name = name || email.split("@")[0];
        user.profilePicture = profilePicture || user.profilePicture;
        user.lastLogin = new Date();
        await user.save();
      } else {
        isNewUser = true;
        user = await Parent.create({
          clerkId: userId,
          email: email.toLowerCase(),
          name: name || email.split("@")[0],
          profilePicture,
          lastLogin: new Date(),
        });
      }
    } else if (role === "CHILD") {
      user = await Child.findOne({ clerkId: userId });

      if (user) {
        user.email = email.toLowerCase();
        user.name = name || email.split("@")[0];
        user.profilePicture = profilePicture || user.profilePicture;
        user.lastLogin = new Date();
        await user.save();
      } else {
        isNewUser = true;
        user = await Child.create({
          clerkId: userId,
          email: email.toLowerCase(),
          name: name || email.split("@")[0],
          profilePicture,
          lastLogin: new Date(),
        });
      }
    }

    const userResponse = {
      id: user._id,
      clerkId: user.clerkId,
      email: user.email,
      name: user.name,
      role: role,
      profilePicture: user.profilePicture,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastLogin: user.lastLogin,
    };

    return res.status(isNewUser ? 201 : 200).json({
      success: true,
      message: isNewUser
        ? `${role} account created successfully`
        : `${role} account updated successfully`,
      user: userResponse,
      isNewUser,
    });
  } catch (error) {
    console.error("Sync user error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: "User already exists with this email",
      });
    }

    return res.status(500).json({
      success: false,
      error: "Failed to sync user",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const { userId } = req.auth;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "User ID not found in auth",
      });
    }

    let user = await Parent.findOne({ clerkId: userId });
    let role = "PARENT";

    if (!user) {
      user = await Child.findOne({ clerkId: userId });
      role = "CHILD";
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found in database",
        needsSetup: true,
      });
    }

    user.lastLogin = new Date();
    await user.save();

    const userResponse = {
      id: user._id,
      clerkId: user.clerkId,
      email: user.email,
      name: user.name,
      role: role,
      profilePicture: user.profilePicture,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastLogin: user.lastLogin,
      ...(role === "PARENT" && {
        childrenCount: user.children?.length || 0,
        settings: user.settings,
      }),
      ...(role === "CHILD" && {
        parentId: user.parentId,
        hasParent: !!user.parentId,
        settings: user.settings,
      }),
    };

    return res.json({
      success: true,
      user: userResponse,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch user profile",
    });
  }
};

export const checkUser = async (req, res) => {
  try {
    const { clerkId } = req.params;

    if (req.auth.userId !== clerkId) {
      return res.status(403).json({
        success: false,
        error: "Unauthorized",
      });
    }

    const parent = await Parent.findOne({ clerkId });
    const child = await Child.findOne({ clerkId });

    const exists = !!(parent || child);

    return res.json({
      success: true,
      exists,
      type: parent ? "PARENT" : child ? "CHILD" : null,
    });
  } catch (error) {
    console.error("Check user error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to check user",
    });
  }
};
