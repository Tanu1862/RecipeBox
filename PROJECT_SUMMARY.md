# RecipeBox Project Summary

## Project title

RecipeBox — Social Recipe Management and Meal Planning Platform

## Problem statement

Recipes, creator interactions, saved ideas, and weekly meal plans are commonly split across unrelated applications. This fragmentation makes it difficult for home cooks to discover trusted recipes, organize them, follow creators, and turn inspiration into a practical plan.

## Proposed solution

RecipeBox is an “Instagram for Foodies” built as a MERN web application. It combines recipe publishing and discovery with social profiles, follows, comments, ratings, private or public cookbooks, a weekly meal planner, notifications, and protected administration.

## Objectives

- Give cooks one searchable source for community recipes.
- Let creators publish drafts and complete recipes with Cloudinary-hosted images.
- Build trust through profiles, follows, comments, replies, ratings, and reviews.
- Convert discovery into action through cookbooks and weekly meal planning.
- Protect user data and moderation operations with server-side authorization.
- Remain maintainable, responsive, seedable, and deployable as a portfolio project.

## User roles

- **Guest:** browses published recipes and public profiles and reads public engagement.
- **User:** manages a profile and recipes, follows users, interacts with recipes, maintains cookbooks and meal plans, and receives notifications.
- **Admin:** accesses aggregate statistics, manages account status and roles, and moderates recipes and comments. Self-protection and last-active-admin rules prevent administrative lockout.

## Main modules

Authentication, profiles, recipe CRUD, media upload, advanced search, social graph, personalized feed, comments and replies, ratings and reviews, cookbooks and saves, weekly meal planning, notifications, administration, seed data, and count repair.

## Technology stack

- React 19, React Router, Redux Toolkit, React Hook Form, React Dropzone, dnd-kit, Axios, Vite
- Node.js, Express, express-validator, JWT, bcrypt, Helmet, CORS, Multer, Cloudinary
- MongoDB and Mongoose
- Netlify/Vercel-compatible frontend and Render/Railway-compatible backend

## Database models

`User`, `Recipe`, `Follow`, `Comment`, `Rating`, `Cookbook`, `MealPlan`, and `Notification`. Compound and partial indexes enforce follow uniqueness, one rating per user and recipe, one meal plan per user and week, and one default cookbook per user.

## API architecture

The JSON REST API is mounted under `/api`. Middleware handles CORS, security headers, body limits, rate limits, authentication, role authorization, validation, not-found responses, and normalized errors. Controllers apply ownership checks and delegate reusable notification, rating, cookbook-count, and Cloudinary behavior to services.

## Search architecture

The server builds MongoDB filters from escaped search text and normalized query parameters. Included ingredients use AND semantics, excluded ingredients use NOT semantics, tags use all-match semantics, and category, cuisine, difficulty, time, rating, author, sorting, and capped pagination are evaluated by MongoDB. The client stores filters in the URL and debounces free-text search.

## Social graph logic

`Follow` uses a unique `(follower, following)` index. Self-follows and inactive targets are rejected. Feed queries use active followed authors and fall back to ranked published recommendations. Follow counters are clamped and can be derived again using the repair command.

## Image upload pipeline

Authenticated multipart uploads use Multer memory storage with MIME, count, and 5 MB limits. Buffers stream directly to user-scoped Cloudinary folders. MongoDB stores secure URLs and public IDs. Partial uploads are cleaned after failure, replaced recipe/cookbook images are deleted, and recipe deletion performs best-effort remote cleanup without crashing on a missing public ID.

## Security

Passwords use bcrypt and are excluded from normal queries. JWT middleware rejects missing, invalid, expired, null, and undefined tokens and inactive accounts. Registration and profile updates cannot set roles; recipes and cookbooks cannot accept client-supplied ownership or counters. Admin routes require backend role authorization. Input validation, ObjectId validation, escaped regexes, restricted CORS, rate limiting, memory-only uploads, and production-safe error responses reduce common attack paths.

## Testing

The final audit includes JavaScript syntax checks, production builds, dependency audits, local server/client startup, health and CORS requests, database-backed authentication and Phase 4 API flows, seed creation/destruction, seeded logins, moderation authorization, deletion cascades, and count repair. Real Cloudinary behavior and visual checks on physical browsers/devices remain credential- and environment-dependent manual checks.

## Deployment

Deploy MongoDB to Atlas, the Express service to Render or Railway, and the Vite client to Vercel or Netlify. Configure server secrets and comma-separated frontend origins, set `VITE_API_URL` before the frontend build, enable SPA fallback, and verify `/api/health`. Production must use dedicated Cloudinary credentials and must not retain seed credentials.

## Future scope

WebSocket notifications, automated Playwright and visual-regression testing, collaborative cookbooks, shopping-list generation, nutritional integrations, background media cleanup, and transaction-backed cascade jobs.
