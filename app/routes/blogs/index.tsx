import { motion } from "motion/react";
import { useState } from "react";
import BlogPostCard from "~/components/BlogPostCard";
import SearchFilter from "~/components/SearchFilter";
import { reveal } from "~/motion";
import type { BlogPostMeta, StrapiBlogPost, StrapiResponse } from "~/type";
import type { Route } from "./+types";

export async function loader({
  request,
}: Route.LoaderArgs): Promise<{ blogPost: BlogPostMeta[] }> {
  const apiUrl = import.meta.env.VITE_API_URL;
  const imageUrl = import.meta.env.VITE_IMAGE_URL;

  const res = await fetch(`${apiUrl}/blog-posts?sort=date:desc`);
  if (!res.ok)
    throw new Response("Failed to fetch data", {
      status: res.status,
    });

  const json: StrapiResponse<StrapiBlogPost> = await res.json();
  const blogPost = json.data.map((item) => ({
    id: item.id,
    documentId: item.documentId,
    title: item.title,
    slug: item.slug,
    excerpt: item.excerpt,
    body: item.body,
    date: item.date,
  }));

  return {
    blogPost,
  };
}

const BlogPage = ({ loaderData }: Route.ComponentProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const { blogPost } = loaderData;

  const filteredPost = blogPost.filter((post) => {
    const result = post.title.toLowerCase().includes(searchQuery.toLowerCase());
    return result;
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 3;

  const totalPages = Math.ceil(filteredPost.length / postPerPage);
  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPost = filteredPost.slice(indexOfFirstPost, indexOfLastPost);

  const renderPagination = () => (
    <div className="flex justify-center gap-2 mt-8">
      {Array.from({ length: totalPages }, (_, idx) => (
        <button
          key={idx + 1}
          className={`px-3 py-1 cursor-pointer ${currentPage === idx + 1 ? "bg-brand-600 text-white" : "bg-charcoal-700 text-gray"}`}
          onClick={() => setCurrentPage(idx + 1)}
        >
          {idx + 1}
        </button>
      ))}
    </div>
  );

  return (
    <main className="min-h-screen bg-charcoal-950 text-charcoal-100 selection:bg-brand-500 selection:text-white">
      <div className="mx-auto max-w-5xl px-4 pt-12 pb-24 md:pt-24">
        <motion.header {...reveal} className="mb-12 text-center">
          <h1 className="text-3xl text-center font-bold tracking-tight text-white md:text-5xl">
            <span className="uppercase tracking-wider">THOUGHTS</span>
            <span className="mx-3 font-light text-brand-400">|</span>
            <span className="font-semibold text-charcoal-200">
              Writing & Articles
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-charcoal-400 md:text-base">
            Deep dives into design systems, front-end architecture, user
            experience psychology, and modern product engineering.
          </p>
        </motion.header>

        {/* Search Bar Filter */}
        <SearchFilter
          searchQuery={searchQuery}
          onSearchChange={(query) => {
            setSearchQuery(query);
            setCurrentPage(1);
          }}
        />

        {/* Blog Post Feed */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ">
          {currentPost.map((post) => (
            <BlogPostCard key={post.id} post={post} />
          ))}
        </div>

        {/* Empty State Fallback */}
        {filteredPost.length === 0 && (
          <div className="rounded-2xl border border-charcoal-800 bg-charcoal-900/30 py-16 text-center">
            <p className="text-charcoal-400">
              {`No articles found matching "${searchQuery}"`}
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-4 text-sm font-medium text-brand-400 hover:underline"
            >
              Clear search query
            </button>
          </div>
        )}

        {totalPages > 1 && renderPagination()}
      </div>
    </main>
  );
};

export default BlogPage;
