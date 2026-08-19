import { lazy, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Route, Routes } from "react-router-dom";
import { clearAuth, getCurrentUser } from "./features/auth/authSlice";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";
import ExploreRecipes from "./pages/recipes/ExploreRecipes";
import RecipeDetails from "./pages/recipes/RecipeDetails";
import CreateRecipe from "./pages/recipes/CreateRecipe";
import EditRecipe from "./pages/recipes/EditRecipe";
import MyRecipes from "./pages/recipes/MyRecipes";
import PublicProfile from "./pages/social/PublicProfile";
import Followers from "./pages/social/Followers";
import Following from "./pages/social/Following";
import Feed from "./pages/Feed";
import AdminRoute from "./routes/AdminRoute";

const MyCookbooks = lazy(() => import("./pages/cookbooks/MyCookbooks"));
const CookbookDetails = lazy(() => import("./pages/cookbooks/CookbookDetails"));
const MealPlanner = lazy(() => import("./pages/MealPlanner"));
const Notifications = lazy(() => import("./pages/Notifications"));
const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const ManageUsers = lazy(() => import("./pages/admin/ManageUsers"));
const ManageRecipes = lazy(() => import("./pages/admin/ManageRecipes"));
const ManageComments = lazy(() => import("./pages/admin/ManageComments"));

export default function App() {
  const dispatch = useDispatch(); const token = useSelector((state) => state.auth.token);
  useEffect(() => { if (token) dispatch(getCurrentUser()); }, [dispatch, token]);
  useEffect(() => { const unauthorized = () => dispatch(clearAuth()); window.addEventListener("recipebox:unauthorized", unauthorized); return () => window.removeEventListener("recipebox:unauthorized", unauthorized); }, [dispatch]);
  return <Routes><Route element={<MainLayout />}><Route index element={<Home />} /><Route path="recipes" element={<ExploreRecipes />} /><Route path="u/:username" element={<PublicProfile />} /><Route path="u/:username/followers" element={<Followers />} /><Route path="u/:username/following" element={<Following />} /><Route element={<PublicRoute />}><Route path="login" element={<Login />} /><Route path="register" element={<Register />} /></Route><Route element={<ProtectedRoute />}><Route path="feed" element={<Feed />} /><Route path="profile" element={<Profile />} /><Route path="cookbooks" element={<MyCookbooks />} /><Route path="cookbooks/:id" element={<CookbookDetails />} /><Route path="meal-planner" element={<MealPlanner />} /><Route path="notifications" element={<Notifications />} /><Route path="recipes/create" element={<CreateRecipe />} /><Route path="recipes/my-recipes" element={<MyRecipes />} /><Route path="recipes/:id/edit" element={<EditRecipe />} /></Route><Route path="recipes/:idOrSlug" element={<RecipeDetails />} /><Route path="*" element={<NotFound />} /></Route><Route element={<AdminRoute />}><Route path="admin" element={<AdminLayout />}><Route index element={<AdminDashboard />} /><Route path="users" element={<ManageUsers />} /><Route path="recipes" element={<ManageRecipes />} /><Route path="comments" element={<ManageComments />} /></Route></Route></Routes>;
}
