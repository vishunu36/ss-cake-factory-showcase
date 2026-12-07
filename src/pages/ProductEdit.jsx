import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import cakes from "../data/cakes";
import "./AdminManagement.css";

const emptyProduct = {
  id: null,
  legacy_id: null,
  name: "",
  description: "",
  price: "",
  mrp: "",
  flavor: "",
  weight: "",
  category_key: "",
  image_url: "",
  image_path: "",
  published: false,
  available: true,
};

function ProductEdit() {
  const [products, setProducts] = useState([]);
  const [product, setProduct] = useState(emptyProduct);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState("");

  const fetchProducts = useCallback(async () => {
    const { data, error } = await supabase
      .from("products")
      .select("id, legacy_id, name, description, price, mrp, flavor, weight, category_key, image_url, image_path, published, available")
      .order("name");

    if (error) {
      console.error("Could not load products:", error);
      setMessage("Products could not be loaded. Check database access and try again.");
      return;
    }

    setProducts(data || []);
  }, []);

  useEffect(() => {
    let active = true;
    const startLoading = async () => {
      await Promise.resolve();
      await fetchProducts();
      if (active) setLoading(false);
    };
    void startLoading();
    return () => {
      active = false;
    };
  }, [fetchProducts]);

  const updateField = (field, value) => {
    setProduct((current) => ({ ...current, [field]: value }));
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setMessage("");
    setSaving(true);
    let uploadedPath = null;

    try {
      let imagePath = product.image_path;
      if (image) {
        if (!image.type.startsWith("image/") || image.size > 5 * 1024 * 1024) {
          throw new Error("Choose an image under 5 MB.");
        }

        const safeName = image.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        imagePath = `${crypto.randomUUID()}-${safeName}`;
        uploadedPath = imagePath;
        const { error: uploadError } = await supabase.storage
          .from("sscf-product-images")
          .upload(imagePath, image, { contentType: image.type, upsert: false });
        if (uploadError) throw uploadError;
      }

      const changes = {
        name: product.name.trim(),
        description: product.description.trim(),
        price: Number(product.price),
        mrp: product.mrp === "" ? null : Number(product.mrp),
        flavor: product.flavor.trim() || null,
        weight: product.weight.trim() || null,
        category_key: product.category_key.trim() || null,
        legacy_id: product.legacy_id || null,
        image_url: product.image_url.trim() || null,
        image_path: imagePath || null,
        published: product.published,
        available: product.available,
        updated_at: new Date().toISOString(),
      };

      const { error } = product.id
        ? await supabase.from("products").update(changes).eq("id", product.id)
        : await supabase.from("products").insert(changes);
      if (error) throw error;

      setMessage("Product saved.");
      setProduct(emptyProduct);
      setImage(null);
      await fetchProducts();
    } catch (error) {
      console.error("Could not save product:", error);
      let cleanupFailed = false;
      if (uploadedPath) {
        try {
          const { error: cleanupError } = await supabase.storage
            .from("sscf-product-images")
            .remove([uploadedPath]);
          cleanupFailed = Boolean(cleanupError);
        } catch (cleanupError) {
          console.error("Could not remove the unused product image:", cleanupError);
          cleanupFailed = true;
        }
      }
      const errorMessage = error instanceof Error ? error.message : "Product could not be saved.";
      setMessage(cleanupFailed ? `${errorMessage} The unused upload could not be removed.` : errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (item) => {
    const action = item.legacy_id ? "Archive" : "Delete";
    if (!window.confirm(`${action} "${item.name}"? This cannot be undone.`)) return;

    setMessage("");
    const { error } = item.legacy_id
      ? await supabase.from("products").update({
          published: false,
          available: false,
          updated_at: new Date().toISOString(),
        }).eq("id", item.id)
      : await supabase.from("products").delete().eq("id", item.id);
    if (error) {
      console.error(`Could not ${action.toLowerCase()} product:`, error);
      setMessage(`Product could not be ${action.toLowerCase()}d.`);
      return;
    }
    let resultMessage = item.legacy_id ? "Catalog cake archived." : "Product deleted.";
    if (!item.legacy_id && item.image_path) {
      try {
        const { error: imageError } = await supabase.storage
          .from("sscf-product-images")
          .remove([item.image_path]);
        if (imageError) {
          console.error("Product was deleted but its image could not be removed:", imageError);
          resultMessage = "Product deleted, but its image could not be removed.";
        }
      } catch (imageError) {
        console.error("Product was deleted but its image could not be removed:", imageError);
        resultMessage = "Product deleted, but its image could not be removed.";
      }
    }
    if (product.id === item.id) setProduct(emptyProduct);
    setMessage(resultMessage);
    await fetchProducts();
  };

  const importLocalCatalog = async () => {
    setImporting(true);
    setMessage("");
    let importedCount = 0;

    try {
      const { data: currentProducts, error: existingError } = await supabase
        .from("products")
        .select("legacy_id")
        .not("legacy_id", "is", null);
      if (existingError) throw existingError;

      const existingIds = new Set((currentProducts || []).map((item) => item.legacy_id));
      const rows = cakes
        .filter((cake) => cake.name?.trim() && !/^cake \d+$/i.test(cake.name.trim()))
        .filter((cake) => !existingIds.has(String(cake.id)))
        .map((cake) => {
          const match = String(cake.price || "").replace(/,/g, "").match(/\d+(?:\.\d+)?/);
          const price = match ? Number(match[0]) : 0;
          return {
            legacy_id: String(cake.id),
            name: cake.name.trim(),
            description: "",
            price,
            flavor: cake.flavor || null,
            weight: cake.weight || null,
            image_url: cake.image || null,
            published: price > 0,
            available: true,
          };
        });

      for (let offset = 0; offset < rows.length; offset += 40) {
        const { error } = await supabase.from("products").insert(rows.slice(offset, offset + 40));
        if (error) throw error;
        importedCount += rows.slice(offset, offset + 40).length;
      }

      setMessage(rows.length ? `Imported ${importedCount} local cakes. Review unpublished items and publish them when ready.` : "All eligible local cakes are already imported.");
      await fetchProducts();
    } catch (error) {
      console.error("Could not import local catalog:", error);
      setMessage(
        importedCount
          ? `Imported ${importedCount} cakes before the import stopped. Run it again to import the rest.`
          : error instanceof Error ? error.message : "The local catalog could not be imported.",
      );
    } finally {
      setImporting(false);
    }
  };

  if (loading) return <p className="admin-management__status">Loading products...</p>;

  return (
    <main className="admin-management">
      <header className="admin-management__header">
        <h1>Products and cakes</h1>
        <p>Manage product details, pricing, availability and images.</p>
      </header>

      <form className="admin-management__form" onSubmit={saveProduct}>
        <h2>{product.id ? "Edit product" : "Add a product"}</h2>
        <div className="admin-management__fields">
          <label>
            Name
            <input value={product.name} onChange={(event) => updateField("name", event.target.value)} required maxLength={120} />
          </label>
          <label>
            Price
            <input type="number" min="0" step="0.01" value={product.price} onChange={(event) => updateField("price", event.target.value)} required />
          </label>
          <label>
            MRP (optional)
            <input type="number" min="0" step="0.01" value={product.mrp ?? ""} onChange={(event) => updateField("mrp", event.target.value)} />
          </label>
          <label>
            Flavor
            <input value={product.flavor ?? ""} onChange={(event) => updateField("flavor", event.target.value)} />
          </label>
          <label>
            Weight
            <input value={product.weight ?? ""} onChange={(event) => updateField("weight", event.target.value)} placeholder="e.g. 1 kg" />
          </label>
          <label>
            Category
            <input value={product.category_key ?? ""} onChange={(event) => updateField("category_key", event.target.value)} />
          </label>
          <label className="admin-management__wide">
            Description
            <textarea rows="3" value={product.description} onChange={(event) => updateField("description", event.target.value)} />
          </label>
          <label className="admin-management__wide">
            Image file (up to 5 MB)
            <input type="file" accept="image/*" onChange={(event) => setImage(event.target.files?.[0] || null)} />
          </label>
          <label className="admin-management__wide">
            Or image URL
            <input type="url" value={product.image_url ?? ""} onChange={(event) => updateField("image_url", event.target.value)} />
          </label>
          <label className="admin-management__check">
            <input type="checkbox" checked={product.published} onChange={(event) => updateField("published", event.target.checked)} />
            Published
          </label>
          <label className="admin-management__check">
            <input type="checkbox" checked={product.available} onChange={(event) => updateField("available", event.target.checked)} />
            Available
          </label>
        </div>
        <div className="admin-management__actions">
          <button type="submit" disabled={saving}>{saving ? "Saving..." : product.id ? "Save product" : "Add product"}</button>
          {product.id && <button type="button" className="admin-management__secondary" onClick={() => { setProduct(emptyProduct); setImage(null); }}>Cancel edit</button>}
        </div>
        {message && <p className="admin-management__message" role="status">{message}</p>}
      </form>

      <section className="admin-management__list" aria-labelledby="products-heading">
        <div className="admin-management__row">
          <div>
            <h2 id="products-heading">Saved products ({products.length})</h2>
            <p>Import the existing local cake catalog before editing it here.</p>
          </div>
          <button type="button" disabled={importing} onClick={importLocalCatalog}>
            {importing ? "Importing..." : "Import local catalog"}
          </button>
        </div>
        {products.length === 0 && <p>No products have been added to the managed catalog yet.</p>}
        {products.map((item) => (
          <article className="admin-management__row" key={item.id}>
            <div>
              <h3>{item.name}</h3>
              <p>₹{Number(item.price).toFixed(2)} · {item.published ? "Published" : "Draft"} · {item.available ? "Available" : "Unavailable"}{item.legacy_id ? " · Imported catalog cake" : ""}</p>
            </div>
            <div className="admin-management__actions">
              <button type="button" className="admin-management__secondary" onClick={() => { setProduct({ ...emptyProduct, ...item }); setImage(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
              <button type="button" className="admin-management__danger" onClick={() => deleteProduct(item)}>{item.legacy_id ? "Archive" : "Delete"}</button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

export default ProductEdit;
