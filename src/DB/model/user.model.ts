import mongoose, { Schema, Document, Types } from "mongoose";

export enum RoleType {
  user = "user",
  admin = "admin",
  superAdmin = "superAdmin"
}

export enum GenderType {
  male = "male",
  female = "female",
  other = "other",
}

export interface TUser extends Document {
  fName: string;
  lName: string;
  email: string;
  password: string;
  age: number;
  phone?: string;
  address?: string;
  gender: GenderType;
  role?: RoleType;
  profileImage?: string;
  createdAt: Date;
  updatedAt: Date;
  userName?: string;

  // ===== forget/reset password =====
  resetPasswordToken?: string | undefined;
  resetPasswordExpire?: Date | undefined;

  // ===== freeze & restore account =====
  deletedAt?: Date | null;
  deletedBy?: Types.ObjectId | null;
  restoredAt?: Date | null;
  restoredBy?: Types.ObjectId | null;
  changeCredentials?: Date | null;
}

const userSchema = new Schema<TUser>(
  {
    fName: { type: String, required: true, minlength: 2, maxlength: 50, trim: true },
    lName: { type: String, required: true, minlength: 2, maxlength: 50, trim: true },
    email: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    age: { type: Number, required: true, min: 18, max: 60 },
    phone: { type: String },
    address: { type: String },
    gender: { type: String, enum: Object.values(GenderType), required: true },
    role: { type: String, enum: Object.values(RoleType), default: RoleType.user },
    profileImage: { type: String },

    // ===== reset password fields =====
    resetPasswordToken: { type: String, default: undefined },
    resetPasswordExpire: { type: Date, default: undefined },

    // ===== freeze & restore fields =====
    deletedAt: { type: Date, default: null },
    deletedBy: { type: Types.ObjectId, ref: "User", default: null },
    restoredAt: { type: Date, default: null },
    restoredBy: { type: Types.ObjectId, ref: "User", default: null },
    changeCredentials: { type: Date, default: null },
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  }
);

userSchema
  .virtual("userName")
  .set(function (value: string) {
    const [fName, lName] = value.split(" ");
    this.set({ fName, lName });
  })
  .get(function () {
    return this.fName + " " + this.lName;
  });

const UserModel = mongoose.model<TUser>("User", userSchema);

export default UserModel;
