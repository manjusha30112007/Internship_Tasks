import jwt from "jsonwebtoken";
import{ configDotenv } from "dotenv";
configDotenv();
const user={
    id :"99431",
    name:"Bujji",
    email:"bujji@gmail.com"
}
async function jwtDemo(){
const token = jwt.sign({
    id:user.id,
    email:user.email
},
process.env.JWT_SECRET,
{
    expiresIn:"1h"
}
)
console.log("Generated JWT : ");
console.log(token);
const decoded = jwt.verify(token,process.env.JWT_SECRET);
console.log("Decoded JWT : ");
console.log(decoded);

console.log("User ID : ",decoded.id);
console.log("User Emial: ",decoded.email);

try{
    const invalidtoken=token="123";
    jwt.verify(invalidtoken,process.env.JWT_SECRET);
}
catch(error){
    console.log("invalid Token");
}
}
jwtDemo();