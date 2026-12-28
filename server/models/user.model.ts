// Packages
import bcrypt from "bcryptjs";
import mongoose, { type InferSchemaType } from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    // select: false keeps secrets out of every query that doesn't ask for them.
    password: { type: String, required: true, select: false },
    role: { type: String, default: "user", enum: ["user", "admin"] },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    avatar: { type: String, default: "" },
    // Goes up when the password changes, which ends all earlier sessions.
    tokenVersion: { type: Number, default: 0, select: false },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  {
    timestamps: true,
    methods: {
      async comparePassword(enteredPassword: string) {
        return await bcrypt.compare(enteredPassword, this.password);
      },
    },
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

export type UserData = InferSchemaType<typeof userSchema>;
export type UserDocument = InstanceType<typeof User>;

const User = mongoose.model("User", userSchema);
export default User;
