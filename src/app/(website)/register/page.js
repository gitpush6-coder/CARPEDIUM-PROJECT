import RegisterForm from "@/components/website/account/RegisterForm";

export default function RegisterPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <main style={{ flex: 1 }}>
        <RegisterForm />
      </main>
    </div>
  );
}
