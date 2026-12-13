import HeroSection from '../components/HeroSection.jsx';
import FeaturedCategories from '../components/FeaturedCategories.jsx';
import FeaturedProducts from '../components/FeaturedProducts.jsx';
import FeaturedCollections from '../components/FeaturedCollections.jsx';
import CustomPrintingBanner from '../components/CustomPrintingBanner.jsx';
import WhyChooseUs from '../components/WhyChooseUs.jsx';
import NewsletterSection from '../components/NewsletterSection.jsx';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedCategories />
      <FeaturedProducts />
      <FeaturedCollections />
      <CustomPrintingBanner />
      <WhyChooseUs />
      <NewsletterSection />
    </>
  );
}
