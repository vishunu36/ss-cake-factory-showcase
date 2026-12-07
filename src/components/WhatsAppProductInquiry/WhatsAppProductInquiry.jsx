import { useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  createWhatsAppInquiryUrl,
  resolveProductInquiryImage,
} from "../../lib/whatsappInquiry";
import "./WhatsAppProductInquiry.css";

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.08 0C5.5 0 .15 5.34.15 11.91c0 2.1.55 4.15 1.6 5.96L.05 24l6.3-1.65a11.98 11.98 0 0 0 5.73 1.46h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.49-8.41ZM12.09 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.52-5.26c0-5.47 4.45-9.92 9.92-9.92a9.86 9.86 0 0 1 7.02 2.91 9.86 9.86 0 0 1 2.9 7.03c0 5.47-4.45 9.92-9.93 9.92Zm5.45-7.43c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.96 1.17-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.67-2.07-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.08-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.68-.51h-.58c-.2 0-.53.08-.8.38-.28.3-1.05 1.03-1.05 2.5s1.08 2.9 1.23 3.1c.15.2 2.12 3.23 5.14 4.53.72.31 1.28.5 1.71.63.72.23 1.37.2 1.89.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35Z" />
    </svg>
  );
}

export default function WhatsAppProductInquiry({ product, variant = "details" }) {
  const [opening, setOpening] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleInquiry = async () => {
    setOpening(true);
    setFeedback("");
    setErrorMessage("");

    const whatsappWindow = window.open("about:blank", "_blank");
    if (!whatsappWindow) {
      setErrorMessage("Allow pop-ups for this site to open WhatsApp.");
      setOpening(false);
      return;
    }
    whatsappWindow.opener = null;

    try {
      const imageUrl = await resolveProductInquiryImage(
        product,
        supabase,
        window.location.origin,
      );
      whatsappWindow.location.href = createWhatsAppInquiryUrl(product, imageUrl);
      setFeedback("WhatsApp opened. Review the product details and send your inquiry.");
    } catch (error) {
      whatsappWindow.close();
      const message = error instanceof Error ? error.message : "Could not prepare this inquiry.";
      console.error("Could not open product WhatsApp inquiry:", error);
      setErrorMessage(message);
    } finally {
      setOpening(false);
    }
  };

  return (
    <div className={`whatsapp-inquiry whatsapp-inquiry--${variant}`}>
      <button
        type="button"
        className="whatsapp-inquiry__button"
        onClick={handleInquiry}
        disabled={opening}
      >
        <WhatsAppIcon />
        <span>{opening ? "Preparing inquiry..." : "Enquire on WhatsApp"}</span>
      </button>
      <p
        className={`whatsapp-inquiry__feedback${errorMessage ? " is-error" : ""}`}
        aria-live="polite"
        role={errorMessage ? "alert" : undefined}
      >
        {errorMessage || feedback}
      </p>
    </div>
  );
}
