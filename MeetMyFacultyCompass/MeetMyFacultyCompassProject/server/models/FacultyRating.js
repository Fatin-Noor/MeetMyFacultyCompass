import mongoose from 'mongoose';
export default mongoose.model('FacultyRating', new mongoose.Schema({ student:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}, faculty:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true}, courseName:{type:String,required:true}, rating:{type:Number,min:1,max:5,required:true} },{timestamps:true}));
