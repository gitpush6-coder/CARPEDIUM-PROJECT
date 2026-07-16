import WishlistPage from "@/components/website/wishlist/Wishlist";

export default function WishlistRoute() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <main style={{ flex: 1 }}>
        <WishlistPage />
      </main>
    </div>
  );
}
