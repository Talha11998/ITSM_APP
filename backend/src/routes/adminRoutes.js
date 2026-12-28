const express=require('express');
const router=express.Router();
const authenticate=require('../middleware/authMiddleware');
const {getAdminInsights}=require('../controllers/adminController');

router.get('/admin-insights',authenticate.auth,getAdminInsights);

module.exports=router;