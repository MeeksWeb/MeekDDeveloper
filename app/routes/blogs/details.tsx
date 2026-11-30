import { motion } from "motion/react";
import { FaArrowLeft } from "react-icons/fa";
import ReactMarkdown from "react-markdown";
import { Link } from "react-router";
import { reveal } from "~/motion";
import type { BlogPostMeta, StrapiBlogPost, StrapiResponse } from "~/type";
import type { Route } from "./+types/details";

export async function loader({ request, params }: Route.LoaderArgs) {
  const { slug } = params;
  const apiUrl = import.meta.env.VITE_API_URL;

  const res = await fetch(`${apiUrl}/blog-posts?filters[slug][$eq]=${slug}`);

  if (!res.ok)
    throw new Response("Failed to fetch data", {
      status: res.status,
    });

  const json: StrapiResponse<StrapiBlogPost> = await res.json();

  const data = json.data[0];
  if (!data) throw new Response("Not Found", { status: 404 });

  const postSlug: BlogPostMeta = {
    id: data.id,
    documentId: data.documentId,
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt,
    body: data.body,
    date: data.date,
  };
  return { postSlug };
}

const details = ({ loaderData }: Route.ComponentProps) => {
  const { postSlug } = loaderData;
  return (
    <main className="min-h-screen bg-charcoal-950 text-charcoal-100 selection:bg-brand-500 selection:text-white">
      <article className="mx-auto max-w-3xl px-3 pt-8 pb-24 md:pt-20">
        <div className="mb-10">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-charcoal-400 transition-colors hover:text-brand-400"
          >
            <span aria-hidden="true"> {<FaArrowLeft />} </span>
            <span>Back to Articles</span>
          </Link>
        </div>

        <motion.header
          {...reveal}
          className="mb-12 border-b border-charcoal-800/80 pb-8"
        >
          <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-xs text-charcoal-400">
            <span className=" border border-brand-500/30 bg-brand-500/10 px-2.5 py-0.5 font-semibold text-brand-400">
              Article #{postSlug.id}
            </span>
            <span>&bull;</span>
            <time dateTime={postSlug.date}>
              {new Date(postSlug.date).toDateString()}
            </time>
          </div>

          <h1 className="text-3xl leading-normal font-bold tracking-tight text-white md:text-5xl">
            {postSlug.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-charcoal-400 md:text-lg">
            {postSlug.excerpt}
          </p>
        </motion.header>

        {/* Markdown Body */}
        <div className="prose prose-invert prose-blue max-w-none prose-headings:font-bold prose-headings:tracking-normal prose-headings:text-white prose-headings:leading-relaxed prose-p:leading-normal prose-p:text-charcoal-400 prose-a:text-brand-400 prose-a:no-underline hover:prose-a:underline prose-strong:text-white prose-code:rounded prose-code:bg-charcoal-900 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-brand-400 prose-pre:bg-charcoal-900/70">
          <ReactMarkdown>{postSlug.body}</ReactMarkdown>
        </div>

        <footer className="mt-12 flex items-center justify-between pt-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-charcoal-400 transition-colors hover:text-white"
          >
            <span aria-hidden="true">{<FaArrowLeft />}</span>
            <span>All Articles</span>
          </Link>

          <Link
            to="/contact"
            className=" bg-brand-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-600"
          >
            Discuss This Article
          </Link>
        </footer>
      </article>
    </main>
  );
};

export default details;
