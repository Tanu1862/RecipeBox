# RecipeBox — Social Recipe Management Platform

RecipeBox is a production-minded MERN application for discovering, publishing, organizing, and planning meals around real community recipes—an “Instagram for Foodies.” It includes authentication, Cloudinary media, recipe CRUD, advanced discovery, social profiles, feeds, comments, ratings, digital cookbooks, drag-and-drop meal planning, notifications, administration, realistic seeding, and maintenance tooling.

## Main features

- JWT registration, login, session restoration, profiles, roles, and protected routes
- Draft/published recipes, unique slugs, dynamic ingredients/instructions, nutrition, and image galleries
- Cloudinary memory-stream uploads with type/size controls and safe cleanup
- Advanced URL-persistent search with include/exclude ingredients, tags, time, rating, cuisine, and sorting
- Public profiles, follows, follower/following lists, personalized feed, and recommendation fallback
- Threaded comments with edit/moderation and reply-preserving deletion
- One rating per user, reviews, distribution, and exact aggregate recalculation
- Private/public digital cookbooks and one-per-user default Saved Recipes collection
- Unique-user save counts even when a recipe appears in several cookbooks
- Monday–Sunday drag-and-drop meal planner plus mobile add/edit fallback
- Polling notifications for follows, comments, replies, ratings, and first saves
- Backend-protected admin dashboard and user/recipe/comment moderation
- Seed, seed-destroy, and count-repair commands
- Restricted multi-origin CORS, health endpoint, pagination, rate limiting, and production-safe errors

## Technology stack

Client: React, Vite, React Router, Redux Toolkit, React Redux, Axios, React Hook Form, React Dropzone, dnd-kit, React Toastify, React Icons, responsive CSS.

Server: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Cloudinary, Multer memory storage, express-validator, Helmet, CORS, Morgan, express-rate-limit, cookie-parser, slugify.

## Architecture

```text
RecipeBox/
├── client/
│   ├── public/_redirects
│   └── src/
│       ├── api/                 # Shared Axios instance
│       ├── app/                 # Redux store
│       ├── components/          # Common, recipe, social, cookbook, planner, notification, admin UI
│       ├── features/            # Separate Redux feature slices and services
│       ├── layouts/             # Main and admin layouts
│       ├── pages/               # Public, protected, cookbook, social, and admin pages
│       ├── routes/              # Public, protected, and admin guards
│       ├── services/            # Upload service
│       └── utils/               # Auth storage and form transforms
├── server/
│   ├── config/                  # MongoDB and Cloudinary
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── scripts/
│   ├── services/
│   ├── utils/
│   └── validators/
├── API_DOCUMENTATION.md
├── LICENSE
└── README.md
```

The backend owns authorization, normalization, engagement counters, and visibility. The frontend uses one Axios instance and independent Redux slices so concurrent features do not share generic loading state.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- MongoDB 7+ locally or MongoDB Atlas
- Cloudinary account for real image upload/deletion

## Local installation

```bash
git clone <your-repository-url>
cd RecipeBox
cd server && npm install
cd ../client && npm install
```

Create environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### Server environment

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/recipebox
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

`CLIENT_URL` may be a comma-separated allowlist, for example `http://localhost:5173,https://recipebox.example.com`. Never commit real `.env` files.

### Client environment

```env
VITE_API_URL=http://localhost:5000/api
```

## MongoDB and Cloudinary setup

Start local MongoDB using your platform service manager, or set `MONGO_URI` to an Atlas connection string. Existing deployments should synchronize the new indexes through their normal controlled production process.

Create a Cloudinary account and copy the cloud name, API key, and API secret into `server/.env`. Images stream directly from Multer memory storage to `recipebox/users/{userId}/recipes`; the API server does not retain uploaded files.

## Run and build

Server development:

```bash
cd server
npm run dev
```

Client development:

```bash
cd client
npm run dev
```

Production checks and startup:

```bash
cd client && npm run build
cd ../server && npm start
```

Health check: `GET http://localhost:5000/api/health`.

## Seed and maintenance

