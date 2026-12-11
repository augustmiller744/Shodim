import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/shodim/login-form";
import { AppIcon, Brand } from "@/components/shodim/app-icons";
import { currentUser, homeForRole } from "@/lib/shodim-auth";

export default async function LoginPage() {
  const user = await currentUser();
  if (user) redirect(homeForRole(user.role));
  return (
    <main className="shodim-shell form-screen">
      <header className="brand-bar"><Brand /><Link className="back-link" href="/"><AppIcon name="back" size={16} />К афише</Link></header>
      <h1>Войти в «Сходим»</h1>
      <LoginForm />
    </main>
  );
}
