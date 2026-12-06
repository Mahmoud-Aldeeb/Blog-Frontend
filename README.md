# Blog frontend

The React client for the blog: a public feed of photo-led posts, a compose page
that writes a post the way it will read, a profile per writer, and an admin area
for users, posts, categories and comments.

Live: https://blog-frontend-psi-beryl.vercel.app
API: https://blog-backend-pink-phi.vercel.app

## Stack

React 19 with Create React App (react-scripts 5), React Router 7, Redux Toolkit
for state and API calls, axios for requests, react-toastify for messages and
sweetalert for confirmations. Everything is TypeScript. Styling is one global
stylesheet, `src/index.css`.

## Running it

```
npm install
npm start          # http://localhost:3000, talks to http://localhost:5000
npm run build      # production bundle in build/
npx tsc --noEmit   # type check
```

Environment variables, read at build time:

| Variable | Used for |
| --- | --- |
| `REACT_APP_API_URL` | Base URL of the API. Falls back to `http://localhost:5000`. |
| `REACT_APP_GOOGLE_CLIENT_ID` | Google sign-in client id in development. |
| `REACT_APP_GOOGLE_CLIENT_ID_PROD` | Google sign-in client id in a production build. |

`.npmrc` pins `legacy-peer-deps=true`. react-scripts 5 only accepts TypeScript
3 or 4 as a peer, so without that line `npm install` fails on TypeScript 5 and
the build never starts.

## Deploying

Vercel, static build. `vercel.json` builds with `@vercel/static-build` from
`build/`, caches `/static/*` for a year, and sends every other path to
`index.html` so the client router owns the URLs.

```
vercel --prod
```

## Routes

| Path | Page |
| --- | --- |
| `/` | Home: hero, latest posts, stats, call to action |
| `/posts` | All posts |
| `/posts/details/:id` | A single post with its comments |
| `/posts/categories/:category` | Posts in one category |
| `/posts/create-post` | Compose, signed-in only |
| `/profile/:id` | A writer's profile and their posts |
| `/login`, `/register` | Sign in, sign up |
| `/forgot-password`, `/reset-password/:userId/:token` | Password reset |
| `/users/:userId/verify/:token` | Email verification |
| `/admin-dashboard` | Admin overview, admins only |
| `/admin-dashboard/users-table`, `/posts-table`, `/categories-table`, `/comments-table` | Admin tables, admins only |
| anything else | Not found |

## Structure

```
src/
  index.tsx                  entry point: mounts App inside the Redux provider
  App.tsx                    every route in the app
  index.css                  the whole stylesheet: fonts, tokens, layout, pages
  images/                    images bundled by the build
  pages/                     one folder per screen
    home/                    Home plus its sections: Hero, Stats, Cta, ErrorBoundary
    posts-page/              the all-posts feed
    post-details/            a post, its comments and the edit modal
    create-post/             the compose page
    profile/                 a writer's profile and the profile edit modal
    category/                posts filtered by category
    forms/                   login, register, forgot password, reset password
    verify-email/            email verification screen
    not-found/               the 404 page
    admin/                   the admin area
      AdminSidebar.tsx       the admin navigation rail
      AdminMain.tsx          dashboard cards, recent activity, profile summary
      AdminDashboard.tsx     dashboard layout: sidebar plus main
      UsersTable.tsx         users list, delete user
      PostsTable.tsx         posts list, delete post
      CategoriesTable.tsx    categories list, delete category
      AddCategoryForm.tsx    the add-category form the table opens
      CommentsTable.tsx      comments list, delete comment
  components/                pieces shared by more than one page
    layout/                  Header, HeaderRight, Navbar, Tabbar, Footer
    posts/                   PostItem, PostList, PostOverlay (the read overlay)
    comments/                AddComment, CommentList, UpdateCommentModal
    pagination/              Pagination: the page switcher under the all-posts feed
    sidebar/                 the filter sidebar on the all-posts page
    ui/                      States: loading, empty and error blocks
    GoogleLoginButton.tsx    the Google sign-in button
  redux/
    store.ts                 the store
    slices/                  one slice per domain: auth, post, comment,
                             category, profile, password
    apiCalls/                one file per domain: the thunks that call the API
                             and dispatch into that domain's slice
  lib/                       small functions with no React and no state
    formatDate.ts            the date format used across the site
    apiError.ts              pull a readable message out of an axios failure
    commentAuthor.ts         read a comment's author from either payload shape
  utils/                     browser-facing helpers
    request.ts               the axios instance and its base URL
    imageUpload.ts           resize a picked photo in the browser, read upload errors
  config/
    googleConfig.ts          load the Google SDK, initialise and render the button
  types/                     every shared type
    user.ts, post.ts         the domain shapes: User, Post, Comment, Category
    state.ts                 the shape of each slice and RootState
    store.ts                 AppDispatch and AppThunk
    auth.ts                  the Google login result
    api.ts                   API error bodies and query parameters
    google.d.ts              the parts of the Google Identity SDK that are used
    index.ts                 the single import point for all of the above
public/                      index.html, favicon, images that are served as files
```

Two rules keep the folders honest: a file lives in `components/` only when more
than one page uses it, and anything under `lib/` or `utils/` is a function, not a
screen. Admin styles, like every other style, are in `src/index.css`.
