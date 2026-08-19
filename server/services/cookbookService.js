import Cookbook from"../models/Cookbook.js";import Recipe from"../models/Recipe.js";
export const ensureDefaultCookbook=userId=>Cookbook.findOneAndUpdate({owner:userId,isDefault:true},{$setOnInsert:{owner:userId,title:"Saved Recipes",description:"Recipes you want to cook again",isPrivate:true,isDefault:true}},{new:true,upsert:true,setDefaultsOnInsert:true});
export const recalculateSavesCount=async recipeId=>{const owners=await Cookbook.distinct("owner",{recipes:recipeId});await Recipe.updateOne({_id:recipeId},{savesCount:owners.length});return owners.length};
