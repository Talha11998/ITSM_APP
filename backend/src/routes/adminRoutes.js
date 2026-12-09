const express=require('express');
const router=express.Router();
const {auth}=require('../middleware/authMiddleware');
const {getAdminInsights}=require('../controllers/adminController');

router.get('/admin-insights',auth,getAdminInsights);

module.exports=router;