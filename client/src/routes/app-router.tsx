import { createBrowserRouter, Navigate } from 'react-router-dom';

import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PublicLayout } from '@/layouts/public-layout';
import { AdminDashboardPage } from '@/pages/admin-dashboard-page';
import { AdminPostFormPage } from '@/pages/admin-post-form-page';
import { AdminPostsPage } from '@/pages/admin-posts-page';
import {
  AdminCategoriesPage,
  AdminCategoryFormPage,
  AdminCommentFormPage,
  AdminCommentsPage,
  AdminLikeFormPage,
  AdminLikesPage,
  AdminTagFormPage,
  AdminTagsPage,
} from '@/pages/admin-resource-pages';
import { GuestRoute, ProtectedRoute, RoleRoute } from '@/routes/route-guards';
import { AdminModerationPostsPage } from '@/pages/admin-moderation-posts-page';
import { AdminUsersPage } from '@/pages/admin-users-page';
import { ArchivePage } from '@/pages/archive-page';
import { BlogIndexPage } from '@/pages/blog-index-page';
import { HomePage } from '@/pages/home-page';
import { LoginPage } from '@/pages/login-page';
import { NotFoundPage } from '@/pages/not-found-page';
import { PostDetailPage } from '@/pages/post-detail-page';
import { RegisterPage } from '@/pages/register-page';
import { SearchResultsPage } from '@/pages/search-results-page';
import {
  ProfileRedirectPage,
  UserProfilePage,
} from '@/pages/user-profile-page';

const dashboardChildren = [
  { index: true, element: <AdminDashboardPage /> },
  { path: 'posts', element: <AdminPostsPage /> },
  { path: 'posts/new', element: <AdminPostFormPage /> },
  { path: 'posts/:postId/edit', element: <AdminPostFormPage /> },
  {
    element: <RoleRoute admin fallbackTo="/dashboard" />,
    children: [
      { path: 'moderation/posts', element: <AdminModerationPostsPage /> },
      { path: 'users', element: <AdminUsersPage /> },
      { path: 'categories', element: <AdminCategoriesPage /> },
      { path: 'categories/new', element: <AdminCategoryFormPage /> },
      {
        path: 'categories/:categoryId/edit',
        element: <AdminCategoryFormPage />,
      },
      { path: 'tags', element: <AdminTagsPage /> },
      { path: 'tags/new', element: <AdminTagFormPage /> },
      { path: 'tags/:tagId/edit', element: <AdminTagFormPage /> },
      { path: 'comments', element: <AdminCommentsPage /> },
      { path: 'comments/new', element: <AdminCommentFormPage /> },
      {
        path: 'comments/:commentId/edit',
        element: <AdminCommentFormPage />,
      },
      { path: 'likes', element: <AdminLikesPage /> },
      { path: 'likes/new', element: <AdminLikeFormPage /> },
      { path: 'likes/:likeId/edit', element: <AdminLikeFormPage /> },
    ],
  },
];

export const appRouter = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        element: <GuestRoute />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
        ],
      },
      { path: 'home', element: <Navigate to="/" replace /> },
      { path: 'posts', element: <BlogIndexPage /> },
      { path: 'posts/:postId', element: <PostDetailPage /> },
      {
        path: 'categories/:categoryId',
        element: (
          <ArchivePage
            kind="category"
            title="Category archive"
            description="Browse published stories grouped by category."
          />
        ),
      },
      {
        path: 'tags/:tagId',
        element: (
          <ArchivePage
            kind="tag"
            title="Tag archive"
            description="Browse published stories grouped by tag."
          />
        ),
      },
      { path: 'search', element: <SearchResultsPage /> },
      { path: 'users/:userId', element: <UserProfilePage /> },
      {
        path: 'profile',
        element: <ProtectedRoute />,
        children: [{ index: true, element: <ProfileRedirectPage /> }],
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
  { path: '*', element: <NotFoundPage /> },
]);
