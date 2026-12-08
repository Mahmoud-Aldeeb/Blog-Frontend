# Blog: frontend

The React client for a small writing community. Readers get a photo-first feed, a post page with comments and replies, profiles they can follow, search, bookmarks and notifications. Writers get a composer that shows a post the way it will read. Admins get a dashboard and six management tables.

- Live: https://blog-frontend-psi-beryl.vercel.app
- API it talks to: https://blog-backend-pink-phi.vercel.app ([Blog-Backend](https://github.com/Mahmoud-Aldeeb/Blog-Backend))

## Stack

| | |
| --- | --- |
| UI | React 19, TypeScript 5 |
| Build | Create React App (`react-scripts` 5) |
| Routing | React Router 7 |
| State | Redux Toolkit 2 (`redux/slices`), plus three contexts for the composer, the post overlay and bookmarks |
| HTTP | axios, wrapped once in `src/services/http.ts` |
| Styling | Tailwind 3 for layout utilities, `src/index.css` for the rest, Bootstrap Icons |
| Small pieces | react-toastify for messages, sweetalert for confirmations, date-fns for dates |

## Running it

```bash
npm install          # .npmrc pins legacy-peer-deps: react-scripts 5 does not accept TypeScript 5 as a peer
npm start            # http://localhost:3000, API expected at http://localhost:5000
npm run build        # production bundle in build/
npx tsc --noEmit     # type check
```

Build-time environment variables:

| Variable | Used for |
| --- | --- |
| `REACT_APP_API_URL` | Base URL of the API. Falls back to `http://localhost:5000`. |
| `REACT_APP_GOOGLE_CLIENT_ID` | Google sign-in client id in development |
| `REACT_APP_GOOGLE_CLIENT_ID_PROD` | Google sign-in client id in a production build |

## What is built

### The feed

`/` is the feed (`/home` redirects to it). Six posts load at a time, and the next six load when a sentinel 500 px below the viewport comes into view. Two guards keep a slow response from landing on a newer list: a `busy` ref and a request id. The list, page and scroll position are cached in module scope, so opening a post and pressing Back returns to the same place in the feed.

A sticky category filter sits above the posts: All posts, React, Node.js, NestJS, Databases, Career. The choice lives in the URL (`/?category=React`), so a filtered feed can be linked and reloaded.

Each card carries the cover image, the category chip, the writer, the date, the title, the opening line (with See more, which expands in place), the like and comment counts, and a bookmark button. A card opens the post overlay: the post reads over the feed without losing the scroll position. The same post also has its own page at `/posts/details/:id`.

![The feed on the live site](docs/screenshots/feed.png)

### A post and its comments

A post page shows the cover image, category, date, read time, the writer with their bio, the title and the body.

![A post](docs/screenshots/post.png)

