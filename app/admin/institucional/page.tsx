"use client";

import React, { useEffect, useState, FormEvent, useRef } from "react";
import { useRouter } from "next/navigation";
import { getOnceRT, updateRT, setRT } from "@/lib/utilsRT";
import { Button } from "@/components/ui/button";

interface InstitucionalData {
  personal: string;
  mision: string;
  vision: string;
  giro: string;
  politicaCalidad: string;
  metodoTrabajo: string;
  politicaConfidencialidad: string;
  compromiso: string;
}

type ErrorFields = Partial<Record<keyof InstitucionalData, string>>;

// Keyframes para el parpadeo
const ParpadeoEstilo = () => (
  <style>{`
    @keyframes slow-pulse {
      0% { filter: brightness(1);}
      50% { filter: brightness(1.5);}
      100% { filter: brightness(1);}
    }
    .parpadeo-hover:hover {
      animation: slow-pulse 1.5s infinite;
    }
    .shake {
      animation: shake 0.18s linear 1;
    }
    @keyframes shake {
      10%, 90% { transform: translateX(-2px); }
      20%, 80% { transform: translateX(4px); }
      30%, 50%, 70% { transform: translateX(-6px); }
      40%, 60% { transform: translateX(6px); }
    }
  `}</style>
);

export default function InstitucionalAdminPage() {
  const router = useRouter();
  const PATH = "institucional";
  const ID = "principal";

  const [cargando, setCargando] = useState(true);
  const [existeDoc, setExisteDoc] = useState(false);
  const [campos, setCampos] = useState<InstitucionalData>({
    personal: "",
    mision: "",
    vision: "",
    giro: "",
    politicaCalidad: "",
    metodoTrabajo: "",
    politicaConfidencialidad: "",
    compromiso: "",
  });
  const [errores, setErrores] = useState<ErrorFields>({});
  const [formValid, setFormValid] = useState(false);
  const firstInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Hero animado verde
  const HERO_IMG =
    "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Fverde.gif?alt=media&token=add86bf8-556d-4456-8663-49dab250af8e";
  // Fondo de la página (puedes conservar tu gif de fondo si quieres)
  const fondoGifUrl =
    "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Foscuro.avif?alt=media&token=b49e4dcf-d3db-4fb6-ab1d-6fdcb1122f85";

  // Ajuste de altura del textarea
  const ajustarAltura = (id: string) => {
    const el = document.getElementById(id) as HTMLTextAreaElement | null;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const doc = await getOnceRT(`${PATH}/${ID}`);
        if (doc) {
          setCampos((prev) => ({ ...prev, ...doc }));
          setExisteDoc(true);
        }
      } catch (err) {
        console.error("Error al leer información:", err);
      } finally {
        setCargando(false);
        setTimeout(() => {
          Object.keys(campos).forEach((k) => ajustarAltura(k));
        }, 300);
      }
    })();
  }, []);

  useEffect(() => {
    if (firstInputRef.current) firstInputRef.current.focus();
  }, [cargando]);

  const validarCampo = (id: keyof InstitucionalData, value: string): string => {
    if (!value.trim()) return "Este campo es obligatorio";
    if (value.length < 8) return "Debe contener al menos 8 caracteres";
    return "";
  };

  useEffect(() => {
    const nuevosErrores: ErrorFields = {};
    (Object.keys(campos) as (keyof InstitucionalData)[]).forEach((id) => {
      const error = validarCampo(id, campos[id]);
      if (error) nuevosErrores[id] = error;
    });
    setErrores(nuevosErrores);
    setFormValid(Object.keys(nuevosErrores).length === 0);
  }, [campos]);

  const handleChange = (id: keyof InstitucionalData, value: string) => {
    setCampos((prev) => ({ ...prev, [id]: value }));
    ajustarAltura(id);
  };

  const handleBlur = (id: keyof InstitucionalData) => {
    setErrores((prev) => ({ ...prev, [id]: validarCampo(id, campos[id]) }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nuevosErrores: ErrorFields = {};
    (Object.keys(campos) as (keyof InstitucionalData)[]).forEach((id) => {
      const error = validarCampo(id, campos[id]);
      if (error) nuevosErrores[id] = error;
    });
    setErrores(nuevosErrores);

    if (Object.keys(nuevosErrores).length > 0) {
      (Object.keys(nuevosErrores) as (keyof InstitucionalData)[]).forEach(
        (id) => {
          const el = document.getElementById(id);
          if (el) {
            el.classList.remove("shake");
            void el.offsetWidth;
            el.classList.add("shake");
          }
        }
      );
      return;
    }

    try {
      if (existeDoc) {
        await updateRT(`${PATH}/${ID}`, campos);
        alert("Información actualizada.");
      } else {
        await setRT(`${PATH}/${ID}`, campos);
        alert("Información creada.");
        setExisteDoc(true);
      }
    } catch (err) {
      console.error("Error al guardar:", err);
      alert("Error al guardar. Ver consola.");
    }
  };

  const ayudas: Record<keyof InstitucionalData, string> = {
    personal: "Ejemplo: Equipo con experiencia en consultoría ambiental y de seguridad.",
    mision: "Ejemplo: Proveer servicios confiables y responsables para nuestros clientes.",
    vision: "Ejemplo: Ser referentes en la industria de servicios integrales.",
    giro: "Ejemplo: Asesoría, inspección, verificación, estudios, diseño, etc.",
    politicaCalidad: "Describe tu política de calidad aquí.",
    metodoTrabajo: "Explica brevemente el método de trabajo.",
    politicaConfidencialidad: "Describe cómo manejan la confidencialidad y la protección de datos.",
    compromiso: "Ejemplo: Compromiso con la mejora continua y la satisfacción del cliente.",
  };

  return (
    <>
      <ParpadeoEstilo />
      <div
        className="min-h-screen relative bg-cover bg-center py-0 font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif'] transition-all"
        style={{ backgroundImage: `url(${fondoGifUrl})` }}
      >
        {/* Overlay esmeralda */}
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/90 via-emerald-800/60 to-emerald-900/90 z-10" />

        {/* HERO SECTION */}
        <section className="relative w-full flex items-center justify-center min-h-[310px] md:min-h-[390px] overflow-hidden mb-10">
          {/* Fondo hero animado */}
          <img
            src={HERO_IMG}
            alt="Hero"
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
          {/* Overlay negro para glass */}
          <div className="absolute inset-0 bg-black/60 z-10" />
          {/* Card Glass Hero */}
          <div className="relative z-20 w-full flex justify-center">
            <div className="backdrop-blur-lg shadow-2xl px-2 py-7 md:py-12 flex flex-col items-center w-[90vw]">
              <h1
                className="font-extrabold text-center drop-shadow-xl mb-3 tracking-tight"
                style={{
                  fontSize: "clamp(2.2rem, 6vw, 4.1rem)",
                  lineHeight: "1.08",
                  letterSpacing: "-.02em",
                  color: "#059669",
                  fontFamily: "'Montserrat','Poppins','Segoe UI',Arial,sans-serif",
                  textShadow: "0 8px 30px #05966944, 0 4px 30px #0006",
                }}
              >
                Información Institucional
              </h1>
              <button
                onClick={() => router.push("/admin")}
                className="inline-block px-6 py-3 bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 text-white font-bold rounded-lg shadow-lg hover:shadow-emerald-700/70 parpadeo-hover transition-all text-lg mt-1"
              >
                ← Volver al Panel de Administración
              </button>
            </div>
          </div>
        </section>

        {/* FORMULARIO */}
        <div className="relative z-20 container mx-auto px-4 sm:px-6 lg:px-8 text-white">
          {cargando ? (
            <p className="text-lg text-center">Cargando datos…</p>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {(
                [
                  { id: "personal", label: "Personal", placeholder: "¿Quiénes somos?" },
                  { id: "mision", label: "Misión", placeholder: "Nuestra misión" },
                  { id: "vision", label: "Visión", placeholder: "Nuestra visión" },
                  { id: "giro", label: "Giro", placeholder: "¿A qué nos dedicamos?" },
                  { id: "politicaCalidad", label: "Política de Calidad", placeholder: "Política de calidad" },
                  { id: "metodoTrabajo", label: "Método de Trabajo", placeholder: "¿Cómo trabajamos?" },
                  { id: "politicaConfidencialidad", label: "Política de Confidencialidad", placeholder: "Uso de información" },
                  { id: "compromiso", label: "Compromiso", placeholder: "Nuestro compromiso" },
                ] as const
              ).map(({ id, label, placeholder }, idx) => (
                <div
                  key={id}
                  className={`bg-white/90 dark:bg-emerald-900/90 rounded-2xl p-6 shadow-xl border-2 transition-all hover:shadow-2xl
                    ${errores[id] ? "border-red-600" : campos[id] && !errores[id] ? "border-emerald-600" : "border-emerald-300"}
                  `}
                >
                  <label htmlFor={id}
                    className="block text-xl font-bold text-emerald-800 dark:text-emerald-200 mb-3 font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif']"
                  >
                    {label}
                  </label>
                  <textarea
                    id={id}
                    ref={idx === 0 ? firstInputRef : undefined}
                    rows={1}
                    value={campos[id]}
                    onChange={e => handleChange(id, e.target.value)}
                    onBlur={() => handleBlur(id)}
                    placeholder={placeholder}
                    className={`
                      w-full resize-none px-4 py-3 rounded-lg border-2 bg-emerald-50 dark:bg-emerald-950
                      text-emerald-900 dark:text-white focus:outline-none focus:ring-2 transition-all
                      ${errores[id] ? "border-red-600 focus:ring-red-500" : campos[id] && !errores[id] ? "border-emerald-600 focus:ring-emerald-400" : "border-emerald-300 focus:ring-emerald-300"}
                      font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif']
                    `}
                    aria-invalid={!!errores[id]}
                    aria-describedby={`${id}-ayuda`}
                  />
                  <small
                    id={`${id}-ayuda`}
                    className={`block mt-1 text-xs ${errores[id] ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}
                  >
                    {errores[id] ? errores[id] : ayudas[id]}
                  </small>
                </div>
              ))}

              <div className="md:col-span-2 flex items-center mt-4">
                <Button
                  type="submit"
                  className={`
                    bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 hover:from-emerald-700 hover:to-emerald-800
                    text-white font-semibold px-10 py-4 rounded-xl shadow-lg hover:shadow-emerald-800/70 parpadeo-hover transition-all text-lg flex
                    ${!formValid ? "opacity-50 cursor-not-allowed" : ""}
                  `}
                  disabled={!formValid}
                >
                  Guardar Cambios
                </Button>
                <br /><br /><br />
              </div>
            </form>
          )}
        </div>
        <br /><br /><br />
      </div>
    </>
  );
}
