import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Loader from "../../components/common/Loader";
import RecipeForm from "../../components/recipes/RecipeForm";
import { fetchRecipe, resetCurrentRecipe, updateRecipe } from "../../features/recipes/recipeSlice";

export default function EditRecipe() { const { id } = useParams(); const dispatch = useDispatch(); const navigate = useNavigate(); const { currentRecipe, isLoading, error } = useSelector(state => state.recipes); const user = useSelector(state => state.auth.user); useEffect(() => { dispatch(resetCurrentRecipe()); dispatch(fetchRecipe(id)); return () => dispatch(resetCurrentRecipe()); }, [dispatch, id]); if (isLoading || !currentRecipe && !error) return <Loader fullPage />; if (error) return <section className="section"><div className="form-alert">{error}</div></section>; const owner = String(currentRecipe.author?._id) === String(user?.id) || user?.role === "admin"; if (!owner) return <Navigate to={`/recipes/${currentRecipe.slug}`} replace />; const submit = async payload => { const result = await dispatch(updateRecipe({ id: currentRecipe._id, payload })).unwrap(); toast.success("Recipe updated"); navigate(`/recipes/${result.recipe.slug}`); }; return <section className="section recipe-editor"><div className="page-heading"><span className="eyebrow">Refine your recipe</span><h1>Edit {currentRecipe.title}</h1></div><RecipeForm recipe={currentRecipe} onSubmit={submit} submitLabel="Save & publish" /></section>; }
