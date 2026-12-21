import { Suspense } from "react";
import { AuthForm } from "@/components/accounts/auth-form";
export const metadata = { title: "Crear cuenta" };
export default function Page() { return <Suspense><AuthForm mode="register" /></Suspense>; }
