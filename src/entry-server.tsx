/* oxlint-disable react/only-export-components -- build-only server entry */
import { renderToString } from "react-dom/server";
import { App } from "./App";
import { CertificatesPage } from "./components/CertificatesPage";
import { ExperiencePage } from "./components/ExperiencePage";
import { ProjectsPage } from "./components/ProjectsPage";
import { OpenSourcePage } from "./components/OpenSourcePage";
import { NotFoundPage } from "./components/NotFoundPage";
export { getRouteConfig, buildRouteJsonLd, OG_IMAGE } from "./utils/seo";
export function render(path: string) {
  return renderToString(<App initialPath={path} pages={{ CertificatesPage, ExperiencePage, ProjectsPage, OpenSourcePage, NotFoundPage }} />);
}