The post body is plain text from a textarea, so the markup is deliberately small: a blank line ends a paragraph, `## ` starts a heading, and ``` opens a code block that runs until the next fence. `parsePostBody` turns that into React elements; author text is never set as HTML.

Under the post: a comment box, comments, and replies one level deep. A comment can be edited and deleted by its author, liked, and opened to show who liked it. The mention picker reads the user list as you type after an `@` and keeps a name together through its spaces.

![Comments, likes and replies](docs/screenshots/comments.png)

### The composer

The "Write something, ..." box on the feed opens the editor in place, and `/posts/create-post` opens the same editor as a page. The editor is laid out like the post it will produce: category, cover image (drag a file in or click to pick one), title, opening line, body. Nothing is submitted until Publish.

A draft is written to `localStorage` 600 ms after typing stops and comes back when the editor reopens. Photos are resized and re-encoded in the browser (longest side 1024 px, JPEG at 0.85) before upload, because Vercel rejects any request body over 4.5 MB before the API runs.

![The composer](docs/screenshots/compose.png)

### Profiles and following

A profile shows the avatar, bio, join date and counts: posts, followers, following, likes received, replies received. Below them, the writer's posts newest first, as a grid. Edit profile, photo upload, follow or unfollow, and share sit in the header. Followers, following and the people who liked a post open in a modal with its own pagination.

![A profile](docs/screenshots/profile.png)

`/following` is the same card grid, limited to the writers you follow.

![The following feed](docs/screenshots/following.png)

### Search, bookmarks, notifications

- **Search** (`/search`): a 350 ms debounce, the query kept in the URL so a result page can be linked, and infinite scroll over the results.
- **Bookmarks** (`/bookmarks`): save from any card, newest save first. The saved ids are loaded once into a context, so every card knows its own state without a request.
- **Notifications** (`/notifications`): a bell in the header with the unread count, the list itself, and mark-all-read. Likes, comments, replies and new followers arrive here.
- **Email unsubscribe** (`/notifications/email-unsubscribe/:token`): the link in a comment email opens a page that asks before it turns comment emails off, so a link scanner that follows the URL cannot switch them off for someone.

### Accounts

Register, sign in, Google sign-in, email verification, forgot password and reset password each have their own screen under `src/pages/forms/` and `src/pages/verify-email/`. The newsletter form in the footer subscribes an address, and the confirm and unsubscribe links land on `/newsletter/confirm/:token` and `/newsletter/unsubscribe/:token`.

### Admin

`/admin-dashboard` is open to admins only; every admin route checks `user?.isAdmin` and sends everyone else back to the feed. The overview shows total users, posts, categories and comments, the recent activity list and quick actions.

![The admin dashboard](docs/screenshots/admin-dashboard.png)

Six tables sit behind the sidebar: users, posts, categories, comments, newsletter and subscribers. They share one table kit (`adminKit.tsx`) for the search box and sortable column headers, and each one carries its own actions.

- **Posts**: search by title, writer or category, sort by any column, edit a post's title and category in place, open or delete a post.
- **Comments**: read every comment on the site, edit the words, delete a comment and its replies.
- **Users**: every account with its post count and join date, open a profile or delete an account.
- **Categories**: add a category, see how many posts each one holds, delete one.
- **Newsletter**: queue a post for the confirmed list and watch the batches go out.
- **Subscribers**: every address with the state it is in (confirmed, waiting, left), search, pause or remove one.

![The posts table](docs/screenshots/admin-posts.png)

![The comments table](docs/screenshots/admin-comments.png)

### On a phone

Below 1080 px the feed drops to one column and the header becomes a compact bar with a bottom tab bar (Posts, Following, Write, Profile).

<img src="docs/screenshots/mobile-feed.png" alt="The feed at 390 px" width="360">

## Screens

| Path | Screen |
| --- | --- |
| `/` and `/posts` | The feed, with the category filter in `?category=` |
| `/following` | Posts from the writers you follow |
| `/search?q=` | Search results |
| `/posts/details/:id` | A post with its comments |
| `/posts/create-post` | The composer |
| `/posts/categories/:category` | Posts in one category |
| `/profile/:id` | A writer's profile and their posts |
| `/bookmarks` | Saved posts, signed in |
| `/notifications` | Your notifications, signed in |
| `/login`, `/register` | Sign in, sign up |
| `/forgot-password`, `/reset-password/:userId/:token` | Password reset |
| `/users/:userId/verify/:token` | Email verification |
| `/newsletter/confirm/:token`, `/newsletter/unsubscribe/:token` | Newsletter result pages |
| `/notifications/email-unsubscribe/:token` | Turn comment emails off |
| `/admin-dashboard` and its six tables | Admin area, admins only |
| anything else | Not found |

## Structure

```
src/
  index.tsx                  entry point: mounts App inside the Redux provider
  App.tsx                    every route in the app
  index.css                  the global stylesheet: fonts, tokens, pages, admin
  pages/                     one folder per screen
    posts/                   the feed
    following/               the following feed
    search/                  search
    bookmarks/               saved posts
    notifications/           the list and the email-unsubscribe page
    post-details/            a post, its comments, the edit modal
    create-post/             the composer page
    profile/                 a profile and the profile edit modal
    category/                posts filtered by category
    forms/                   login, register, forgot password, reset password
    verify-email/            email verification
    newsletter/              confirm and unsubscribe result pages
    admin/                   the admin area
      AdminLayout.tsx        the shell: sidebar plus overview
      AdminOverview.tsx      the counts, recent activity and quick actions
      UsersTable.tsx         users, open a profile, delete
      PostsTable.tsx         posts, inline edit, open, delete
      CategoriesTable.tsx    categories, add, delete
      CommentsTable.tsx      every comment, edit, delete
      NewsletterTable.tsx    queue a post, watch the batches
      SubscribersTable.tsx   the list with each address's state
      adminKit.tsx           the shared search and sort state for the tables
    not-found/               the 404 page
  components/                pieces more than one screen uses
    layout/                  Header, HeaderRight, Navbar, Tabbar, Footer
    posts/                   PostItem, PostList, PostBody, PostOverlay, CategoryFilter
    comments/                AddComment, CommentList, CommentItem, UpdateCommentModal, MentionTextarea
    composer/                the composer box, the editor and its context
    people/                  LikersButton, PeopleModal, PeopleToFollow
    notifications/           NotificationBell
    newsletter/              SubscribeForm
    ui/                      States, WritingLine, ErrorBoundary
    GoogleLoginButton.tsx    the Google sign-in button
  redux/
    store.ts                 the store
    slices/                  one slice per domain: auth, post, comment, category, profile, password
    apiCalls/                the thunks that call the API and dispatch into a slice
  services/                  data access: one typed function per API endpoint
    http.ts                  the axios instance, base URL, auth and upload config
    posts.ts                 feed, following, search, single post, likes, bookmarks
    comments.ts              create, update, delete, list, like
    users.ts                 profiles, photo, follow, followers, following, counts
    auth.ts                  login, register, verify email, Google sign-in
    categories.ts            list, count, create, delete
    password.ts              reset link, check link, set a new password
  hooks/                     React logic a screen shares or needs out of its JSX
  lib/                       small functions with no React and no state
    imageUpload.ts           resize a picked photo in the browser
    apiError.ts              readable messages out of axios failures
    formatDate.ts            date format, avatar letter and initials
    useDocumentMeta.ts       title and description for the current page
  config/googleConfig.ts     load the Google SDK and render the button
  types/                     the shared types, re-exported from types/index.ts
