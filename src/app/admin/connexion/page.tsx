"use client";

import { useActionState } from "react";
import { login } from "@/lib/admin-actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-100 px-4">
      <form action={action} className="w-full max-w-sm space-y-4 rounded-xl bg-white p-8 shadow-sm ring-1 ring-stone-200">
        <h1 className="font-serif text-2xl">Administration</h1>
        <div>
          <label htmlFor="password" className="label">Mot de passe</label>
          <input id="password" name="password" type="password" required autoFocus className="input" />
        </div>
        {state.error && <p className="text-sm text-rose-700">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>{pending ? "Connexion…" : "Se connecter"}</button>
      </form>
    </div>
  );
}
