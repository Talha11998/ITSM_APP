const express=require("express");
const router=express.Router();
const authenticate = require('../middleware/authMiddleware');
const getAgents=require('../controllers/agentsController');
const authorizeRoles = require('../middleware/roleMiddleware');

router.get("/agents",authenticate.auth,authorizeRoles("admin"),getAgents);

module.exports=router;