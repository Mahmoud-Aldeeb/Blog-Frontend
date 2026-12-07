import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Header from "./components/layout/Header";
import Login from "./pages/forms/Login";
import Register from "./pages/forms/Register";
import PostsPage from "./pages/posts/PostsPage";
import FollowingPage from "./pages/following/FollowingPage";
import AdminLayout from "./pages/admin/AdminLayout";
import PostDetails from "./pages/post-details/PostDetails";
import { ToastContainer } from "react-toastify";
import Category from "./pages/category/Category";
import Profile from "./pages/profile/Profile";
import UsersTable from "./pages/admin/UsersTable";
import PostsTable from "./pages/admin/PostsTable";
import CategoriesTable from "./pages/admin/CategoriesTable";
import CommentsTable from "./pages/admin/CommentsTable";
import ForgotPassword from "./pages/forms/ForgotPassword";
import ResetPassword from "./pages/forms/ResetPassword";
import NotFound from "./pages/not-found/NotFound";
import { useSelector } from "react-redux";
import type { AuthUser } from "./types";
import VerifyEmail from "./pages/verify-email/VerifyEmail";
import Footer from "./components/layout/Footer";
import Notifications from "./pages/notifications/Notifications";
import SearchPage from "./pages/search/SearchPage";
import { PostOverlayProvider } from "./components/posts/PostOverlay";
import { ComposerProvider } from "./components/composer/ComposerContext";
import { BookmarksProvider } from "./components/posts/BookmarksContext";
import BookmarksPage from "./pages/bookmarks/BookmarksPage";
import NewsletterResult from "./pages/newsletter/NewsletterResult";
import NewsletterTable from "./pages/admin/NewsletterTable";
import SubscribersTable from "./pages/admin/SubscribersTable";
import EmailUnsubscribe from "./pages/notifications/EmailUnsubscribe";
import ComposeRoute from "./components/composer/ComposeRoute";

interface AuthState {
  user: AuthUser | null;
}

function App() {
  const { user } = useSelector((state: { auth: AuthState }) => state.auth);
  return (
    <Router>
      <ToastContainer theme="colored" position="top-center" />
      <PostOverlayProvider>
      <ComposerProvider>
      <BookmarksProvider>
      <Header />
      <Routes>
        <Route path="/" element={<PostsPage />} />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route
          path="/login"
          element={!user ? <Login /> : <Navigate to="/" />}
        />
        <Route
          path="/register"
          element={!user ? <Register /> : <Navigate to="/" />}
        />
        <Route
          path="/users/:userId/verify/:token"
          element={!user ? <VerifyEmail /> : <Navigate to="/" />}
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/reset-password/:userId/:token"
          element={<ResetPassword />}
        />
        <Route path="/following" element={<FollowingPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/notifications/email-unsubscribe/:token" element={<EmailUnsubscribe />} />
        <Route path="/newsletter/confirm/:token" element={<NewsletterResult kind="confirm" />} />
        <Route path="/newsletter/unsubscribe/:token" element={<NewsletterResult kind="unsubscribe" />} />
        <Route
          path="/bookmarks"
          element={user ? <BookmarksPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/notifications"
          element={user ? <Notifications /> : <Navigate to="/login" />}
        />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/posts">
          <Route index element={<PostsPage />} />
          <Route
            path="create-post"
            element={<ComposeRoute />}
          />
          <Route path="details/:id" element={<PostDetails />} />
          <Route path="categories/:category" element={<Category />} />
        </Route>
        <Route path="admin-dashboard">
          <Route
            index
            element={user?.isAdmin ? <AdminLayout /> : <Navigate to="/" />}
          />
          <Route
            path="users-table"
            element={user?.isAdmin ? <UsersTable /> : <Navigate to="/" />}
          />
          <Route
            path="posts-table"
            element={user?.isAdmin ? <PostsTable /> : <Navigate to="/" />}
          />
          <Route
            path="categories-table"
            element={user?.isAdmin ? <CategoriesTable /> : <Navigate to="/" />}
          />
          <Route
            path="comments-table"
            element={user?.isAdmin ? <CommentsTable /> : <Navigate to="/" />}
          />
          <Route
            path="newsletter-table"
            element={user?.isAdmin ? <NewsletterTable /> : <Navigate to="/" />}
          />
          <Route
            path="subscribers-table"
            element={user?.isAdmin ? <SubscribersTable /> : <Navigate to="/" />}
          />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      </BookmarksProvider>
      <Footer />
      </ComposerProvider>
      </PostOverlayProvider>
    </Router>
  );
}

export default App;
