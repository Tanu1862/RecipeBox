import EmptyState from "../common/EmptyState";
import RecipeCard from "./RecipeCard";
import RecipeSkeleton from "./RecipeSkeleton";

export default function RecipeGrid({ recipes, loading, mine, renderActions }) {
  if (loading) return <div className="recipe-grid">{Array.from({ length: 6 }, (_, index) => <RecipeSkeleton key={index} />)}</div>;
  if (!recipes?.length) return <EmptyState title="No recipes found" message={mine ? "Your next delicious idea can start here." : "Try changing the filters or check back soon."} />;
  return <div className="recipe-grid">{recipes.map(recipe => <RecipeCard key={recipe._id} recipe={recipe} mine={mine} actions={renderActions?.(recipe)} />)}</div>;
}
