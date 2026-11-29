/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';

import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PublicLayout } from '@/layouts/public-layout';
import { GuestRoute, ProtectedRoute, RoleRoute } from '@/routes/route-guards';

const HomePage = lazy(() =>
  import('@/pages/home-page').then((m) => ({ default: m.HomePage }))
);
const BlogIndexPage = lazy(() =>
  import('@/pages/blog-index-page').then((m) => ({ default: m.BlogIndexPage }))
);
const PostDetailPage = lazy(() =>
  import('@/pages/post-detail-page').then((m) => ({
    default: m.PostDetailPage,
  }))
);
const ArchivePage = lazy(() =>
  import('@/pages/archive-page').then((m) => ({ default: m.ArchivePage }))
);
const SearchResultsPage = lazy(() =>
  import('@/pages/search-results-page').then((m) => ({
    default: m.SearchResultsPage,
  }))
);
const LoginPage = lazy(() =>
  import('@/pages/login-page').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('@/pages/register-page').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('@/pages/forgot-password-page').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const AboutPage = lazy(() =>
  import('@/pages/about-page').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('@/pages/contact-page').then((m) => ({ default: m.ContactPage }))
);
const MyBookmarksPage = lazy(() =>
  import('@/pages/user-workspace-pages').then((m) => ({
    default: m.MyBookmarksPage,
  }))
);
const MyCommentsPage = lazy(() =>
  import('@/pages/user-workspace-pages').then((m) => ({
    default: m.MyCommentsPage,
  }))
);
const AdminReportsPage = lazy(() =>
  import('@/pages/user-workspace-pages').then((m) => ({
    default: m.AdminReportsPage,
  }))
);
const AdminSettingsPage = lazy(() =>
  import('@/pages/user-workspace-pages').then((m) => ({
    default: m.AdminSettingsPage,
  }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/not-found-page').then((m) => ({ default: m.NotFoundPage }))
);
const ProfileRedirectPage = lazy(() =>
  import('@/pages/user-profile-page').then((m) => ({
    default: m.ProfileRedirectPage,
  }))
);
const UserProfilePage = lazy(() =>
  import('@/pages/user-profile-page').then((m) => ({
    default: m.UserProfilePage,
  }))
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin-dashboard-page').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminPostsPage = lazy(() =>
  import('@/pages/admin-posts-page').then((m) => ({
    default: m.AdminPostsPage,
  }))
);
const AdminPostFormPage = lazy(() =>
  import('@/pages/admin-post-form-page').then((m) => ({
    default: m.AdminPostFormPage,
  }))
);
const AdminModerationPostsPage = lazy(() =>
  import('@/pages/admin-moderation-posts-page').then((m) => ({
    default: m.AdminModerationPostsPage,
  }))
);
const AdminUsersPage = lazy(() =>
  import('@/pages/admin-users-page').then((m) => ({
    default: m.AdminUsersPage,
  }))
);
const AdminCategoriesPage = lazy(() =>
  import('@/pages/admin-resource-pages').then((m) => ({
    default: m.AdminCategoriesPage,
  }))
);
const AdminCategoryFormPage = lazy(() =>
  import('@/pages/admin-resource-pages').then((m) => ({
    default: m.AdminCategoryFormPage,
  }))
);
const AdminTagsPage = lazy(() =>
  import('@/pages/admin-resource-pages').then((m) => ({
    default: m.AdminTagsPage,
  }))
);
const AdminTagFormPage = lazy(() =>
  import('@/pages/admin-resource-pages').then((m) => ({
    default: m.AdminTagFormPage,
  }))
);
const AdminCommentsPage = lazy(() =>
  import('@/pages/admin-resource-pages').then((m) => ({
    default: m.AdminCommentsPage,
  }))
);
const AdminCommentFormPage = lazy(() =>
  import('@/pages/admin-resource-pages').then((m) => ({
    default: m.AdminCommentFormPage,
  }))
);
const AdminLikesPage = lazy(() =>
  import('@/pages/admin-resource-pages').then((m) => ({
    default: m.AdminLikesPage,
  }))
);
const AdminLikeFormPage = lazy(() =>
  import('@/pages/admin-resource-pages').then((m) => ({
    default: m.AdminLikeFormPage,
  }))
);

function withSuspense(node: ReactNode) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Loading...
        </div>
      }
    >
      {node}
    </Suspense>
  );
}

