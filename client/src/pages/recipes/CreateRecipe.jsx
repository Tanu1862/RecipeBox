import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import RecipeForm from "../../components/recipes/RecipeForm";
import { createRecipe } from "../../features/recipes/recipeSlice";

export default function CreateRecipe() { const dispatch = useDispatch(); const navigate = useNavigate(); const submit = async payload => { const result = await dispatch(createRecipe(payload)).unwrap(); toast.success(payload.status === "published" ? "Recipe published!" : "Draft saved"); navigate(`/recipes/${result.recipe.slug}`); }; return <section className="section recipe-editor"><div className="page-heading"><span className="eyebrow">Share your kitchen</span><h1>Create a recipe</h1><p>Turn a favorite dish into a recipe others can follow.</p></div><RecipeForm onSubmit={submit} submitLabel="Publish recipe" /></section>; }
