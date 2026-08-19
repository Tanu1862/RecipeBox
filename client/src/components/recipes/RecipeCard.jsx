import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiBookmark,
  FiClock,
  FiMessageCircle,
  FiStar,
} from "react-icons/fi";
import { useState } from "react";
import { useSelector } from "react-redux";

import RecipeStatusBadge from "./RecipeStatusBadge";
import SaveToCookbookModal from "../cookbooks/SaveToCookbookModal";

export default function RecipeCard({ recipe, mine = false, actions }) {
  const [modal, setModal] = useState(false);
  const [saves, setSaves] = useState(recipe.savesCount || 0);

  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );

  const navigate = useNavigate();
  const location = useLocation();

  const handleSave = () => {
    if (isAuthenticated) {
      setModal(true);
      return;
    }

    navigate("/login", {
      state: {
        from: location,
      },
    });
  };

  return (
    <>
      <article className="recipe-card">
        <Link
          className="recipe-image"
          to={`/recipes/${recipe.slug || recipe._id}`}
        >
          {recipe.coverImage?.url ? (
            <img
              src={recipe.coverImage.url}
              alt={recipe.title}
              loading="lazy"
            />
          ) : (
            <div className="recipe-placeholder">🍲</div>
          )}

          {mine && <RecipeStatusBadge status={recipe.status} />}
        </Link>

        <div className="recipe-card-body">
          <div className="recipe-meta">
            <span>{recipe.category || "Uncategorized"}</span>
            <span>{recipe.difficulty || "Easy"}</span>
          </div>

          <Link to={`/recipes/${recipe.slug || recipe._id}`}>
            <h3>{recipe.title}</h3>
          </Link>

          {recipe.author?.username ? (
            <Link
              className="recipe-author author-inline"
              to={`/u/${recipe.author.username}`}
            >
              {recipe.author.avatar ? (
                <img
                  src={recipe.author.avatar}
                  alt={recipe.author.name || "Recipe author"}
                />
              ) : (
                <i>{recipe.author.name?.[0] || "U"}</i>
              )}

              <span>by {recipe.author.name}</span>
            </Link>
          ) : (
            <p className="recipe-author">by You</p>
          )}

          <div className="recipe-stats">
            <span>
              <FiClock />
              {recipe.totalTime || 0} min
            </span>

            <span>
              <FiStar />
              {Number(recipe.averageRating || 0).toFixed(1)} (
              {recipe.ratingCount || 0})
            </span>

            <span>
              <FiMessageCircle />
              {recipe.commentsCount || 0}
            </span>

            <button
              type="button"
              className="card-save"
              onClick={handleSave}
              aria-label={`Save ${recipe.title} to cookbook`}
            >
              <FiBookmark />
              {saves}
            </button>
          </div>

          {actions && (
            <div className="recipe-actions">
              {actions}
            </div>
          )}
        </div>
      </article>

      {modal && (
        <SaveToCookbookModal
          recipe={recipe}
          onClose={() => setModal(false)}
          onCountChange={setSaves}
        />
      )}
    </>
  );
}