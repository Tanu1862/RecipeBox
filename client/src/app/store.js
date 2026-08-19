import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import recipeReducer from "../features/recipes/recipeSlice";
import socialReducer from "../features/social/socialSlice";
import feedReducer from "../features/feed/feedSlice";
import commentReducer from "../features/comments/commentSlice";
import ratingReducer from "../features/ratings/ratingSlice";
import cookbookReducer from "../features/cookbooks/cookbookSlice";
import mealPlanReducer from "../features/mealPlanner/mealPlanSlice";
import notificationReducer from "../features/notifications/notificationSlice";
import adminReducer from "../features/admin/adminSlice";

export default configureStore({ reducer: { auth: authReducer, recipes: recipeReducer, social: socialReducer, feed: feedReducer, comments: commentReducer, ratings: ratingReducer, cookbooks: cookbookReducer, mealPlan: mealPlanReducer, notifications: notificationReducer, admin: adminReducer } });
