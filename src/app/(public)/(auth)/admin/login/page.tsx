import LoginForm from "@/components/auth/LoginForm";
import { Suspense } from "react";

export default function Login() {
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-screen items-center justify-center"
          style={{ background: "#110b06" }}
        >
          <p
            className="font-rumble-brave text-[10px] tracking-[0.35em] uppercase"
            style={{ color: "rgba(253,248,205,0.35)" }}
          >
            Loading...
          </p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}