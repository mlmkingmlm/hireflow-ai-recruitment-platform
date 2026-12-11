import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDb = async()=>{
    try{
        const connection = await mongoose.connect(process.env.MONGO_URI);

        console.log(`MongoDb Connected: ${connection.connection.host}`)
    }
    catch(error){
        console.error("MongoDB Connection Failed:", error.message);
        throw error;
    }
}

export default connectDb;