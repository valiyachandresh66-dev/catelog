import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../Model/Usermodel.js";

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Please Fill All The Fields" });
    }

    const existuser = await User.findOne({ email });
    if (existuser) {
      return res.status(400).json({ success: false, message: "User Already Exist" });
    }

    const hashpassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashpassword });

    return res.status(200).json({ success: true, message: "User Register Successfully", user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please Fill All The Fields" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: "User Not Found" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ success: false, message: "Invalid Credentials" });
    }

    const token = user.json();

    res.cookie('catalogai_token', token, {
      httpOnly: false,
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/'
    });

    return res.status(200).json({ success: true, message: "User Login Successfully", user, token });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getall = async (req, res) => {
  try {
    const users = await User.find();
    return res.status(200).json({ success: true, message: "User Get Successfully", users });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserByid = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User Not Found" });
    }

    return res.status(200).json({ success: true, message: "User Get Successfully", user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const UpdateUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    if (password) {
      req.body.password = await bcrypt.hash(password, 10);
    }

    const updatedata = await User.findByIdAndUpdate(id, req.body, { new: true });

    if (!updatedata) {
      return res.status(404).json({ success: false, message: "User Not Found" });
    }

    return res.status(200).json({ success: true, message: "User Updated Successfully", user: updatedata });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
