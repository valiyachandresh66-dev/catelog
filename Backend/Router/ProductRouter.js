import express from "express";
import { add, deletproduct, getall, getbyId, getbyProductId, updateproduct } from "../controller/ProductController.js";
import authMiddleware from "../Middleware/user.js";


const router = express.Router();

router.post("/add" ,authMiddleware, add );
router.get("/getall" , getall);
router.get("/get/:userid" ,getbyId);
router.get("/getone/:id" , getbyProductId);
router.put("/update/:id" , updateproduct);
router.delete("/delete/:id", deletproduct);






export default router;