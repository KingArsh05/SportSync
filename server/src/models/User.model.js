import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, "Username must be at least 3 characters long"],
      maxlength: [20, "Username cannot exceed 20 characters"],
      match: /^[a-zA-Z0-9_]+$/,
    },
    email: {
      type: String,
      required: [true, "College email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      // match: [
      //   /^[a-zA-Z0-9._%+-]+@gndec\.ac\.in$/,
      //   "Valid college email must end with @gndec.ac.in",
      // ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters long"],
    },
    role: {
      type: String,
      enum: ["student", "teacher", "admin", "manager"],
      default: "student",
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    is_email_verified: {
      type: Boolean,
      default: false,
    },
    is_provisional: {
      type: Boolean,
      default: false,
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    provisional_expires_at: {
      type: Date,
      default: function () {
        if (this.is_provisional) {
          const expires = new Date();
          expires.setMonth(expires.getMonth() + 3);
          return expires;
        }
        return null;
      },
    },
  },
  {
    timestamps: true,
    strict: "throw",
    retainKeyOrder: true
  }
);

userSchema.pre("save", async function () {
  if (this.isModified("is_provisional")) {
    if (this.is_provisional && !this.provisional_expires_at) {
      const expires = new Date();
      expires.setMonth(expires.getMonth() + 3);
      this.provisional_expires_at = expires;
    } else if (!this.is_provisional) {
      this.provisional_expires_at = null;
    }
  }

  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (userPassword) {
  return await bcrypt.compare(userPassword, this.password);
};

export const User = mongoose.model("User", userSchema);
