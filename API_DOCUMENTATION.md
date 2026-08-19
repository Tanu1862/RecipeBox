# RecipeBox API Documentation

Base URL: `http://localhost:5000/api` locally. JSON success responses use `{ "success": true, "message": "...", "data": {} }`; errors use `{ "success": false, "message": "...", "errors": [] }`. Protected endpoints require `Authorization: Bearer <JWT>`. Pagination accepts `page` (minimum 1) and `limit` (1–50) and returns `page`, `limit`, `total`, `pages`, `hasNextPage`, and `hasPreviousPage`.

Common errors are `400` malformed input, `401` missing/invalid JWT, `403` insufficient permission, `404` missing/private resource, `409` duplicate, `422` validation failure, `429` rate limit, and `500` unexpected server failure.

This error contract applies to every endpoint in the tables below. Each error returns an appropriate HTTP status and:

```json
{"success":false,"message":"Human-readable error message","errors":[]}
```

Validation failures populate `errors` with field-level details. Production responses never include stack traces.

## Health and authentication

| Method | Path | Auth/role | Query or body | Success |
|---|---|---|---|---|
| GET | `/health` | Public | None | Environment, database state, timestamp |
| POST | `/auth/register` | Public | `{name, username, email, password}` | `201`, user and JWT |
| POST | `/auth/login` | Public | `{email, password}` | User and JWT |
| POST | `/auth/logout` | Public | None | Logout acknowledgement |
| GET | `/auth/me` | User | None | Current safe user |
| GET | `/users/profile` | User | None | Current profile |
| PUT | `/users/profile` | User | `{name?, username?, bio?, avatar?}` | Updated profile |
| PUT | `/users/change-password` | User | `{currentPassword, newPassword}` | Success acknowledgement |

Example registration response:

```json
{"success":true,"message":"Registration successful","data":{"user":{"id":"...","username":"asha"},"token":"..."}}
```

## Recipes and discovery

| Method | Path | Auth/role | Query or body | Success |
|---|---|---|---|---|
| GET | `/recipes` | Public | Search/filter parameters below | Published recipes and pagination |
| POST | `/recipes` | User | Complete recipe object; server supplies author, slug, total time | `201`, recipe |
| GET | `/recipes/my-recipes` | User | `status?, page?, limit?` | Owned drafts and published recipes |
| GET | `/recipes/:idOrSlug` | Optional | None | Public recipe or owned draft |
| PUT | `/recipes/:id` | Owner/admin | Editable recipe fields | Updated recipe |
| PATCH | `/recipes/:id/status` | Owner/admin | `{status:"draft"|"published"}` | Updated recipe |
| DELETE | `/recipes/:id` | Owner/admin | None | Cascading deletion result |

`GET /recipes` supports `search`, `includeIngredients`, `excludeIngredients`, `tags`, `category`, `cuisine`, `difficulty`, `maxTime`, `minRating`, `sort`, `author`, `page`, and `limit`. Multiple ingredients/tags are comma-separated; included ingredients and tags match all. Sort is `newest`, `oldest`, `rating`, `popular`, or `fastest`.

```http
GET /api/recipes?search=pasta
GET /api/recipes?includeIngredients=chicken,rice
GET /api/recipes?excludeIngredients=onion
GET /api/recipes?tags=vegan,quick
GET /api/recipes?difficulty=Easy&maxTime=30
GET /api/recipes?sort=rating&page=1&limit=12
```

## Image uploads

| Method | Path | Auth/role | Request | Success |
|---|---|---|---|---|
| POST | `/uploads/single` | User | Multipart field `image`, JPEG/PNG/WebP ≤5 MB | `{image:{url,publicId}}` |
| POST | `/uploads/multiple` | User | Multipart field `images`, maximum 5 | `{images:[...]}` |
| DELETE | `/uploads/cleanup` | User | `{publicIds:[...]}` scoped to user folder | Cleanup results |

## Social profiles and feed

| Method | Path | Auth/role | Query/body | Success |
|---|---|---|---|---|
| POST | `/follows/:userId` | User | None | Follow status and counters |
| DELETE | `/follows/:userId` | User | None | Unfollow status and counters |
| GET | `/follows/:userId/status` | Optional | None | `{isFollowing}` |
| GET | `/users/:userId/followers` | Optional | `search?, page?, limit?` | Safe user list |
| GET | `/users/:userId/following` | Optional | `search?, page?, limit?` | Safe user list |
| GET | `/users/:username` | Optional | None | Public profile without email |
| GET | `/users/:username/recipes` | Public | `page?, limit?` | Published recipes |
| GET | `/feed` | User | `page?, limit?` | Follow feed or recommendations with `fallbackUsed` |

