import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./SiteContentPage.css";

export default function SiteContentPage() {
  const { slug } = useParams();
  const [result, setResult] = useState({ slug: null, content: null });
  const loading = result.slug !== slug;
  const content = loading ? null : result.content;

  useEffect(() => {
    let active = true;

    const loadContent = async () => {
      if (!supabase) {
        if (active) setResult({ slug, content: null });
        return;
      }

      const { data, error } = await supabase
        .from("sscf_site_content")
        .select("title, body")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();

      if (error) {
        console.error("Could not load website content:", error);
        if (active) setResult({ slug, content: null });
      } else if (active) {
        setResult({ slug, content: data });
      }
    };

    loadContent().catch((error) => {
      console.error("Could not load website content:", error);
      if (active) setResult({ slug, content: null });
    });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) return <p className="site-content-page__status">Loading...</p>;
  if (!content) return <p className="site-content-page__status">Page not found.</p>;

  return (
    <article className="site-content-page">
      <h1>{content.title}</h1>
      <p>{content.body}</p>
    </article>
  );
}
