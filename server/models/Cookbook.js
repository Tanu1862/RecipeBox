import mongoose from "mongoose";
const cookbookImageSchema=new mongoose.Schema({url:{type:String,default:"",trim:true},publicId:{type:String,default:"",trim:true}},{_id:false});
const cookbookSchema=new mongoose.Schema({
  owner:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,index:true},
  title:{type:String,required:true,trim:true,minlength:2,maxlength:80},description:{type:String,trim:true,maxlength:500,default:""},
  coverImage:{type:cookbookImageSchema,default:()=>({})},recipes:{type:[{type:mongoose.Schema.Types.ObjectId,ref:"Recipe"}],default:[],validate:[items=>items.length<=200,"A cookbook may contain at most 200 recipes"]},
  isPrivate:{type:Boolean,default:true},isDefault:{type:Boolean,default:false},
},{timestamps:true});
cookbookSchema.index({owner:1,title:1});cookbookSchema.index({recipes:1});cookbookSchema.index({owner:1,isDefault:1},{unique:true,partialFilterExpression:{isDefault:true}});
cookbookSchema.pre("validate",function(){this.recipes=[...new Set((this.recipes||[]).map(String))];if(this.isDefault){this.title="Saved Recipes";this.isPrivate=true}});
export default mongoose.model("Cookbook",cookbookSchema);
