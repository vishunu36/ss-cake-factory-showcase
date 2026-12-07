import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import "./Celebrations.css";


function Celebrations() {
  const [celebrations, setCelebrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCelebrations = async () => {
      if (!supabase) {
        setError("Celebrations are temporarily unavailable.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("celebrations")
        .select("*")
        .eq("published", true)
        .order("id", { ascending: false });

      if (error) {
        console.error("Error fetching celebrations:", error);
        setError(error.message);
      } else {
        const withSignedMedia = await Promise.all((data || []).map(async (item) => {
          let imageUrl = item.image_url;
          let videoUrl = item.video_url;

          if (item.image_path) {
            const { data: signedImage, error: imageError } = await supabase.storage
              .from("sscf-celebration-images")
              .createSignedUrl(item.image_path, 3600);
            if (imageError) throw imageError;
            imageUrl = signedImage.signedUrl;
          }
          if (item.video_path) {
            const { data: signedVideo, error: videoError } = await supabase.storage
              .from("sscf-celebration-videos")
              .createSignedUrl(item.video_path, 3600);
            if (videoError) throw videoError;
            videoUrl = signedVideo.signedUrl;
          }
          return { ...item, image_url: imageUrl, video_url: videoUrl };
        }));
        setCelebrations(withSignedMedia);
      }

      setLoading(false);
    };

    fetchCelebrations().catch((fetchError) => {
      console.error("Error loading celebration media:", fetchError);
      setError("Celebration media could not be loaded.");
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <p>Loading celebrations...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  return (
    <section className="celebrations-page">
      <h1>Celebrations</h1>

      {celebrations.length === 0 ? (
        <p>No celebrations available.</p>
      ) : (
        <div className="celebrations-grid">
          {celebrations.map((celebration) => (
            <article key={celebration.id} className="celebration-card">
              
              {celebration.image_url && (
                <img
                  src={celebration.image_url}
                  alt={celebration.title}
                />
              )}

              <div className="celebration-card-content">
                <h2>{celebration.title}</h2>

                <p>{celebration.description}</p>

                {celebration.video_url && (
                  <video controls>
                    <source
                      src={celebration.video_url}
                      type="video/mp4"
                    />
                    Your browser does not support video playback.
                  </video>
                )}
              </div>

            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Celebrations;