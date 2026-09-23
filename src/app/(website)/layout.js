import Header from "@/components/website/layout/Header";
import Footer from "@/components/website/layout/Footer";

export default function WebsiteLayout({ children }) {
  return (
    <>
      <Header />
      <div>{children}</div>
      <Footer />
    </>
  );
}