api/                         the two serverless functions Vercel runs beside the build
  sitemap.js                 builds /sitemap.xml from the live post list
  post-meta.js               answers /posts/details/:id with that post's own tags
public/                      index.html, favicon, robots.txt and served images
docs/screenshots/            the images in this README
```

## How the code is organised

```
page or component  ->  redux thunk  ->  services/  ->  http.ts  ->  API
      (view)            (dispatch)      (data)        (one client)
```

- **Services own the API.** Every endpoint is one typed function in `src/services/`. No component or thunk builds a URL, sets a bearer header or reads `response.data`.
- **`http.ts` is the only axios instance.** The base URL, the auth config and the multipart config live there.
- **Thunks own state.** `redux/apiCalls/` dispatches into the slice, toasts and keeps the signed-in user in `localStorage`.
- **Components own presentation.** A page reads state, calls thunks and renders components, so two screens cannot drift apart.
- **Types are shared, not redefined.** Domain shapes in `types/post.ts` and `types/user.ts`, API shapes in `types/api.ts`, state shapes in `types/state.ts`.

Where a change goes:

| Change | File |
| --- | --- |
| A new API call, or a changed endpoint | `src/services/<domain>.ts` |
| Anything that dispatches, toasts or touches `localStorage` | `src/redux/apiCalls/<domain>ApiCall.ts` |
| A screen's layout | `src/pages/<screen>/` |
| A block two screens use | `src/components/` |
| A shape the API or the store returns | `src/types/` |
| A pure helper (formatting, parsing) | `src/lib/` |
| Stateful logic a component should not carry | `src/hooks/` |

## Deploying

Vercel, static build. `vercel.json` builds with `@vercel/static-build` from `build/`, caches `/static/*` for a year, routes `/sitemap.xml` to `api/sitemap.js` and `/posts/details/:id` to `api/post-meta.js`, and sends every other path to `index.html` so the client router owns the URLs.

```bash
vercel --prod
```

The app itself is rendered in the browser. The two functions in `api/` exist for the things a crawler or a link preview needs before JavaScript runs: a sitemap built from the live post list, and per-post title, description and preview tags.
