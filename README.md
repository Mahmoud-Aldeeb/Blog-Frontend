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
    home/                    Home plus its sections: Hero, Stats, Cta
    posts/                   the all-posts feed
    following/               the feed of writers you follow
    post-details/            a post, its comments and the edit modal
    create-post/             the compose page
    profile/                 a writer's profile and the profile edit modal
    category/                posts filtered by category
    forms/                   login, register, forgot password, reset password
    verify-email/            email verification screen
    not-found/               the 404 page
    admin/                   the admin area
      AdminSidebar.tsx       the admin navigation rail
      AdminOverview.tsx      dashboard cards, recent activity, profile summary
      AdminLayout.tsx        the admin shell: sidebar plus overview
      UsersTable.tsx         users list, delete user
      PostsTable.tsx         posts list, delete post
      CategoriesTable.tsx    categories list, delete category
      AddCategoryForm.tsx    the add-category form the table opens
      CommentsTable.tsx      comments list, delete comment
  components/                pieces shared by more than one page
    layout/                  Header, HeaderRight, Navbar, Tabbar, Footer
    posts/                   PostItem, PostList, PostOverlay (the read overlay)
    comments/                AddComment, CommentList, CommentItem, UpdateCommentModal
    people/                  LikersButton, PeopleModal (likers, followers, following)
    ui/                      States, WritingLine, ErrorBoundary
    GoogleLoginButton.tsx    the Google sign-in button
  redux/
    store.ts                 the store
    slices/                  one slice per domain: auth, post, comment,
                             category, profile, password
    apiCalls/                one file per domain: the thunks that call the API
                             and dispatch into that domain's slice
  services/                  data access: one typed function per API endpoint
    http.ts                  the axios instance, base URL, auth and upload config
    posts.ts                 feed, following feed, single post, likes, likers,
                             create, update, delete
    comments.ts              create, update, delete, list, like
    users.ts                 profiles, profile photo, follow, followers,
                             following, counts
    auth.ts                  login, register, verify email, Google sign-in
    categories.ts            list, count, create, delete
    password.ts              reset link, check link, set new password
  hooks/                     React logic a screen shares or needs out of its JSX
    useFollow.ts             follow state and toggle on a profile
    useConfirmDelete.ts      the confirm-then-delete dialog used by admin and comments
    useProfileForm.ts        profile edit form state and submit
    useRecentActivity.ts     the admin dashboard activity list
    useDraftAutosave.ts      compose page draft saving
  lib/                       small functions with no React and no state
    formatDate.ts            date format, avatar letter and initials
    apiError.ts              readable messages out of axios failures
    commentAuthor.ts         read a comment's author from either payload shape
    imageUpload.ts           resize a picked photo in the browser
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
than one page uses it, and anything under `lib/` is a function, not a
screen. Admin styles, like every other style, are in `src/index.css`.

## Architecture

```
page or component  ->  redux thunk  ->  services/  ->  http.ts  ->  API
      (view)            (dispatch)      (data)        (one client)
```

- **Services own the API.** Every endpoint is one typed function in
  `src/services/`. No component or thunk builds a URL, sets a bearer header or
  reads `response.data`; they call a service and get a typed value back.
- **`http.ts` is the only axios instance.** The base URL, the auth config and
  the multipart config live there. Nothing else imports axios.
- **Thunks own state.** `redux/apiCalls/` keeps what belongs to redux: dispatch
  into the slice, toast, and the copy of the signed-in user in localStorage.
- **Components own presentation.** A page reads state, calls thunks and renders
  components from `components/`, so two screens cannot drift apart.
- **Types are shared, not redefined.** Domain shapes in `types/post.ts` and
  `types/user.ts`, API shapes in `types/api.ts`, state shapes in `types/state.ts`,
  all re-exported from `types/index.ts`.

**Where a change goes**

| Change | File |
| --- | --- |
| A new API call, or a changed endpoint | `src/services/<domain>.ts` |
| Anything that dispatches, toasts or touches localStorage | `src/redux/apiCalls/<domain>ApiCall.ts` |
| A screen's layout | `src/pages/<screen>/` |
| A block two screens use | `src/components/` |
| A shape the API or the store returns | `src/types/` |
| A pure helper (formatting, parsing) | `src/lib/` |
| Stateful logic a component should not carry | `src/hooks/` |

## Status and what is claimed

Nothing here has been released from this branch yet. The refactor changes
structure only. It was checked by capturing 14 pages at 390 and 1280 pixels
against the pre-refactor build (text, overflow and pixels identical) and by a
logged-in flow script (login, comment, reply, like, follow and unfollow, admin
dashboard and four admin tables). One bug was fixed separately: a liked comment
now shows its new count.

Earlier performance numbers (CLS 0.178 on desktop, and per-post metadata as a
future fix) are a dated baseline from before this work. No after-release
numbers are recorded, so none are claimed. The feed is rendered in the browser,
not on the server. Search visibility comes from the sitemap, the links between
pages, and the per-post metadata function.
