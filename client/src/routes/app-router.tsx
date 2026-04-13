import { createBrowserRouter } from "react-router-dom";

import { DashboardLayout } from "@/layouts/dashboard-layout";
import { PublicLayout } from "@/layouts/public-layout";
import { AdminDashboardPage } from "@/pages/admin-dashboard-page";
import { AdminSectionPage } from "@/pages/admin-section-page";
import { ArchivePage } from "@/pages/archive-page";
import { BlogIndexPage } from "@/pages/blog-index-page";
import { HomePage } from "@/pages/home-page";
import { LoginPage } from "@/pages/login-page";
import { NotFoundPage } from "@/pages/not-found-page";
import { PostDetailPage } from "@/pages/post-detail-page";
import { SearchResultsPage } from "@/pages/search-results-page";

export const appRouter = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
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
      { path: "login", element: <LoginPage /> },
    ],
  },
  {
    path: "admin",
    element: <DashboardLayout />,
    children: [
      { index: true, element: <AdminDashboardPage /> },
      {
        path: "posts",
        element: (
          <AdminSectionPage
            entityLabel="Posts"
            title="Posts management"
            description="Create, edit, and moderate blog posts from a structured admin list view."
          />
        ),
      },
      {
        path: "categories",
        element: (
          <AdminSectionPage
            entityLabel="Categories"
            title="Categories management"
            description="Organize the blog taxonomy and keep the navigation clean."
          />
        ),
      },
      {
        path: "tags",
        element: (
          <AdminSectionPage
            entityLabel="Tags"
            title="Tags management"
            description="Track reusable labels and prepare for filtering and search later."
          />
        ),
      },
      {
        path: "comments",
        element: (
          <AdminSectionPage
            entityLabel="Comments"
            title="Comments moderation"
            description="Review discussion activity and prepare moderation actions."
          />
        ),
      },
      {
        path: "likes",
        element: (
          <AdminSectionPage
            entityLabel="Likes"
            title="Likes overview"
            description="Track engagement signals and surface the content that resonates most."
          />
        ),
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
