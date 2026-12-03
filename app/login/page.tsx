import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/shodim/login-form";
import { currentUser, homeForRole } from "@/lib/shodim-auth";

export default async function LoginPage() {
  const user = await currentUser();
  if (user) redirect(homeForRole(user.role));
  return (
    <main className="shodim-shell form-screen">
      <Link className="form-back" href="/">← К афише</Link>
      <h1>Войти в «Сходим»</h1>
      <LoginForm />
    </main>
  );
}
