import { useParams } from "react-router-dom";
import cakes from "../../data/cakes";
import { useEffect, useState, useRef } from "react";
import { supabase } from "../../lib/supabase";
import WhatsAppProductInquiry from "../../components/WhatsAppProductInquiry/WhatsAppProductInquiry";

import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();

  const [cake, setCake] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showImage, setShowImage] = useState(false);
  const [zoom, setZoom] = useState(1);
  const pointers = useRef(new Map());
const lastDistance = useRef(null);
const lastTap = useRef(0);

const getDistance = (p1, p2) => {
  return Math.hypot(
    p1.clientX - p2.clientX,
    p1.clientY - p2.clientY
  );
};

const handlePointerDown = (e) => {
  pointers.current.set(e.pointerId, e);

  const now = Date.now();

  if (now - lastTap.current < 300) {
    setZoom((z) => (z === 1 ? 2 : 1));
  }

  lastTap.current = now;

  if (pointers.current.size === 2) {
    const [p1, p2] = [...pointers.current.values()];
    lastDistance.current = getDistance(p1, p2);
  }
};

const handlePointerMove = (e) => {
  if (!pointers.current.has(e.pointerId)) return;

  pointers.current.set(e.pointerId, e);

  if (pointers.current.size === 2) {
    const [p1, p2] = [...pointers.current.values()];
    const distance = getDistance(p1, p2);

    if (lastDistance.current !== null) {
      const difference = distance - lastDistance.current;

      setZoom((z) =>
        Math.min(
          3,
          Math.max(1, z + difference * 0.005)
        )
      );
    }

    lastDistance.current = distance;
  }
};

const handlePointerUp = (e) => {
  pointers.current.delete(e.pointerId);

  if (pointers.current.size < 2) {
    lastDistance.current = null;
  }
};

  useEffect(() => {
    let active = true;

    const loadCake = async () => {
      if (supabase) {
        const [productsResult, legacyIdsResult] = await Promise.all([
          supabase.rpc("sscf_get_public_products"),
          supabase.rpc("sscf_get_managed_legacy_ids"),
        ]);
        if (productsResult.error) throw productsResult.error;
        if (legacyIdsResult.error) {
          console.error("Could not load managed catalog IDs:", legacyIdsResult.error);
        }
        const item = (productsResult.data || []).find((product) => String(product.id) === String(id));
        if (item) {
          let image = item.image || "";
          if (image && !image.startsWith("http") && !image.startsWith("/")) {
            const { data: signedImage, error: imageError } = await supabase.storage
              .from("sscf-product-images")
              .createSignedUrl(image, 3600);
            if (imageError) throw imageError;
            image = signedImage.signedUrl;
          }
          if (active) {
            setCake({
              ...item,
              imageSource: item.image || "",
              image,
              price: Number(item.price || 0),
              rating: "New",
            });
            setError(null);
            setLoading(false);
          }
          return;
        }

        if ((legacyIdsResult.data || []).includes(String(id))) {
          if (active) {
            setError("Cake Not Found");
            setLoading(false);
          }
          return;
        }
      }

      const localProduct = cakes.find((item) => String(item.id) === String(id));
      if (localProduct) {
        if (active) {
          setCake(localProduct);
          setError(null);
          setLoading(false);
        }
        return;
      }

      if (active) {
        setError("Cake Not Found");
        setLoading(false);
      }
    };

    loadCake().catch((loadError) => {
      console.error("Could not load cake details:", loadError);
      if (active) {
        setError("Cake details could not be loaded.");
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [id]);

  // Loading
  if (loading) {
    return <h2>Loading product...</h2>;
  }

  // Error
  if (error) {
    return <h2>{error}</h2>;
  }

  // Product not found
  if (!cake) {
    return <h2>Cake Not Found</h2>;
  }

  // Backend image URL
  const imageUrl = cake.image || "";
  const locationUrl =
    "https://www.google.com/maps/place/17%C2%B019'13.8%22N+78%C2%B033'47.9%22E/@17.3204968,78.5625525,18z/data=!4m4!3m3!8m2!3d17.3205!4d78.5633056?entry=tts&g_ep=EgoyMDI2MDUyMC4wIPu8ASoASAFQAw%3D%3D&skid=588620de-cf50-4eb2-a8ab-16b8e18df800";

  return (
    <div className="product-details">

      {/* PRODUCT IMAGE */}
      <div
        className="product-details__image"
        onClick={() => setShowImage(true)}
      >
        <img
          src={imageUrl}
          alt={cake.name}
        />
      </div>

      {/* PRODUCT INFORMATION */}
      <div className="product-details__info">

        <h1 className="product-details__name">
          {cake.name}
        </h1>

        <h2 className="product-details__price">
          ₹{cake.price}
        </h2>

        <p>
          <strong>Flavor:</strong> {cake.flavor}
        </p>

        <p>
          <strong>Category:</strong> {cake.category || cake.category_key || "Not listed"}
        </p>

        {cake.description && (
          <p>
            <strong>Description:</strong> {cake.description}
          </p>
        )}

        <p>
          <strong>Weight:</strong> {cake.weight}
        </p>

        <p>
          <strong>Rating:</strong> ⭐ {cake.rating}
        </p>

        <div className="product-details__branch-actions">
          <WhatsAppProductInquiry product={cake} />

          <a
            href="tel:+919666725858"
            className="product-details__branch-btn product-details__branch-btn--call"
          >
            Call
          </a>

          <a
            href={locationUrl}
            target="_blank"
            rel="noreferrer"
            className="product-details__branch-btn product-details__branch-btn--loc"
          >
            Location
          </a>
        </div>

        {/* FULL IMAGE MODAL */}
        {showImage && (
  <div
    className="image-modal"
    onClick={() => {
      setShowImage(false);
      setZoom(1);
    }}
  >
    <button
      type="button"
      className="image-modal__close"
      onClick={() => {
        setShowImage(false);
        setZoom(1);
      }}
    >
      ×
    </button>

    <img
  src={imageUrl}
  alt={cake.name}
  className="image-modal__img"
  style={{
    transform: `scale(${zoom})`,
  }}
  onPointerDown={handlePointerDown}
  onPointerMove={handlePointerMove}
  onPointerUp={handlePointerUp}
  onPointerCancel={handlePointerUp}
  onDoubleClick={() =>
    setZoom((z) => (z === 1 ? 2 : 1))
  }
  onClick={(e) => e.stopPropagation()}
/>

    
  </div>
)}

      </div>
    </div>
  );
}

export default ProductDetails;