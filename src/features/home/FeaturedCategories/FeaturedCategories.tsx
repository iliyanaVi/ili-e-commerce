import AccessoriesImg from "@/assets/accessories_01.jpg";
import BeautyImg from "@/assets/beauty_01.jpg";
import CategoryCard from "@/shared/components/CategoryCard/CategoryCard";
import Container from "@/shared/components/Container/Container";
import Eyebrow from "@/shared/components/Eyebrow/Eyebrow";
import FashionImg from "@/assets/fashion.jpg";
import Grid from "@/shared/components/Grid/Grid";
import HealthImg from "@/assets/health_wellness_02.jpg";
import { Link } from "react-router";
import PetsImg from "@/assets/pet_supplies.jpg";
import styles from "./FeaturedCategories.module.css";

export default function FeaturedCategories() {
  const featuredCategoriesData = [
    { name: "Dresses", image: FashionImg, to: "/categories/womens-dresses" },
    { name: "Beauty", image: BeautyImg, to: "/categories/beauty" },
    { name: "Skin care", image: HealthImg, to: "/categories/skin-care" },
    { name: "Home Decoration", image: PetsImg, to: "/categories/home-decoration" },
    { name: "Bags", image: AccessoriesImg, to: "/categories/womens-bags" },
  ];

  return (
    <section className={styles.section} aria-labelledby="categories-heading">
      <Container>
        <Eyebrow>Shop by category</Eyebrow>
        <div className={styles.headingWrapper}>
          <h2 id="categories-heading" className={styles.heading}>
            Explore the store
          </h2>
          <Link to="/shop" className={styles.link}>
            Browse all categories <span aria-hidden="true">→</span>
          </Link>
        </div>
        <Grid minItemWidth="12rem" gap="1rem" autoFit>
          {featuredCategoriesData.map((category) => (
            <li key={category.name}>
              <CategoryCard {...category} />
            </li>
          ))}
        </Grid>
      </Container>
    </section>
  );
}
