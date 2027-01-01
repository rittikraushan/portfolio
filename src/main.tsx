import { lazy, StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

const root = document.getElementById('root')!;
const pages = {
  CertificatesPage: lazy(() => import("./components/CertificatesPage").then(m => ({ default: m.CertificatesPage }))),
  ExperiencePage: lazy(() => import("./components/ExperiencePage").then(m => ({ default: m.ExperiencePage }))),
  ProjectsPage: lazy(() => import("./components/ProjectsPage").then(m => ({ default: m.ProjectsPage }))),
  OpenSourcePage: lazy(() => import("./components/OpenSourcePage").then(m => ({ default: m.OpenSourcePage }))),
  NotFoundPage: lazy(() => import("./components/NotFoundPage").then(m => ({ default: m.NotFoundPage }))),
};
const app = <StrictMode><App pages={pages} /></StrictMode>;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
