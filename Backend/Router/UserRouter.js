import express from "express";
import { getall, getUserByid, login, register, UpdateUserById } from "../controller/UserController.js";


const router = express.Router();

router.post("/register" , register);
router.post("/login" , login);
router.get("/getall" , getall);
router.post("/get/:id" , getUserByid);
router.put("/update/:id" , UpdateUserById);






export default router;