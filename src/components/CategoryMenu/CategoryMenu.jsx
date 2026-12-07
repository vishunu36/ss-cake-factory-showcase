import React from "react";
import "./CategoryMenu.css";

/**
 * Category tiles for SS Cake Factory.
 * Replace each `image` with a real product shot (square crops work best).
 * Cards render as <a> when a `href` is present, otherwise as <button>.
 */
const DEFAULT_CATEGORIES = [
  {
    id: "birthday",
    name: "Birthday Cakes",
    note: "120+ designs",
    tint: "#ffe4ec",
    image: "https://placehold.co/400x400/ffe4ec/c2185b?text=Birthday",
  },
  {
    id: "wedding",
    name: "Wedding Cakes",
    note: "Multi-tier",
    tint: "#f3e9ff",
    image: "https://placehold.co/400x400/f3e9ff/6a3fa0?text=Wedding",
  },
  {
    id: "anniversary",
    name: "Anniversary Cakes",
    note: "Heart shapes",
    tint: "#ffe7e0",
    image: "https://placehold.co/400x400/ffe7e0/c14b2a?text=Anniversary",
  },
  {
    id: "chocolate",
    name: "Chocolate Cakes",
    note: "Truffle & fudge",
    tint: "#f0e2d8",
    image: "https://placehold.co/400x400/f0e2d8/6b4226?text=Chocolate",
  },
  {
    id: "fruit",
    name: "Fruit Cakes",
    note: "Seasonal fruit",
    tint: "#e6f6e4",
    image: "https://placehold.co/400x400/e6f6e4/3f7d38?text=Fruit",
  },
  {
    id: "cupcakes",
    name: "Cupcakes",
    note: "Boxes of 6 & 12",
    tint: "#fff2d6",
    image: "https://placehold.co/400x400/fff2d6/a9741a?text=Cupcakes",
  },
  {
    id: "pastries",
    name: "Pastries",
    note: "Freshly cut",
    tint: "#e4f1fb",
    image: "https://placehold.co/400x400/e4f1fb/2f6d99?text=Pastries",
  },
  {
    id: "cookies",
    name: "Cookies",
    note: "Baked daily",
    tint: "#f7ecd9",
    image: "https://placehold.co/400x400/f7ecd9/8a6320?text=Cookies",
  },
];

export default function CategoryMenu({
  eyebrow = "Shop by category",
  title = "What are we baking for you?",
  viewAllHref,
  viewAllLabel = "View all",
  categories = DEFAULT_CATEGORIES,
  onSelect,
}) {
  const handleSelect = (category) => (event) => {
    if (onSelect) {
      if (category.href) event.preventDefault();
      onSelect(category, event);
    }
  };

  return (
    <section
      className="sscf-category-section"
      aria-labelledby="sscf-category-title"
    >
      <div className="sscf-category-inner">
        <header className="sscf-category-head">
          <div>
            <p className="sscf-category-eyebrow">{eyebrow}</p>
            <h2 className="sscf-category-title" id="sscf-category-title">
              {title}
            </h2>
          </div>

          {viewAllHref && (
            <a className="sscf-category-viewall" href={viewAllHref}>
              {viewAllLabel}
              <svg
                className="sscf-category-viewall-arrow"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M5 12h13M13 6l6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          )}
        </header>

        <ul className="sscf-category-grid">
          {categories.map((category) => {
            const CardTag = category.href ? "a" : "button";

            return (
              <li className="sscf-category-item" key={category.id}>
                <CardTag
                  className="sscf-category-card"
                  href={category.href}
                  type={category.href ? undefined : "button"}
                  onClick={handleSelect(category)}
                  style={{ "--sscf-category-tint": category.tint }}
                >
                  <span className="sscf-category-media">
                    <img
                      className="sscf-category-img"
                      src={category.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>

                  <span className="sscf-category-body">
                    <span className="sscf-category-name">{category.name}</span>
                    {category.note && (
                      <span className="sscf-category-note">
                        {category.note}
                      </span>
                    )}
                  </span>
                </CardTag>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
