import React, { Suspense, useEffect } from 'react';
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import { LoadingScreen } from './components/layout/LoadingScreen';
import { ErrorPage } from './components/layout/ErrorPage';
import { AppShell } from './components/layout/AppShell';

const HomePage = React.lazy(() => import('./pages/HomePage'));
const ProjectsPage = React.lazy(() => import('./pages/projects/ProjectsPage'));
const ProjectDevelopPage = React.lazy(() => import('./pages/projects/ProjectDevelopPage'));
const ProjectSkillsPage = React.lazy(() => import('./pages/projects/ProjectSkillsPage'));
const ScoreDefinitionsPage = React.lazy(() => import('./pages/projects/ScoreDefinitionsPage'));
const ArticlePage = React.lazy(() => import('./pages/ArticlePage'));
const ArticleManagerPage = React.lazy(() => import('./pages/ArticleManagerPage'));
const ArticleEditorPage = React.lazy(() => import('./pages/ArticleEditorPage'));
const ImageManagerPage = React.lazy(() => import('./pages/ImageManagerPage'));
const RecipesPage = React.lazy(() => import('./pages/RecipesPage'));
const RecipePage = React.lazy(() => import('./pages/RecipePage'));
const RecipeEditorPage = React.lazy(() => import('./pages/RecipeEditorPage'));
const UIManagerPage = React.lazy(() => import('./pages/UIManagerPage'));
const GroupsPage = React.lazy(() => import('./pages/GroupsPage'));
const SignUpPage = React.lazy(() => import('./pages/SignUpPage'));
const AdminPage = React.lazy(() => import('./pages/AdminPage'));
const AboutThisSitePage = React.lazy(() => import('./pages/AboutThisSitePage'));
const ManagerPage = React.lazy(() => import('./pages/ManagerPage'));
const AboutPage = React.lazy(() => import('./pages/AboutPage'));
const ExperiencePage = React.lazy(() => import('./pages/ExperiencePage'));

const WorkflowsPage = React.lazy(() => import('./pages/WorkflowsPage'));
const WorkflowEditorPage = React.lazy(() => import('./pages/WorkflowEditorPage'));
const AgentTeamPage = React.lazy(() => import('./pages/AgentTeamPage'));
const WorkspaceRootsPage = React.lazy(() => import('./pages/projects/WorkspaceRootsPage'));
const LibraryPage = React.lazy(() => import('./pages/library/LibraryPage'));

const ArchivePage = React.lazy(() =>
  import('./pages/ArticlePage').then((m) => ({ default: m.ArchiveView }))
);

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    element: <Outlet />,
    children: [
      // Landing — the hero is the navigation; no rail.
      { path: '/', element: <HomePage /> },
      { path: '/home', element: <HomePage /> },

      // Garden — persistent Prism SideRail via AppShell.
      {
        element: <AppShell />,
        children: [
          { path: '/content/:slug', element: <ArticlePage /> },
          { path: '/archive', element: <ArchivePage /> },
          { path: '/recipes', element: <RecipesPage /> },
          { path: '/recipes/:slug', element: <RecipePage /> },
          { path: '/about', element: <AboutPage /> },
          { path: '/experience', element: <ExperiencePage /> },
          { path: '/library', element: <LibraryPage view="shelf" /> },
          { path: '/library/:interestId', element: <LibraryPage view="shelf" /> },
          { path: '/library/:interestId/acquisitions', element: <LibraryPage view="acquisitions" /> },
          { path: '/library/:interestId/taste', element: <LibraryPage view="taste" /> },
          { path: '/about-this-site', element: <AboutThisSitePage /> },
          { path: '/sign-up', element: <SignUpPage /> },

          // Studio (formerly "Legacy"), now under the shared shell.
          { path: '/articles', element: <ArticleManagerPage /> },
          { path: '/articles/new', element: <ArticleEditorPage /> },
          { path: '/articles/:slug/edit', element: <ArticleEditorPage /> },
          { path: '/recipes/new', element: <RecipeEditorPage /> },
          { path: '/recipes/:slug/edit', element: <RecipeEditorPage /> },
          { path: '/images', element: <ImageManagerPage /> },
          { path: '/ui', element: <UIManagerPage /> },
          { path: '/groups', element: <GroupsPage /> },
          { path: '/admin', element: <AdminPage /> },
          { path: '/manager', element: <ManagerPage /> },
          { path: '/projects', element: <ProjectsPage /> },
          { path: '/projects/:id/develop', element: <ProjectDevelopPage /> },
          { path: '/projects/:id/skills', element: <ProjectSkillsPage /> },
          { path: '/score-definitions', element: <ScoreDefinitionsPage /> },
          { path: '/workflows', element: <WorkflowsPage /> },
          { path: '/workflows/new', element: <WorkflowEditorPage /> },
          { path: '/workflows/:id', element: <WorkflowEditorPage /> },
          { path: '/agents', element: <AgentTeamPage /> },
          { path: '/workspace-roots', element: <WorkspaceRootsPage /> },
        ],
      },
    ],
  },
]);

const HashRedirect: React.FC = () => {
  useEffect(() => {
    if (window.location.hash.startsWith('#/')) {
      window.location.replace(window.location.hash.slice(1));
    }
  }, []);

  return null;
};

const App: React.FC = () => (
  <>
    <HashRedirect />
    <Suspense fallback={<LoadingScreen />}>
      <RouterProvider router={router} />
    </Suspense>
  </>
);

export default App;
