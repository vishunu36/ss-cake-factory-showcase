import cakes from "../../data/cakes";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ProductCard from "../../components/ProductCard/ProductCard";
import { supabase } from "../../lib/supabase";
import "./Product.css";

export default function Product() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef(null);
  const [managedProducts, setManagedProducts] = useState([]);
  const [managedLegacyIds, setManagedLegacyIds] = useState([]);

  useEffect(() => {
    if (location.hash === "#search") {
      searchInputRef.current?.focus();
    }
  }, [location.hash, location.key]);

  const [openFilter, setOpenFilter] = useState(null);
  const [priceSort, setPriceSort] = useState(null);
  const [flavorPick, setFlavorPick] = useState(null);
  const [weightSort, setWeightSort] = useState(null);
  const [query, setQuery] = useState("");
  const [generatingConcept, setGeneratingConcept] = useState(false);
  const [conceptImage, setConceptImage] = useState("");
  const [conceptError, setConceptError] = useState("");
  useEffect(() => {
    let active = true;

    const loadManagedProducts = async () => {
      if (!supabase) return;
      const [productsResult, legacyIdsResult] = await Promise.all([
        supabase.rpc("sscf_get_public_products"),
        supabase.rpc("sscf_get_managed_legacy_ids"),
      ]);
      if (productsResult.error) {
        console.error("Could not load managed products:", productsResult.error);
        return;
      }
      if (legacyIdsResult.error) {
        console.error("Could not load managed catalog IDs:", legacyIdsResult.error);
      }

      const managed = await Promise.all((productsResult.data || []).map(async (item) => {
        let image = item.image || "";
        if (image && !image.startsWith("http") && !image.startsWith("/")) {
          const { data: signedImage, error: imageError } = await supabase.storage
            .from("sscf-product-images")
            .createSignedUrl(image, 3600);
          if (imageError) {
            console.error("Could not load a managed product image:", imageError);
            image = "";
          } else {
            image = signedImage.signedUrl;
          }
        }

        return {
          ...item,
          imageSource: item.image || "",
          image,
          price: Number(item.price || 0),
          mrp: Number(item.mrp || 0),
          rating: "New",
        };
      }));

      if (active) {
        setManagedProducts(managed);
        setManagedLegacyIds(legacyIdsResult.data || []);
      }
    };

    loadManagedProducts().catch((error) => {
      console.error("Could not load managed products:", error);
    });

    return () => {
      active = false;
    };
  }, []);

  const products = useMemo(
    () => [
      ...cakes.filter((cake) => !managedLegacyIds.includes(String(cake.id))),
      ...managedProducts,
    ],
    [managedProducts, managedLegacyIds],
  );

  // Convert values like "₹2400" or "3 KG" into numbers
  const num = (s) => {
    const m = String(s).match(/[\d.]+/);
    return m ? parseFloat(m[0]) : 0;
  };

  // Unique flavor list
  const flavorOptions = [
    ...new Set(products.map((c) => c.flavor).filter(Boolean)),
  ];

  // Search/filter products
  const normalizedQuery = query.trim().toLowerCase();
  const queryMatches = products.filter((cake) =>
    [cake.name, cake.flavor].some((value) =>
      String(value || "").toLowerCase().includes(normalizedQuery)
    )
  );
  let visible = queryMatches;

  if (flavorPick) {
    visible = visible.filter((c) => c.flavor === flavorPick);
  }

  if (priceSort === "low") {
    visible = [...visible].sort(
      (a, b) => num(a.price) - num(b.price)
    );
  }

  if (priceSort === "high") {
    visible = [...visible].sort(
      (a, b) => num(b.price) - num(a.price)
    );
  }

  if (weightSort === "low") {
    visible = [...visible].sort(
      (a, b) => num(a.weight) - num(b.weight)
    );
  }

  if (weightSort === "high") {
    visible = [...visible].sort(
      (a, b) => num(b.weight) - num(a.weight)
    );
  }

  const generateConcept = async () => {
    setGeneratingConcept(true);
    setConceptImage("");
    setConceptError("");

    try {
      const response = await fetch("/api/generate-cake-concept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to generate a cake concept.");
      }

      if (typeof result.imageBase64 !== "string" || !result.imageBase64) {
        throw new Error("The image service returned no preview.");
      }

      setConceptImage(`data:${result.mimeType || "image/jpeg"};base64,${result.imageBase64}`);
    } catch (error) {
      setConceptError(
        error instanceof Error ? error.message : "Unable to generate a cake concept."
      );
    } finally {
      setGeneratingConcept(false);
    }
  };

  return (
    <div className="page">

      {/* Search */}
      <div className="search">
        <svg
          className="search__icon"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <line
            x1="21"
            y1="21"
            x2="16.65"
            y2="16.65"
          />
        </svg>

        <input
          id="search"
          ref={searchInputRef}
          className="search__input"
          type="text"
          placeholder="Search Cakes..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setConceptImage("");
            setConceptError("");
          }}
        />
      </div>

      {/* Filters */}
      <div className="filters">

        {/* Price */}
        <div className="filter">
          <button
            className={`fchip ${
              priceSort ? "fchip--active" : ""
            }`}
            onClick={() =>
              setOpenFilter((v) =>
                v === "Price" ? null : "Price"
              )
            }
          >
            Price <span className="fchip__caret">▾</span>
          </button>

          {openFilter === "Price" && (
            <div className="filter__menu">
              <button
                onClick={() => {
                  setPriceSort("low");
                  setOpenFilter(null);
                }}
              >
                Low to High
              </button>

              <button
                onClick={() => {
                  setPriceSort("high");
                  setOpenFilter(null);
                }}
              >
                High to Low
              </button>

              <button
                onClick={() => {
                  setPriceSort(null);
                  setOpenFilter(null);
                }}
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Flavor */}
        <div className="filter">
          <button
            className={`fchip ${
              flavorPick ? "fchip--active" : ""
            }`}
            onClick={() =>
              setOpenFilter((v) =>
                v === "Flavor" ? null : "Flavor"
              )
            }
          >
            Flavor <span className="fchip__caret">▾</span>
          </button>

          {openFilter === "Flavor" && (
            <div className="filter__menu">
              {flavorOptions.map((fl) => (
                <button
                  key={fl}
                  onClick={() => {
                    setFlavorPick(fl);
                    setOpenFilter(null);
                  }}
                >
                  {fl}
                </button>
              ))}

              <button
                onClick={() => {
                  setFlavorPick(null);
                  setOpenFilter(null);
                }}
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Weight */}
        <div className="filter">
          <button
            className={`fchip ${
              weightSort ? "fchip--active" : ""
            }`}
            onClick={() =>
              setOpenFilter((v) =>
                v === "Weight" ? null : "Weight"
              )
            }
          >
            Weight <span className="fchip__caret">▾</span>
          </button>

          {openFilter === "Weight" && (
            <div className="filter__menu">
              <button
                onClick={() => {
                  setWeightSort("low");
                  setOpenFilter(null);
                }}
              >
                Light to Heavy
              </button>

              <button
                onClick={() => {
                  setWeightSort("high");
                  setOpenFilter(null);
                }}
              >
                Heavy to Light
              </button>

              <button
                onClick={() => {
                  setWeightSort(null);
                  setOpenFilter(null);
                }}
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Product grid */}
      <main className="grid">
        {visible.map((p) => (
  <ProductCard
    key={p.id}
    product={p}
    image={p.image}
    name={p.name}
    rating={p.rating}
    weight={p.weight}
    price={p.price}
    mrp={p.mrp}
    onViewDetails={() => {
  navigate(`/product/${p.id}`);
}}
  />
))}

        {visible.length === 0 && (
          <div className="grid__empty">
            <p>
              {queryMatches.length === 0 && normalizedQuery
                ? `No cakes match “${query}”.`
                : "No cakes match the selected filters."}
            </p>
            {queryMatches.length === 0 && normalizedQuery && (
              <>
              <a
                className="grid__externalSearch"
                href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(`${query.trim()} cake`)}`}
                target="_blank"
                rel="noreferrer"
              >
                Search Google Images
              </a>
                <button
                  type="button"
                  className="grid__generateConcept"
                  onClick={generateConcept}
                  disabled={generatingConcept}
                >
                  {generatingConcept ? "Generating concept..." : "Generate AI concept"}
                </button>
                <p className="grid__conceptNotice">
                  This creates a concept preview, not a confirmed available cake.
                  Your search is sent to OpenAI only if you choose to generate it.
                </p>
                {conceptError && <p className="grid__conceptError" role="alert">{conceptError}</p>}
                {conceptImage && (
                  <figure className="grid__conceptPreview">
                    <img src={conceptImage} alt={`AI-generated concept for ${query}`} />
                    <figcaption>AI-generated concept only; availability must be confirmed by the shop.</figcaption>
                  </figure>
                )}
              </>
            )}
          </div>
        )}

      </main>
    </div>
  );
}