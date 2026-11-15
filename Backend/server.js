require("dotenv").config();

const express = require("express");

const cookieParser = require("cookie-parser")

const cors = require("cors");

const pool = require("./config/db");

const helmet = require("helmet")

const app = express();


const PORT = process.env.PORT || 5000;


const authRoutes = require("./routes/auth.routes");

// middlewares
app.use(helmet());


app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}))



app.use(cookieParser());



app.use(express.json())

app.use("/api/auth" , authRoutes);
//Routes

app.get("/" , (req,res)=> {
    res.send("Server is running");
});

app.get("/api/health", async (req,res)=>{
    try{
        const result = await pool.query("SELECT NOW()");
        res.status(200).json({
            status:"success",
            message:"OK",
            database:"connected",
            timestamp:result.rows[0].now
        });
    }catch(error){
        console.error("error : " , error);

        res.status(500).json({
            status:"error",
            message:"failed"
        });
    }
})

app.listen(PORT , ()=> {
    console.log(`Server is running on port ${PORT}`)
})