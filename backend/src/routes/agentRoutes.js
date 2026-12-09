const express=require("express");
const router=express.Router();
const {auth} = require('../middleware/authMiddleware');
const getAgents=require('../controllers/agentsController');
const authorizeRoles = require('../middleware/roleMiddleware');

router.get("/agents",auth,authorizeRoles("admin"),getAgents);

module.exports=router;