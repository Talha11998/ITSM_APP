const User=require('../models/User');

const getAgents = async(req,res)=>{
    try{
    const agents=await User.find({role:"agent"}).select("name email department");
    res.json(agents);
    }
    catch(err){
    console.log(err);
    res.status(500).json({success:false,error:"Internal server error"});
    }
}

module.exports=getAgents;