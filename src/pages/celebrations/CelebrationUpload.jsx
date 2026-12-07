import { useState } from "react";
import { supabase } from "../../lib/supabase";
import "./CelebrationUpload.css";

function CelebrationUpload() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const uploaded = [];

    try {
      setLoading(true);
      setMessage("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        setMessage("Please sign in again before publishing.");
        return;
      }

      let imagePath = null;
      let videoPath = null;

      if (image) {
        if (!image.type.startsWith("image/") || image.size > 8 * 1024 * 1024) {
          throw new Error("Choose an image under 8 MB.");
        }
        imagePath = `${crypto.randomUUID()}-${image.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;

        const { error: imageError } = await supabase.storage
          .from("sscf-celebration-images")
          .upload(imagePath, image, { contentType: image.type });

        if (imageError) {
          throw imageError;
        }
        uploaded.push({ bucket: "sscf-celebration-images", path: imagePath });
      }

      if (video) {
        if (!video.type.startsWith("video/") || video.size > 50 * 1024 * 1024) {
          throw new Error("Choose a video under 50 MB.");
        }
        videoPath = `${crypto.randomUUID()}-${video.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;

        const { error: videoError } = await supabase.storage
          .from("sscf-celebration-videos")
          .upload(videoPath, video, { contentType: video.type });

        if (videoError) {
          throw videoError;
        }
        uploaded.push({ bucket: "sscf-celebration-videos", path: videoPath });
      }

      const { error: insertError } = await supabase
        .from("celebrations")
        .insert({
          title,
          description,
          image_path: imagePath,
          video_path: videoPath,
          published: true,
        });

      if (insertError) {
        throw insertError;
      }

      setMessage("Celebration published successfully.");

      setTitle("");
      setDescription("");
      setImage(null);
      setVideo(null);
      e.target.reset();
    } catch (error) {
      console.error("Celebration publish error:", error);
      const cleanupResults = await Promise.allSettled(
        uploaded.map(({ bucket, path }) => supabase.storage.from(bucket).remove([path])),
      );
      const cleanupFailed = cleanupResults.some((result) =>
        result.status === "rejected" || result.value.error,
      );
      if (cleanupFailed) {
        console.error("Could not clean up an unused celebration upload.");
      }
      const errorMessage = error instanceof Error ? error.message : "Failed to publish celebration.";
      setMessage(cleanupFailed ? `${errorMessage} Uploaded media cleanup failed; contact the site owner.` : errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="celebration-upload-page">
      <div className="celebration-upload-card">

        <div className="celebration-upload-header">
          <h1>Add Celebration</h1>
          <p>
            Share a special moment with SS Cake Factory customers.
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Title</label>

            <input
              type="text"
              placeholder="Enter celebration title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>

            <textarea
              placeholder="Enter celebration description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="5"
              required
            />
          </div>

          <div className="form-group">
            <label>Celebration Image</label>

            <div className="file-upload">
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImage(e.target.files?.[0] || null)
                }
              />

              <span>
                {image ? image.name : "Choose an image"}
              </span>
            </div>
          </div>

          <div className="form-group">
            <label>Celebration Video</label>

            <div className="file-upload">
              <input
                type="file"
                accept="video/*"
                onChange={(e) =>
                  setVideo(e.target.files?.[0] || null)
                }
              />

              <span>
                {video ? video.name : "Choose a video"}
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="publish-button"
            disabled={loading}
          >
            {loading ? "Publishing..." : "Publish Celebration"}
          </button>
          {message && <p role="status">{message}</p>}

        </form>

      </div>
    </section>
  );
}

export default CelebrationUpload;