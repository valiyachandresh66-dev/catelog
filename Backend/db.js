import mongoose from 'mongoose'




export const dbconection = async()=>{

    try {
        await mongoose.connect(process.env.MONGO_URL , {
            dbName:"Database"
        })

        console.log("Database Connected");
        
    } catch (error) {
        console.error("Whiele Error In Connection" , error)
    }

}