import mongoose from "mongoose";
import Product from "../Model/Productmodel.js";



export const add = async (req , res)=>{
    const {userid , name , qty} = req.body;

    if (!userid ||!name ||!qty) {
        return res.status(400).json({ success:false, message:" All Fiels required"});  
    }

    const product = await Product.create({
        userid ,
        name ,
        qty
    })
    
    await product.save();
    return res.status(200).json({success:true, message:"Product Add Successfully", product});
}


export const getall = async (req , res)=>{

    const products = await Product.find()

    if (!products) {
        return res.status(400).json({ success:false, message:"Product Not Found"});
        
    }

    return res.status(200).json({success:true, message:"Product Get Successfully", products});

}

export const getbyId = async (req, res) => {
  try {
    const { userid } = req.params;

    const product = await Product.find({ userid });

    if (product.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found with this user",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getbyProductId = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    return res.status(200).json({ success: true, product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateproduct = async(req , res) => {

    try {
        const {id} = req.params;
        const {userid , name , qty} = req.body;

        const product = await Product.findById(id);

        if(!product)
        {
            return res.status(400).json({ success:false, message:"Product Not Found"});
        }

        const updatedata = await Product.findByIdAndUpdate(
            id,
            {userid , name , qty},
            { new: true }
        )

        if(!updatedata)
        {
            return res.status(400).json({ success:false, message:"Product Not Found"});
        }

        return res.status(200).json({success:true, message:"Product Updated Successfully", updatedata});

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
          });
    }
}

export const  deletproduct = async(req, res) => {

    try {
        const {id} = req.params;

        const product = await Product.findById(id);

        if(!product)
        {
            return res.status(400).json({ success:false, message:"Product Not Found"});
        }

        await Product.findByIdAndDelete(id);

        return res.status(200).json({success:true, message:"Product Deleted Successfully"});

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
          });
    }
}