"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Building, FileText, Users, Newspaper,
  MessagesSquare, PhoneCall, Settings
} from "lucide-react";

// Imagen hero principal
const HERO_IMG = "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Fverde.gif?alt=media&token=add86bf8-556d-4456-8663-49dab250af8e";
const GIF_CARDS = "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Foscuro.avif?alt=media&token=b49e4dcf-d3db-4fb6-ab1d-6fdcb1122f85";

const ADMIN_TOKEN = "AQL!T.I-udgyvuV-BL";

export default function AdminPage() {
  const router = useRouter();

  useEffect(() => {
    const tokenGuardado = localStorage.getItem("adminToken");
    if (tokenGuardado !== ADMIN_TOKEN) {
      router.push("/login");
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    router.push("/login");
  };

  const cards = [
    { ruta: "/admin/institucional", texto: "Editar Información Institucional", icon: Users },
    { ruta: "/admin/servicios", texto: "Gestionar Servicios", icon: Settings },
    { ruta: "/admin/novedades", texto: "Gestionar Novedades", icon: FileText },
    { ruta: "/admin/nom", texto: "Gestionar NOM", icon: Newspaper },
    { ruta: "/admin/about", texto: "Acerca de Nosotros", icon: Building },
    { ruta: "/admin/testimonios", texto: "Testimonios", icon: MessagesSquare },
    { ruta: "/admin/contacto", texto: "Contacto", icon: PhoneCall },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-emerald-950 transition-all">
      {/* HERO */}
      <section className="relative w-full flex items-center justify-center min-h-[410px] md:min-h-[540px] overflow-hidden">
        {/* Fondo hero */}
        <img
          src={HERO_IMG}
          alt="Fondo Empresa"
          className="absolute inset-0 w-full h-full object-cover z-0"
        />
        {/* Card Glass */}
        <div className="relative z-50 w-full flex justify-center">
          <div className="backdrop-blur-lg bg-white/15 border border-white/15 shadow-2xl px-2 py-4 md:py-16 flex flex-col items-center rounded-3xl max-w-2xl w-[90vw]">
            <h2
              className="font-extrabold text-center drop-shadow-xl mb-2 tracking-tight"
              style={{
                fontSize: "clamp(3rem, 9vw, 7rem)",
                lineHeight: "1.05",
                letterSpacing: "-.035em",
                color: "#059669", // Esmeralda 600
                fontFamily: "'Montserrat', 'Poppins', 'Segoe UI', Arial, sans-serif",
                textShadow: "0 8px 30px #05966955, 0 4px 30px #0004"
              }}
            >
              NASSAT
            </h2>
            <h1
              className="font-bold text-emerald-800 dark:text-white text-center drop-shadow-md mb-3"
              style={{
                fontSize: "clamp(1.8rem, 4.8vw, 3.1rem)",
                letterSpacing: "-.01em",
                fontFamily: "'Montserrat', 'Poppins', 'Segoe UI', Arial, sans-serif",
              }}
            >
              Panel de Administración
            </h1>
            <p className="text-lg sm:text-xl text-emerald-50 text-center mb-8 max-w-2xl">
              Bienvenido, administrador.<br />
              Desde aquí puedes gestionar cada módulo del sistema.
            </p>
            <button
              onClick={handleLogout}
              className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold py-3 px-8 rounded-lg shadow-2xl hover:shadow-emerald-700/70 transition-transform transform hover:scale-105 text-lg"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </section>
      <br /><br /><br />

      {/* CARDS - GIF Fondo */}
      <section
        className="flex-1 w-full relative py-16 px-4 sm:px-6 lg:px-8"
        style={{
          backgroundImage: `url('${GIF_CARDS}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="absolute inset-0 bg-emerald-950/85 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {cards.map(({ ruta, texto, icon: Icon }) => (
              <button
                key={ruta}
                onClick={() => router.push(ruta)}
                className="rounded-2xl p-8 text-emerald-900 bg-gradient-to-tr from-emerald-100 via-white to-emerald-50 font-semibold text-center text-lg shadow-lg hover:bg-emerald-600/90 hover:text-white hover:shadow-emerald-400/80 transition-all duration-300 hover:scale-105"
              >
                <div className="flex flex-col items-center gap-4">
                  <Icon className="w-12 h-12 text-emerald-600 group-hover:text-white transition" />
                  <h3 className="text-xl font-bold leading-snug" style={{
                    fontFamily: "'Montserrat', 'Poppins', 'Segoe UI', Arial, sans-serif",
                    color: "#065f46"
                  }}>
                    {texto}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
      <br /><br /><br />
    </div>
  );
}
