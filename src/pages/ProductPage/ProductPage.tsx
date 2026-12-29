import { Link, useParams } from "react-router";
import {
  ProductNotFoundError,
  getProduct,
} from "@/features/products/api/productsApi";

import Container from "@/shared/components/Container/Container";
import FavoriteIcon from "@/shared/components/FavoriteIcon/FavoriteIcon";
import type { Product } from "@/shared/types/types";
import { ProductTabs } from "@/features/products/components/ProductTabs/ProductTabs";
import { RelatedProducts } from "@/features/products/components/RelatedProducts/RelatedProducts";
import { currencyFormatter } from "@/shared/utils/utils";
import { showFlashNotification } from "@/shared/components/FlashNotication/flashNotificationStore";
import styles from "./ProductPage.module.css";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";

export default function ProductPage() {
  const { productId } = useParams<{ productId: string }>();
  const id = Number(productId);
  const validId =
    !!productId && /^[1-9]\d*$/.test(productId) && Number.isSafeInteger(id);

  const {
    data: product,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["product", id],
    queryFn: ({ signal }) => getProduct(id, signal),
    enabled: validId,
    retry: (count, error) =>
      !(error instanceof ProductNotFoundError) && count < 2,
  });

  if (!validId || error instanceof ProductNotFoundError) {
    return (
      <Container className={styles.page}>
        <h1>Product not found</h1>
        <p>
          This product does not exist. <Link to="/shop">Browse products</Link>.
        </p>
      </Container>
    );
  }

  if (isPending)
    return (
      <Container className={styles.page}>
        <output>Loading product…</output>
      </Container>
    );

  if (isError)
    return (
      <Container className={styles.page}>
        <p role="alert">
          Couldn’t load product.{" "}
          <button type="button" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      </Container>
    );

  return <ProductDetails key={product.id} product={product} />;
}

function ProductDetails({ product }: Readonly<{ product: Product }>) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((state) => state.addItem);
  const wishlisted = useWishlistStore((state) =>
    state.items.includes(product.id),
  );
  const toggleItemWishlist = useWishlistStore((state) => state.toggleItem);

  const outOfStock = product.stock !== undefined && product.stock <= 0;
  let stockMessage = `In stock: ${product.stock} available`;
  if (product.stock === undefined) {
    stockMessage = "Cannot determine stock availability";
  } else if (outOfStock) {
    stockMessage = "Out of stock";
  }

  const filteredImages = product.images?.filter(Boolean) ?? [];
  const images = filteredImages.length
    ? filteredImages
    : [product.thumbnail].filter(Boolean);

  const categoryName = product.category
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return (
    <Container className={styles.page}>
      <Link
        className={styles.back}
        to={`/categories/${encodeURIComponent(product.category)}`}
      >
        ← Back to {categoryName}
      </Link>
      <div className={styles.detail}>
        <div className={styles.gallery}>
          {images.length > 1 && (
            <div className={styles.thumbnails} aria-label="Product images">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  aria-label={`Show image ${index + 1} of ${images.length}`}
                  aria-pressed={selectedImage === index}
                  onClick={() => setSelectedImage(index)}
                >
                  <img src={image} alt="" />
                </button>
              ))}
            </div>
          )}
          {images[selectedImage] ? (
            <img
              className={styles.mainImage}
              src={images[selectedImage]}
              alt={`${product.title}, ${selectedImage + 1} of ${images.length}`}
            />
          ) : (
            <p>No product image available.</p>
          )}
        </div>
        <div className={styles.info}>
          <p className={styles.category}>{categoryName}</p>
          <h1>{product.title}</h1>
          {product.brand && <p>Brand: {product.brand}</p>}
          {product.rating !== undefined && (
            <p aria-label={`Rated ${product.rating} out of 5`}>
              ★ {product.rating.toFixed(1)} / 5
            </p>
          )}
          <p className={styles.price}>
            {currencyFormatter.format(product.price)}
          </p>

          <p>{stockMessage}</p>
          <div className={styles.purchaseActions}>
            <fieldset className={styles.quantityField}>
              <legend className={styles.quantityLabel}>Quantity</legend>
              <div className={styles.quantity}>
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={outOfStock || quantity <= 1}
                  onClick={() => setQuantity((current) => current - 1)}
                >
                  −
                </button>
                <output aria-live="polite" aria-label="Quantity">
                  {quantity}
                </output>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={
                    outOfStock ||
                    (product.stock !== undefined && quantity >= product.stock)
                  }
                  onClick={() => setQuantity((current) => current + 1)}
                >
                  +
                </button>
              </div>
            </fieldset>
            <button
              type="button"
              className={styles.addToCart}
              onClick={() => {
                addItem(product, quantity);
                showFlashNotification({
                  message: "Added to cart.",
                  variant: "success",
                });
              }}
              disabled={outOfStock}
            >
              Add to cart
            </button>
            <button
              type="button"
              className={styles.wishlist}
              aria-pressed={wishlisted}
              onClick={() => toggleItemWishlist(product)}
            >
              {wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              <FavoriteIcon isFavorite={wishlisted} />
            </button>
          </div>
        </div>
      </div>
      <ProductTabs product={product} />
      <RelatedProducts product={product} />
    </Container>
  );
}
