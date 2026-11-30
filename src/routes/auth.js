const express = require("express");
const authRouter = express.Router();
const { validateSignUpData } = require("../utils/validation");
const User = require("../models/user");
const bcrypt = require("bcrypt");

authRouter.post("/signup", async (req, res) =>{
    try{
        validateSignUpData(req);
        const {firstName, lastName, email, password} = req.body;
        const passwordHash = await bcrypt.hash(password, 10);

        const user = new User({
            firstName,
            lastName,
            email,
            password: passwordHash,
        });
         await user.save();
         res.send("User added successfully");
    }catch(err){
        res.status(400).send("Error while adding user" + err.message);
    }
    
});

authRouter.post("/login", async (req, res) => {
    try{
        const {email, password} = req.body;
        const user = await User.findOne({email:email});
        if(!user){
            throw new Error("Email id is not found");
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(isPasswordValid){
            const token = await user.getJWT();

            res.cookie("token", token);
            res.send("login successful!!")
        }else{
            throw new Error("password is not matching");
        }
    }catch(err){
        res.status(400).send("ERROR : " + err.message);
    }
});

authRouter.post("/logout", async(req, res) => {
    res.cookie("token", null, {
        expires: new Date(Date.now()),
    })
    res.send("user logged out successfully");
});

module.exports = authRouter;