export const WHATSAPP_NUMBER = "919666725858";
export const SIGNED_IMAGE_EXPIRY_SECONDS = 3600;

const getText = (value) => (typeof value === "string" ? value.trim() : "");

const formatPrice = (value) => {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return `₹${new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 2,
    }).format(value)}`;
  }

  const rawPrice = getText(value);
  const amount = rawPrice.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  if (!amount) return "Not listed — please confirm";

  const numericPrice = Number(amount[0]);
  if (!Number.isFinite(numericPrice)) {
    throw new Error("This product has an invalid price.");
  }

  return `₹${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(numericPrice)}`;
};

export async function resolveProductInquiryImage(
  product,
  supabaseClient,
  siteOrigin,
) {
  const imageSource = product?.imageSource ?? product?.image_url ?? product?.image;
  if (typeof imageSource !== "string" || !imageSource.trim()) {
    throw new Error("This product does not have an image to share.");
  }

  const source = imageSource.trim();
  if (source.startsWith("/")) {
    return new URL(source, siteOrigin).href;
  }

  if (/^https?:\/\//i.test(source)) {
    const url = new URL(source);
    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("The selected product image URL is invalid.");
    }
    return url.href;
  }

  if (!supabaseClient) {
    throw new Error("Product image storage is not configured.");
  }

  const { data, error } = await supabaseClient.storage
    .from("sscf-product-images")
    .createSignedUrl(source, SIGNED_IMAGE_EXPIRY_SECONDS);
  if (error) throw new Error(`Could not prepare the product image: ${error.message}`);
  if (!data?.signedUrl) {
    throw new Error("Supabase did not return a product image URL.");
  }

  return data.signedUrl;
}

export function createProductInquiryMessage(product, imageUrl) {
  const productId = product?.id == null ? "" : String(product.id).trim();
  const productName = getText(product?.name);

  if (!productId) throw new Error("This product has no ID.");
  if (!productName) throw new Error("This product has no name.");

  let parsedImageUrl;
  try {
    parsedImageUrl = new URL(imageUrl);
  } catch {
    throw new Error("The selected product image URL is invalid.");
  }
  if (!["http:", "https:"].includes(parsedImageUrl.protocol)) {
    throw new Error("The selected product image must use HTTP or HTTPS.");
  }

  const category = getText(product.category ?? product.category_key) || "Not listed";
  const description = getText(product.description) || "Not provided";

  return [
    "Hello SS Cake Factory! 🎂",
    "",
    "I'm interested in this product.",
    "",
    "Product Details:",
    `- Product Name: ${productName}`,
    `- Product ID: ${productId}`,
    `- Price: ${formatPrice(product.price)}`,
    `- Category: ${category}`,
    `- Description: ${description}`,
    "",
    "Product Image:",
    imageUrl,
    "",
    "I would like to know more about this product and its availability.",
    "",
    "Please share more details.",
    "",
    "Thank you!",
  ].join("\n");
}

export function createWhatsAppInquiryUrl(product, imageUrl) {
  if (!/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
    throw new Error("The WhatsApp number is not in international format.");
  }

  const message = createProductInquiryMessage(product, imageUrl);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