These commands require `server/.env`:

```bash
cd server
npm run seed
npm run repair:counts
npm run seed:destroy
```

Seed login credentials:

```text
Admin: admin@recipebox.com / Admin123!
User:  user1@recipebox.com / User123!
```

They are development-only credentials and must never become production defaults. Seeding refuses to duplicate existing seed accounts. `repair:counts` derives follow, comment, rating, and unique-user save counts from source collections.

## Data consistency rules

- Follow uniqueness and one-rating-per-user are enforced by compound indexes.
- Standalone-MongoDB follow updates use tracked compensation; production replica sets may add transactions.
- Counters are clamped at zero.
- Rating averages are aggregated from Rating documents, never incrementally approximated.
- Recipe saves count unique users, not cookbook placements.
- Recipe deletion removes comments, ratings, cookbook references, meal-plan entries, notifications, and Cloudinary images.
- Admin “delete user” safely deactivates the account, removes follows, repairs affected follow counters, and preserves authored content for auditability.

## API documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for every endpoint, authentication requirement, query/body format, response shape, examples, and common errors.

## Deployment

### Backend — Render or Railway

1. Deploy the repository with root directory `server`.
2. Use build command `npm install` and start command `npm start`.
3. Configure every server environment variable with an Atlas URI, strong JWT secret, production client origin, and Cloudinary credentials.
4. Verify `/api/health` reports `database: connected`.

### Frontend — Vercel or Netlify

1. Use root directory `client`, build command `npm run build`, and output directory `dist`.
2. Set `VITE_API_URL=https://your-api.example.com/api` before building.
3. Netlify uses `public/_redirects` for SPA route refreshes. On Vercel, configure an equivalent rewrite to `/index.html` if the platform does not infer the Vite SPA fallback.
4. Add the deployed frontend origin to backend `CLIENT_URL`.

### Database and media

Use MongoDB Atlas network/user restrictions and Cloudinary production credentials. Do not reuse seed credentials, development JWT secrets, or unrestricted origins.

## Security and production behavior

- Password hashes and private emails are excluded from public APIs.
- JWT secrets are mandatory, role changes are admin-only, and admin APIs use backend `protect` plus `authorize("admin")`.
- Users cannot supply recipe authors, cookbook owners, engagement counters, or admin roles.
- Regex input is escaped and IDs are validated.
- File MIME type, count, and 5 MB limits are enforced in memory.
- Sensitive mutations are rate limited.
- Production errors omit stack traces.
- CORS uses configured origins and rejects wildcard credential access.
- Inactive/deleted accounts fail authentication middleware checks.

## Known limitations

- Notifications use one-minute polling rather than WebSockets.
- Meal-plan drag and drop is optimized for pointer/keyboard desktop use; mobile intentionally uses the add/edit modal.
- Remote Cloudinary behavior requires valid credentials and network access.
- Standalone local MongoDB cannot provide multi-document transactions, so documented compensation paths are used.
- The current npm advisory feed flags React Router server/RSC code paths not used by this client-only Vite SPA; upgrade when a patched registry release is available.

## Screenshots

Add production screenshots here after deployment:

1. Home page
2. Explore page
3. Advanced search
4. Recipe details
5. Create recipe
6. User profile
7. Feed
8. Comments and ratings
9. Cookbooks
10. Meal planner
11. Notifications
12. Admin dashboard
13. Manage users
14. Mobile responsive view

Screenshots must be captured from the deployed application; none are fabricated in this repository.

## Project attribution

Author: `Tanveer Faruk Mujawar`  
Institution/company: `SHIVAJI UNIVERSITY, KOLHAPUR`  
Project repository: `https://github.com/Tanu1862/RecipeBox`  
Live application: `https://recipe-box-two-nu.vercel.app/`

## Future improvements

- WebSocket notifications
- Grocery-list generation from meal plans
- Collaborative cookbooks
- Accessibility audit with assistive technologies
- Automated browser E2E and visual-regression suites
- Transaction-backed cascade jobs and background media cleanup

## License

Released under the [MIT License](./LICENSE).
