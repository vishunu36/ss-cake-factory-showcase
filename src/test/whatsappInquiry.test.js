import assert from "node:assert/strict";
import test from "node:test";
import {
  createProductInquiryMessage,
  createWhatsAppInquiryUrl,
  resolveProductInquiryImage,
} from "../lib/whatsappInquiry.js";

test("inquiry messages retain the selected product details and image", () => {
  const products = [
    {
      id: "cake-101",
      name: "Strawberry Celebration Cake",
      price: 1800,
      category: "Birthday",
      description: "Fresh strawberry cream",
    },
    {
      id: "cake-202",
      name: "Chocolate Truffle",
      price: "₹2,450",
      category_key: "Chocolate",
      description: "Belgian chocolate ganache",
    },
  ];
  const images = [
    "https://shop.example.com/assets/strawberry-cake.jpg",
    "https://storage.example.com/signed/chocolate-truffle.jpg?token=sample",
  ];

  products.forEach((product, index) => {
    const message = createProductInquiryMessage(product, images[index]);
    assert.ok(message.includes(`Product Name: ${product.name}`));
    assert.ok(message.includes(`Product ID: ${product.id}`));
    assert.ok(message.includes(`Product Image:\n${images[index]}`));
  });

  assert.ok(createProductInquiryMessage(products[0], images[0]).includes("Price: ₹1,800"));
  assert.ok(createProductInquiryMessage(products[1], images[1]).includes("Price: ₹2,450"));
});

test("WhatsApp URL encodes the complete product inquiry message", () => {
  const product = {
    id: "cake 1",
    name: "Cake & cream",
    price: 650,
    category: "Special cakes",
    description: "Fresh & tasty",
  };
  const imageUrl = "https://shop.example.com/cake.jpg?size=large&crop=1";
  const url = new URL(createWhatsAppInquiryUrl(product, imageUrl));

  assert.equal(url.hostname, "wa.me");
  assert.equal(url.pathname, "/919666725858");
  assert.equal(url.searchParams.get("text"), createProductInquiryMessage(product, imageUrl));
});

test("inquiry message validation rejects missing product identity or invalid images", () => {
  assert.throws(
    () => createProductInquiryMessage({ name: "Cake" }, "https://shop.example.com/cake.jpg"),
    /no ID/,
  );
  assert.throws(
    () => createProductInquiryMessage({ id: "cake-1", name: "Cake" }, ""),
    /image URL is invalid/,
  );
});

test("managed inquiries sign the exact selected product image", async () => {
  const requestedImages = [];
  const supabaseClient = {
    storage: {
      from(bucket) {
        assert.equal(bucket, "sscf-product-images");
        return {
          async createSignedUrl(path, expiresIn) {
            requestedImages.push({ path, expiresIn });
            return { data: { signedUrl: `https://storage.example.com/${path}?token=private` }, error: null };
          },
        };
      },
    },
  };
  const products = [
    { id: "cake-101", name: "Strawberry cake", imageSource: "strawberry-101.jpg" },
    { id: "cake-202", name: "Chocolate cake", imageSource: "chocolate-202.jpg" },
  ];

  const images = await Promise.all(
    products.map((product) =>
      resolveProductInquiryImage(product, supabaseClient, "https://shop.example.com"),
    ),
  );

  assert.deepEqual(
    requestedImages.map(({ path }) => path),
    ["strawberry-101.jpg", "chocolate-202.jpg"],
  );
  assert.ok(requestedImages.every(({ expiresIn }) => expiresIn === 3600));
  assert.ok(images[0].includes("strawberry-101.jpg"));
  assert.ok(images[1].includes("chocolate-202.jpg"));
});

test("local catalog images become absolute URLs on the current site", async () => {
  const imageUrl = await resolveProductInquiryImage(
    { image: "/assets/cake-101.jpg" },
    null,
    "https://shop.example.com",
  );

  assert.equal(imageUrl, "https://shop.example.com/assets/cake-101.jpg");
});
