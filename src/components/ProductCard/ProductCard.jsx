import { useState } from "react";
import WhatsAppProductInquiry from "../WhatsAppProductInquiry/WhatsAppProductInquiry";
import "./ProductCard.css";

export default function ProductCard({
  product,
  image,
  name = "Belgian Chocolate Truffle",
  rating = 4.8,
  weight = "500 g",
  price = 649,
  mrp = 799,
  onAdd,
  onViewDetails,
}) {
  const [fav, setFav] = useState(false);
  const [count, setCount] = useState(0);

  const handleAdd = () => {
    setCount((c) => c + 1);
    onAdd?.();
  };

  const off = mrp ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const handleCardClick = (event) => {
    if (event.target.closest("button")) return;
    onViewDetails?.();
  };

  const handleCardKeyDown = (event) => {
    if (event.target === event.currentTarget && event.key === "Enter") {
      event.preventDefault();
      onViewDetails?.();
    }
  };

  return (
    <article
      className="pc"
      role="link"
      tabIndex={0}
      aria-label={`View details for ${name}`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
    >
      <div className="pc__media">
        {off > 0 && <span className="pc__off">{off}% OFF</span>}

        <button
          className={`pc__fav ${fav ? "is-active" : ""}`}
          onClick={() => setFav((f) => !f)}
          aria-pressed={fav}
          aria-label={fav ? "Remove from favorites" : "Add to favorites"}
        >
          {fav ? "❤️" : "🤍"}
        </button>

        <img
          className="pc__img"
          src={image}
          alt={name}
          loading="lazy"
        />

        {count === 0 ? (
          <button className="pc__add" onClick={handleAdd} aria-label={`Add ${name}`}>
            +
          </button>
        ) : (
          <div className="pc__stepper" role="group" aria-label="Quantity">
            <button onClick={() => setCount((c) => Math.max(0, c - 1))} aria-label="Decrease">
              −
            </button>
            <span>{count}</span>
            <button onClick={() => setCount((c) => c + 1)} aria-label="Increase">
              +
            </button>
          </div>
        )}
      </div>

      <div className="pc__body">
        <span className="pc__rating">
          <span className="pc__star">⭐</span>
          {rating}
        </span>

        <h3 className="pc__name">{name}</h3>
        <p className="pc__weight">{weight}</p>

        <div className="pc__price">
          <span className="pc__now">₹{price}</span>
          {mrp > price && <span className="pc__mrp">₹{mrp}</span>}
        </div>

        <button className="pc__details" onClick={onViewDetails}>
          View Details
        </button>
        <WhatsAppProductInquiry product={product} variant="card" />
      </div>
    </article>
  );
}