## Comments and ratings

| Method | Path | Auth/role | Query/body | Success |
|---|---|---|---|---|
| POST | `/recipes/:recipeId/comments` | User | `{text}` | `201`, comment |
| GET | `/recipes/:recipeId/comments` | Public | `page?, limit?` | Top-level comments with replies |
| POST | `/comments/:commentId/replies` | User | `{text}` | `201`, reply |
| PUT | `/comments/:commentId` | Owner | `{text}` | Edited comment |
| DELETE | `/comments/:commentId` | Owner/admin | None | Hard or reply-preserving soft deletion |
| PUT | `/recipes/:recipeId/rating` | User, not author | `{value:1..5, review?}` | Rating and recalculated summary |
| DELETE | `/recipes/:recipeId/rating` | Rating owner | None | Recalculated summary |
| GET | `/recipes/:recipeId/ratings` | Optional | `page?, limit?` | Average, count, distribution, reviews, current rating |
| GET | `/recipes/:recipeId/my-rating` | User | None | Current rating or null |

## Cookbooks and saved recipes

| Method | Path | Auth/role | Query/body | Success |
|---|---|---|---|---|
| POST | `/cookbooks` | User | `{title, description?, isPrivate?}` | `201`, cookbook |
| GET | `/cookbooks` | User | None | Current user's cookbooks |
| GET | `/cookbooks/:id` | Optional | None | Owner/private-safe cookbook detail |
| PUT | `/cookbooks/:id` | Owner | `{title?, description?, coverImage?, isPrivate?}` | Updated cookbook |
| DELETE | `/cookbooks/:id` | Owner | None; default cannot be deleted | Deletion/cover cleanup |
| POST | `/cookbooks/:id/recipes/:recipeId` | Owner | None | Save status and unique-user save count |
| DELETE | `/cookbooks/:id/recipes/:recipeId` | Owner | None | Remaining save status/count |
| GET | `/recipes/:recipeId/save-status` | User | None | `{isSaved,cookbooks}` |

Saving the same recipe in several cookbooks counts once per user in `savesCount`.

## Weekly meal planner

Weeks are normalized to Monday 00:00 UTC. Only published recipes may be assigned; every meal date must be in that week.

| Method | Path | Auth/role | Query/body | Success |
|---|---|---|---|---|
| GET | `/meal-plans` | User | `weekStart=YYYY-MM-DD` | Plan or empty plan |
| PUT | `/meal-plans` | User | `{weekStartDate, meals:[...]}` | Upserted weekly plan |
| POST | `/meal-plans/meals` | User | `{weekStartDate,date,mealType,recipeId,notes?}` | Added meal |
| PUT | `/meal-plans/meals/:mealId` | Owner | `{date?,mealType?,recipeId?,notes?,position?}` | Updated meal |
| DELETE | `/meal-plans/meals/:mealId` | Owner | None | Updated plan |

## Notifications

| Method | Path | Auth/role | Query/body | Success |
|---|---|---|---|---|
| GET | `/notifications` | User | `page?, limit?` | Populated notifications |
| GET | `/notifications/unread-count` | User | None | `{count}` |
| PATCH | `/notifications/:id/read` | Recipient | None | Updated notification |
| PATCH | `/notifications/read-all` | User | None | Updated count |
| DELETE | `/notifications/:id` | Recipient | None | Deletion acknowledgement |

## Administration

Every endpoint requires a valid JWT and `role=admin`.

| Method | Path | Query/body | Success |
|---|---|---|---|
| GET | `/admin/dashboard` | None | Counts, recent activity, top entities |
| GET | `/admin/users` | `search?,role?,isActive?,page?,limit?` | Safe users |
| GET | `/admin/users/:id` | None | Safe user and activity counts |
| PATCH | `/admin/users/:id/status` | `{isActive}` | Updated user |
| PATCH | `/admin/users/:id/role` | `{role}` | Updated user |
| DELETE | `/admin/users/:id` | None | Safe deactivation; content preserved |
| GET | `/admin/recipes` | `search?,status?,author?,page?,limit?` | Recipes |
| PATCH | `/admin/recipes/:id/status` | `{status}` | Moderated recipe |
| DELETE | `/admin/recipes/:id` | None | Cascading deletion and image cleanup |
| GET | `/admin/comments` | `search?,recipe?,user?,page?,limit?` | Comments |
| DELETE | `/admin/comments/:id` | None | Moderated comment |

Self-disable/demotion/deletion and removal of the last active admin are rejected with `400`.
