import type { Product } from "@/shared/types/types";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import styles from "./ProductTabs.module.css";

export function ProductTabs({ product }: Readonly<{ product: Product }>) {
  const [activeTab, setActiveTab] = useState<"description" | "reviews">(
    "description",
  );
  const tabId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabs = ["description", "reviews"] as const;

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number;
    switch (event.key) {
      case "ArrowRight":
        nextIndex = (index + 1) % tabs.length;
        break;
      case "ArrowLeft":
        nextIndex = (index - 1 + tabs.length) % tabs.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setActiveTab(nextIndex === 0 ? "description" : "reviews");
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <section className={styles.productDetails} aria-label="Product information">
      <div
        className={styles.tabList}
        role="tablist"
        aria-label="Product information"
      >
        {tabs.map((tab, index) => (
          <button
            key={tab}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${tabId}-${tab}-tab`}
            aria-controls={`${tabId}-${tab}-panel`}
            aria-selected={activeTab === tab}
            tabIndex={activeTab === tab ? 0 : -1}
            onClick={() => setActiveTab(tab)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
          >
            {tab === "description"
              ? "Description"
              : `Reviews (${product.reviews?.length ?? 0})`}
          </button>
        ))}
      </div>
      <div
        className={styles.tabPanel}
        role="tabpanel"
        id={`${tabId}-description-panel`}
        aria-labelledby={`${tabId}-description-tab`}
        hidden={activeTab !== "description"}
        tabIndex={0}
      >
        <p className={styles.description}>
          {product.description || "No description available."}
        </p>
      </div>
      <div
        className={styles.tabPanel}
        role="tabpanel"
        id={`${tabId}-reviews-panel`}
        aria-labelledby={`${tabId}-reviews-tab`}
        hidden={activeTab !== "reviews"}
        tabIndex={0}
      >
        {product.reviews?.length ? (
          <ul className={styles.reviews}>
            {product.reviews.map((review, index) => (
              <li
                key={`${review.reviewerEmail ?? review.reviewerName ?? review.name ?? "anonymous"}-${index}`}
              >
                <p>
                  <strong>
                    {review.reviewerName || review.name || "Anonymous"}
                  </strong>
                </p>
                <p aria-label={`Rated ${review.rating} out of 5`}>
                  ★ {review.rating} / 5
                </p>
                <p>{review.comment}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p>No reviews yet.</p>
        )}
      </div>
    </section>
  );
}
