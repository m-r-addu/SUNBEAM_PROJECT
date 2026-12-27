const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
const app = express();
app.use(express.json());

app.get("/test",(req,res)=>{
    res.send("Server is running succesfull");
})

const PORT = process.env.PORT || 4444;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});