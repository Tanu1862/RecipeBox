import mongoose from "mongoose";
const mealSchema=new mongoose.Schema({date:{type:Date,required:true},mealType:{type:String,enum:["Breakfast","Lunch","Dinner","Snack"],required:true},recipe:{type:mongoose.Schema.Types.ObjectId,ref:"Recipe",required:true},notes:{type:String,trim:true,maxlength:300,default:""},position:{type:Number,default:0,min:0}},{_id:true});
const mealPlanSchema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,index:true},weekStartDate:{type:Date,required:true,index:true},meals:{type:[mealSchema],default:[],validate:[items=>items.length<=50,"A weekly plan may contain at most 50 meals"]}},{timestamps:true});
mealPlanSchema.index({user:1,weekStartDate:1},{unique:true});
export default mongoose.model("MealPlan",mealPlanSchema);
