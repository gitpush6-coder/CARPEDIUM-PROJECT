import ForgotPassword from "@/components/website/account/ForgotPassword";

export default function ForgotPasswordPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <main style={{ flex: 1 }}>
        <ForgotPassword />
      </main>
    </div>
  );
}
