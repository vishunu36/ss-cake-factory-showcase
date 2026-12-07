import React from "react";
import "./Banner.css";
import heroCake from "../../assets/hero-cake.png";
/**
 * Hero banner for SS Cake Factory.
 * Swap HERO_IMAGE for your own product shot (square or 4:5 works best).
 */
const HERO_IMAGE = heroCake;

export default function Banner({
  eyebrow = "Baked fresh every morning",
  title = "Celebration cakes at your door in",
  highlight = "60 minutes",
  description = "Egg and eggless cakes, cupcakes and custom designs from our own kitchen. Order before 6 PM for same-day delivery.",
  orderHref = "#order",
  onOrderNow,
  whatsappNumber = "919666725858",
  whatsappMessage = "Hi SS Cake Factory! I'd like to order a cake.",
  imageSrc = HERO_IMAGE,
  imageAlt = "Two-tier chocolate cake with fresh berries",
  highlights = [
    "4.8 rating · 12k orders",
    "100% fresh cream",
    "Free delivery over ₹499",
  ],
}) {
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  const handleOrderClick = (event) => {
    if (onOrderNow) {
      event.preventDefault();
      onOrderNow(event);
    }
  };

  return (
    <section className="sscf-banner" aria-labelledby="sscf-banner-title">
      <div className="sscf-banner__glow" aria-hidden="true" />

      <div className="sscf-banner__inner">
        <div className="sscf-banner__content">
          <p className="sscf-banner__eyebrow">
            <span className="sscf-banner__dot" aria-hidden="true" />
            {eyebrow}
          </p>

          <h1 className="sscf-banner__title" id="sscf-banner-title">
            {title}{" "}
            <span className="sscf-banner__highlight">{highlight}</span>
          </h1>

          <p className="sscf-banner__desc">{description}</p>

          <div className="sscf-banner__actions">
            <a
              className="sscf-banner__btn sscf-banner__btn--primary"
              href={orderHref}
              onClick={handleOrderClick}
            >
              <span className="sscf-banner__btn-label">Order now</span>
              <svg
                className="sscf-banner__arrow"
                viewBox="0 0 24 24"
                width="18"
                height="18"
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

            <a
              className="sscf-banner__btn sscf-banner__btn--whatsapp"
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                className="sscf-banner__wa-icon"
                viewBox="0 0 32 32"
                width="20"
                height="20"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  fill="currentColor"
                  d="M16.03 4C9.4 4 4.03 9.37 4.03 16c0 2.11.55 4.09 1.5 5.81L4 28l6.35-1.5A11.94 11.94 0 0 0 16.03 28C22.66 28 28 22.63 28 16S22.66 4 16.03 4Zm0 21.8c-1.8 0-3.5-.48-4.96-1.32l-.36-.2-3.77.89.9-3.66-.23-.38A9.74 9.74 0 0 1 6.23 16c0-5.4 4.4-9.8 9.8-9.8s9.77 4.4 9.77 9.8-4.38 9.8-9.77 9.8Zm5.52-7.32c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.96 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5a9.1 9.1 0 0 1-1.67-2.08c-.17-.3-.02-.47.13-.62.15-.15.5-.52.62-.7.13-.17.05-.35-.02-.5-.08-.15-.68-1.62-.93-2.22-.24-.58-.5-.5-.68-.5h-.58c-.2 0-.53.07-.8.37-.28.3-1.05 1.02-1.05 2.47s1.07 2.87 1.22 3.07c.15.2 2.1 3.32 5.1 4.53 2.5 1 3.01.8 3.55.75.55-.05 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z"
                />
              </svg>
              <span className="sscf-banner__btn-label">Chat on WhatsApp</span>
            </a>
          </div>

          <ul className="sscf-banner__meta">
            {highlights.map((item) => (
              <li className="sscf-banner__meta-item" key={item}>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="sscf-banner__media">
          <div className="sscf-banner__plate" aria-hidden="true" />
          <img
            className="sscf-banner__img"
            src={imageSrc}
            alt={imageAlt}
            loading="eager"
            decoding="async"
          />
          <div className="sscf-banner__badge">
            <span className="sscf-banner__badge-value">30–60</span>
            <span className="sscf-banner__badge-label">min delivery</span>
          </div>
        </div>
      </div>
    </section>
  );
}
