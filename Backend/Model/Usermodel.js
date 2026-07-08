import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  }
});

userSchema.methods.json = function () {
  return jwt.sign(
    { id: this._id }, 
    process.env.JWT_SECRET_KEY || "chandresh33@", 
    { expiresIn: '30d' }
  );
};

const User = mongoose.model("User", userSchema);
export default User;