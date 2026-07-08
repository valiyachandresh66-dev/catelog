import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'



const productSchema = new mongoose.Schema({
    userid:{
        type : mongoose.Schema.Types.ObjectId , 
        ref:"User",
        require:true
    },
    name:{
        type : String ,
        require:true,
        unique:true
    },
    qty:{
        type : String ,
        require:true
    }
})


const Product = mongoose.model("Product" , productSchema)

export default Product;