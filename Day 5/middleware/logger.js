const logger=(req,res,next)=>{
    console.log("Logger middleware");
    console.log("Request method : ",req.method);
    console.log("URL : ",req.originalUrl);
    next();
};
console.log("Logger middleware added");

export default logger;