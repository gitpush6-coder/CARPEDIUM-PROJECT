import ShoppingBagPage from "@/components/website/shopping-bag/ShoppingBag";

export default function ShoppingBagRoute() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <main style={{ flex: 1 }}>
        <ShoppingBagPage />
      </main>
    </div>
  );
}
