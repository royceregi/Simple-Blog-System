import { createBrowserRouter } from "react-router-dom";

import { DashboardLayout } from "@/layouts/dashboard-layout";
import { PublicLayout } from "@/layouts/public-layout";
import { AdminDashboardPage } from "@/pages/admin-dashboard-page";
import { AdminPostFormPage } from "@/pages/admin-post-form-page";
import { AdminPostsPage } from "@/pages/admin-posts-page";
import {
  AdminCategoriesPage,
  AdminCategoryFormPage,
  AdminCommentFormPage,
  AdminCommentsPage,
  AdminLikeFormPage,
  AdminLikesPage,
  AdminTagFormPage,
  AdminTagsPage,
} from "@/pages/admin-resource-pages";
import { ArchivePage } from "@/pages/archive-page";
import { BlogIndexPage } from "@/pages/blog-index-page";
import { HomePage } from "@/pages/home-page";
import { LoginPage } from "@/pages/login-page";
import { NotFoundPage } from "@/pages/not-found-page";
import { PostDetailPage } from "@/pages/post-detail-page";
import { RegisterPage } from "@/pages/register-page";
import { SearchResultsPage } from "@/pages/search-results-page";
import { GuestRoute, ProtectedRoute } from "@/routes/route-guards";

export const appRouter = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          { index: true, element: <LoginPage /> },
          { path: "register", element: <RegisterPage /> },
        ],
      },
      { path: "home", element: <HomePage /> },
      { path: "posts", element: <BlogIndexPage /> },
      { path: "posts/:postId", element: <PostDetailPage /> },
      {
        path: "categories/:categoryId",
        element: (
          <ArchivePage
            kind="category"
            title="Category archive"
            description="Browse posts grouped by category while the API integration is prepared."
          />
        ),
      },
      {
        path: "tags/:tagId",
        element: (
          <ArchivePage
            kind="tag"
            title="Tag archive"
            description="Browse posts grouped by tag while the API integration is prepared."
          />
        ),
      },
      { path: "search", element: <SearchResultsPage /> },
    ],
  },
  {
    path: "admin",
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: "posts", element: <AdminPostsPage /> },
          { path: "posts/new", element: <AdminPostFormPage /> },
          { path: "posts/:postId/edit", element: <AdminPostFormPage /> },
          { path: "categories", element: <AdminCategoriesPage /> },
          { path: "categories/new", element: <AdminCategoryFormPage /> },
          {
            path: "categories/:categoryId/edit",
            element: <AdminCategoryFormPage />,
          },
          { path: "tags", element: <AdminTagsPage /> },
          { path: "tags/new", element: <AdminTagFormPage /> },
          { path: "tags/:tagId/edit", element: <AdminTagFormPage /> },
          { path: "comments", element: <AdminCommentsPage /> },
          { path: "comments/new", element: <AdminCommentFormPage /> },
          {
            path: "comments/:commentId/edit",
            element: <AdminCommentFormPage />,
          },
          { path: "likes", element: <AdminLikesPage /> },
          { path: "likes/new", element: <AdminLikeFormPage /> },
          { path: "likes/:likeId/edit", element: <AdminLikeFormPage /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
