import { motion } from "motion/react";
import { data } from "react-router";
import ProjectsCard from "~/components/ProjectsCard";
import { reveal } from "~/motion";
import type { StrapiProjects, StrapiResponse } from "~/type";
import type { Route } from "./+types/index";

export async function loader({ request }: Route.LoaderArgs) {
  const apiUrl = import.meta.env.VITE_API_URL;
  const imageUrl = import.meta.env.VITE_IMAGE_URL;

  const startedAt = performance.now();
  const res = await fetch(`${apiUrl}/projects?sort=date:desc&populate=image`, {
    signal: request.signal,
  });

  if (!res.ok)
    throw new Response("Failed to fetch data", {
      status: res.status,
    });

  const json: StrapiResponse<StrapiProjects> = await res.json();
  const duration = Math.round(performance.now() - startedAt);

  const projects = json.data.map((item) => ({
    // ...item,
    id: item.id,
    documentId: item.documentId,
    title: item.title,
    description: item.description,
    url: item.url,
    date: item.date,
    category: item.category,
    featured: item.featured,
    role: item.role,
    problem: item.problem,
    solution: item.solution,
    overview: item.overview,
    image: item.image?.url
      ? `${imageUrl}${
          item.image.formats?.small?.url ??
          item.image.formats?.medium?.url ??
          item.image.formats?.thumbnail?.url ??
          item.image.url
        }`
      : "/no-image.png",
  }));

  return data(
    { projects },
    { headers: { "Server-Timing": `strapi;dur=${duration}` } },
  );
}

export function headers({ parentHeaders, loaderHeaders }: Route.HeadersArgs) {
  const headers = new Headers(parentHeaders);
  const timing = loaderHeaders.get("Server-Timing");
  if (timing) headers.append("Server-Timing", timing);
  return headers;
}

const ProjectPage = ({ loaderData }: Route.ComponentProps) => {
  const { projects } = loaderData;

  return (
    <main className="min-h-screen bg-charcoal-950 text-charcoal-100 selection:bg-brand-500 selection:text-white">
      <div className="mx-auto max-w-8xl px-6 pt-4 pb-24 md:pt-24">
        <motion.header {...reveal} className="mb-12 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
            <span className="font-semibold text-charcoal-100 leading-normal ">
              Explore My Projects
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-charcoal-400 md:text-base">
            A curated showcase of end-to-end product ecosystems, mobile
            applications, and high-converting digital storefronts.
          </p>
        </motion.header>

        <motion.section
          {...reveal}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {projects.map((project) => (
            <ProjectsCard key={project.id} project={project} />
          ))}
        </motion.section>

        {/* Empty State Fallback */}
        {projects.length === 0 && (
          <div className="rounded-2xl border border-charcoal-800 bg-charcoal-900/30 py-16 text-center">
            <p className="text-charcoal-400">No projects found.</p>
          </div>
        )}
      </div>
    </main>
  );
};

export default ProjectPage;
