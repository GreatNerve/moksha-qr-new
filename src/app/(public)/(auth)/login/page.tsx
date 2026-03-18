import LoginForm from "@/components/auth/LoginForm";
import Loader from "@/components/profile/Loader";
import { Suspense } from "react";

export default function Login() {
  return (
    <Suspense fallback={<Loader />}>
      <LoginForm />
    </Suspense>
  );
}
