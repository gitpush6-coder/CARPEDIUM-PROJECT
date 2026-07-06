import Header from "../components/Header";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import ExploreProducts from "../components/ExploreProducts";
import FeaturedSection from "../components/FeaturedSection";
import ProductRow1 from "../components/ProductRow1";
import ProductRow2 from "../components/ProductRow2";
import ProductRow3 from "../components/ProductRow3";
import Footer from "../components/Footer";
import SiteShell from "../components/SiteShell";

export default function Home() {
  return (
    <>
      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ width: "calc(100%)" }}>
          <Header />
        </div>
      </div>

      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <SiteShell nav>
          <Navbar />
        </SiteShell>
      </div>

      <Hero />

      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <SiteShell>
          <ExploreProducts />
        </SiteShell>
      </div>

      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <SiteShell>
          <FeaturedSection />
        </SiteShell>
      </div>

      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <SiteShell>
          <ProductRow1 />
        </SiteShell>
      </div>

      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <SiteShell>
          <ProductRow2 />
        </SiteShell>
      </div>

      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <SiteShell>
          <ProductRow3 />
        </SiteShell>
      </div>

      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <Footer />
      </div>

      {/* <ChatWidget /> */}
    </>
  );
}