const dashboardChildren = [
  { index: true, element: withSuspense(<AdminDashboardPage />) },
  { path: 'posts', element: withSuspense(<AdminPostsPage />) },
  { path: 'posts/new', element: withSuspense(<AdminPostFormPage />) },
  { path: 'posts/:postId/edit', element: withSuspense(<AdminPostFormPage />) },
  { path: 'bookmarks', element: withSuspense(<MyBookmarksPage />) },
  { path: 'my-comments', element: withSuspense(<MyCommentsPage />) },
  {
    element: <RoleRoute admin fallbackTo="/dashboard" />,
    children: [
      {
        path: 'moderation/posts',
        element: withSuspense(<AdminModerationPostsPage />),
      },
      { path: 'users', element: withSuspense(<AdminUsersPage />) },
      { path: 'reports', element: withSuspense(<AdminReportsPage />) },
      { path: 'settings', element: withSuspense(<AdminSettingsPage />) },
      { path: 'categories', element: withSuspense(<AdminCategoriesPage />) },
      {
        path: 'categories/new',
        element: withSuspense(<AdminCategoryFormPage />),
      },
      {
        path: 'categories/:categoryId/edit',
        element: withSuspense(<AdminCategoryFormPage />),
      },
      { path: 'tags', element: withSuspense(<AdminTagsPage />) },
      { path: 'tags/new', element: withSuspense(<AdminTagFormPage />) },
      { path: 'tags/:tagId/edit', element: withSuspense(<AdminTagFormPage />) },
      { path: 'comments', element: withSuspense(<AdminCommentsPage />) },
      { path: 'comments/new', element: withSuspense(<AdminCommentFormPage />) },
      {
        path: 'comments/:commentId/edit',
        element: withSuspense(<AdminCommentFormPage />),
      },
      { path: 'likes', element: withSuspense(<AdminLikesPage />) },
      { path: 'likes/new', element: withSuspense(<AdminLikeFormPage />) },
      {
        path: 'likes/:likeId/edit',
        element: withSuspense(<AdminLikeFormPage />),
      },
    ],
  },
];

export const appRouter = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: withSuspense(<HomePage />) },
      {
        element: <GuestRoute />,
        children: [
          { path: 'login', element: withSuspense(<LoginPage />) },
          { path: 'register', element: withSuspense(<RegisterPage />) },
          {
            path: 'forgot-password',
            element: withSuspense(<ForgotPasswordPage />),
          },
        ],
      },
      { path: 'about', element: withSuspense(<AboutPage />) },
      { path: 'contact', element: withSuspense(<ContactPage />) },
      { path: 'home', element: <Navigate to="/" replace /> },
      { path: 'posts', element: withSuspense(<BlogIndexPage />) },
      { path: 'posts/:postId', element: withSuspense(<PostDetailPage />) },
      {
        path: 'categories/:categoryId',
        element: withSuspense(
          <ArchivePage
            kind="category"
            title="Category archive"
            description="Browse published stories grouped by category."
          />
        ),
      },
      {
        path: 'tags/:tagId',
        element: withSuspense(
          <ArchivePage
            kind="tag"
            title="Tag archive"
            description="Browse published stories grouped by tag."
          />
        ),
      },
      { path: 'search', element: withSuspense(<SearchResultsPage />) },
      { path: 'users/:userId', element: withSuspense(<UserProfilePage />) },
      {
        path: 'profile',
        element: <ProtectedRoute />,
        children: [
          { index: true, element: withSuspense(<ProfileRedirectPage />) },
          { path: 'settings', element: withSuspense(<ProfileRedirectPage />) },
        ],
      },
    ],
  },
  {
    path: 'dashboard',
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: dashboardChildren,
      },
    ],
  },
  { path: 'admin', element: <Navigate to="/dashboard" replace /> },
  { path: 'admin/*', element: <Navigate to="/dashboard" replace /> },
  { path: '*', element: withSuspense(<NotFoundPage />) },
]);
