"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react"; // Ícono opcional

const ADMIN_TOKEN = "AQL!T.I-udgyvuV-BL";

export default function LoginPage() {
  const router = useRouter();
  const [tokenInput, setTokenInput] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (tokenInput.trim() === ADMIN_TOKEN) {
      localStorage.setItem("adminToken", tokenInput.trim());
      router.push("/admin"); 
    } else {
      alert("Token incorrecto.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-emerald-100 via-emerald-50 to-white dark:from-emerald-950 dark:via-emerald-900 dark:to-gray-950 px-4">
      <br /><br /><br /><br /><br /><br />
      <div className="w-full max-w-md bg-emerald-50 dark:bg-emerald-900 rounded-2xl shadow-lg hover:shadow-emerald-700/30 transition-shadow p-8">
        <h1 className="text-2xl md:text-3xl font-bold text-emerald-900 dark:text-white mb-6 text-center">
          Iniciar Sesión Admin
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="tokenInput"
              className="block text-sm font-medium text-emerald-700 dark:text-emerald-200 mb-2"
            >
              Token de administrador
            </label>
            <input
              type="password"
              id="tokenInput"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              required
              className="w-full px-4 py-3 border border-emerald-300 dark:border-emerald-700 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-100 placeholder:text-emerald-400 dark:placeholder:text-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
              placeholder="Ingresa tu token"
              autoComplete="off"
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-emerald-700 text-white font-semibold py-3 shadow-md hover:brightness-110 flex items-center justify-center gap-2 transition"
          >
            <LogIn className="h-5 w-5 text-emerald-200" />
            Ingresar
          </Button>
        </form>
      </div>
      <br /><br /><br /><br /><br /><br />
    </div>
  );
}
