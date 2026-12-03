import express from "express";
import ai from "../config/gemini.js";
const router = express.Router();
router.get("/test",(req,res)=>{
    res.send("Test route is working successfully");
});
router.post("/summarize", async (req, res) => {
    try{
        const { text } = req.body;

        if(!text){
            res.json({
                message: "Text is required for summarization"
            });
            return;
        }
        const response = await ai.models.generateContent({
            models: "gemini-1.3",
            content:'Summarize this task in 2 sentences: ${text}'
        });
        res.json({
            summary: response.text
        });
    }
    catch(error){
        console.log("Gemini error : ",error);
        res.status(500).json({
            message: "AI Summarization failed",
            error: error.message
        });
    }
});
export default router;