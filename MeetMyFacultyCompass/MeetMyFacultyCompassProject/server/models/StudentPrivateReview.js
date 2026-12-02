import mongoose from 'mongoose';
const schema=new mongoose.Schema({ faculty:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true}, student:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true}, courseName:String, academicPerformance:{type:String,default:''}, participation:{type:String,default:''}, communication:{type:String,default:''}, workExperience:{type:String,default:''}, achievements:{type:String,default:''}, notes:{type:String,default:''} },{timestamps:true});
export default mongoose.model('StudentPrivateReview',schema);
