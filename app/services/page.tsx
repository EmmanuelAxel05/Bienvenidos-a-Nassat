"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle, ChevronRight, Star } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { onValueRT, getOnceRT } from "@/lib/utilsRT";

interface Servicio {
  id: string;
  titulo: string;
  descripcionBreve: string;
  imagen: string;
  descripcionCompleta: string;
}

interface Testimonio {
  id: string;
  nombre: string;
  cargo?: string;
  comentario?: string;
  calificacion?: number;
  imagenEmprendedor?: string;
}

export default function ServicesPage() {
  // Estados para gestionar servicios, modal y testimonios
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [selected, setSelected] = useState<Servicio | null>(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [testimonios, setTestimonios] = useState<Testimonio[]>([]);

  // 1) Suscribirse en tiempo real a `/servicios`
  useEffect(() => {
    const unsubscribe = onValueRT("servicios", (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr: Servicio[] = Object.entries(data).map(([key, val]) => ({
          id: key,
          titulo: (val as any).titulo || "",
          descripcionBreve: (val as any).descripcionBreve || "",
          imagen: (val as any).imagen || "",
          descripcionCompleta: (val as any).descripcionCompleta || "",
        }));
        setServicios(arr);
      } else {
        setServicios([]);
      }
      setCargando(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // 2) Abrir modal y cargar testimonios de un servicio específico
  const abrirModal = async (serv: Servicio) => {
    setSelected(serv);
    setModalAbierto(true);

    const path = `servicios/${serv.id}/testimonios`;
    const data = await getOnceRT(path);
    if (data) {
      const arr: Testimonio[] = Object.entries(data).map(([key, val]) => ({
        id: key,
        nombre: (val as any).nombre || "",
        cargo: (val as any).cargo || "",
        comentario: (val as any).comentario || "",
        calificacion: (val as any).calificacion || 0,
        imagenEmprendedor: (val as any).imagenEmprendedor || "",
      }));
      setTestimonios(arr);
    } else {
      setTestimonios([]);
    }
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setSelected(null);
    setTestimonios([]);
  };

return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="relative h-[300px] sm:h-[400px] w-full overflow-hidden">
        <div className="absolute inset-0 bg-black/60 z-10" />
        <Image
          src="/images/servicios.png"
          alt="Construction services"
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="relative z-20 container mx-auto px-4 h-full flex flex-col justify-center items-center text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3 md:mb-4">
            Nuestros Servicios
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-white/90 max-w-xl sm:max-w-2xl">
            Ofrecemos diferentes servicios para el interés que tenga el cliente.
          </p>
        </div>
      </section>

      {/* Services Overview */}
      <section className="py-12 md:py-20 bg-white dark:bg-[#111827]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10 md:mb-16 max-w-3xl mx-auto">
            <div className="inline-block px-4 py-2 bg-emerald-50 text-emerald-800 rounded-full text-sm font-medium mb-3 md:mb-4">
              ¿Qué ofrecemos?
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 md:mb-6 text-emerald-900 dark:text-white">
              Seguridad integral
            </h2>
            <p className="text-base md:text-lg text-emerald-800 dark:text-emerald-200">
              Desde el concepto hasta la seguridad, brindamos servicios integrales
              para hacer realidad su visión con precisión y excelencia.
            </p>
          </div>

          {cargando ? (
            <p className="text-emerald-600 dark:text-emerald-300 text-center">
              Cargando servicios…
            </p>
          ) : servicios.length === 0 ? (
            <p className="text-emerald-600 dark:text-emerald-300 text-center">
              No hay servicios registrados.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10 max-w-6xl mx-auto">
              {servicios.map((serv) => (
                <div
                  key={serv.id}
                  className="bg-emerald-50 dark:bg-emerald-900 rounded-2xl overflow-hidden shadow-lg hover:shadow-emerald-700/30 transition-shadow flex flex-col border-0"
                >
                  <div className="relative h-48 md:h-56 overflow-hidden">
                    {serv.imagen ? (
                      <Image
                        src={serv.imagen}
                        alt={serv.titulo}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="bg-emerald-100 dark:bg-emerald-800 w-full h-full" />
                    )}
                  </div>
                  <div className="p-6 md:p-8 flex flex-col flex-1">
                    <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4 text-emerald-900 dark:text-white">
                      {serv.titulo}
                    </h3>
                    <p className="text-emerald-950 dark:text-emerald-100 mb-5 md:mb-6 text-sm sm:text-base line-clamp-3">
                      {serv.descripcionBreve}
                    </p>
                    <button
                      onClick={() => abrirModal(serv)}
                      className="inline-flex items-center px-4 py-2 rounded-md transition shadow-lg bg-gradient-to-r from-emerald-600 via-emerald-400 to-emerald-600 text-white font-semibold hover:brightness-110 focus:ring-2 focus:ring-emerald-700 mt-auto"
                      style={{ filter: "drop-shadow(0 1px 4px #0f766e88)" }}
                    >
                      Leer más
                      <ChevronRight className="ml-2 h-4 w-4 text-emerald-200" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* --- Resto de las secciones permanece igual, solo cambié la overview de cards --- */}
      {/* Why Choose Us */}
      <section className="py-12 md:py-20 bg-white dark:bg-[#111827]">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center max-w-6xl mx-auto">
            <div className="relative h-[300px] sm:h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-xl order-2 md:order-1">
              <Image
                src="/images/graficas.jpg"
                alt="Construction quality"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
            <div className="order-1 md:order-2">
              <div className="inline-block px-4 py-2 bg-emerald-50 text-emerald-800 rounded-full text-sm font-medium mb-3 md:mb-4">
                ¿Por qué escogernos?
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 md:mb-6">
                La Diferencia de NASSAT
              </h2>
              <p className="text-base md:text-lg text-emerald-800 dark:text-emerald-200 mb-5 md:mb-8">
                Al elegir NASSAT, elige un socio comprometido con la excelencia, la
                innovación y su completa satisfacción.
              </p>
              <div className="space-y-4 md:space-y-6">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start">
                    <CheckCircle className="h-5 w-5 md:h-6 md:w-6 text-emerald-600 mr-2 md:mr-3 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-base md:text-lg">
                        {benefit.title}
                      </h3>
                      <p className="text-emerald-900 dark:text-emerald-100 text-sm sm:text-base">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20 bg-emerald-800 text-white">
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6">
            ¿Listo para Unirte a Nosotros?
          </h2>
          <p className="text-emerald-100 text-sm sm:text-base md:text-lg max-w-xl md:max-w-2xl mx-auto mb-6 md:mb-10">
            Contáctenos hoy para discutir las necesidades y descubrir cómo NASSAT puede
            hacer realidad su visión.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Link href="/contact">
              <Button
                size="lg"
                className="bg-gradient-to-r from-emerald-700 via-emerald-500 to-emerald-700 text-white font-medium px-6 md:px-8 w-full sm:w-auto shadow-lg hover:brightness-110"
              >
                Contáctanos
                <ArrowRight className="ml-2 h-4 w-4 text-emerald-200" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Modal emergente para mostrar detalles del servicio */}
      {/* ...El modal se queda igual... */}
      {modalAbierto && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.22 }}
            className="relative bg-emerald-50 dark:bg-emerald-900 rounded-3xl overflow-hidden w-full max-w-3xl shadow-2xl flex flex-col"
            style={{ maxHeight: '90vh' }}
          >
            {/* X para cerrar */}
            <button
              onClick={cerrarModal}
              className="absolute top-4 right-4 z-10 bg-white dark:bg-emerald-800 rounded-full p-2 shadow hover:bg-emerald-100 dark:hover:bg-emerald-700 transition"
              aria-label="Cerrar"
              tabIndex={0}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18" stroke="#059669" strokeWidth="2" strokeLinecap="round"/>
                <path d="M6 6L18 18" stroke="#059669" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
            {/* Imagen de servicio */}
            <div className="relative w-full h-56 md:h-72 bg-white dark:bg-emerald-950 flex-shrink-0">
              {selected.imagen ? (
                <Image
                  src={selected.imagen}
                  alt={selected.titulo}
                  fill
                  className="object-contain rounded-t-3xl"
                  style={{ maxHeight: "24rem", width: "100%" }}
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : (
                <div className="bg-emerald-100 dark:bg-emerald-800 w-full h-full rounded-t-3xl" />
              )}
            </div>
            {/* Info principal */}
            <div className="p-6 md:p-8 flex-1 flex flex-col overflow-y-auto" style={{ maxHeight: "65vh" }}>
              <h3 className="text-3xl font-bold text-emerald-900 dark:text-white mb-3">
                {selected.titulo}
              </h3>
              <p className="text-lg text-emerald-800 dark:text-emerald-100 whitespace-pre-wrap mb-6">
                {selected.descripcionCompleta || "Sin descripción adicional."}
              </p>
              <h4 className="text-xl font-semibold text-emerald-700 dark:text-emerald-200 mb-3">
                Testimonios
              </h4>
              {/* Testimonios */}
              {testimonios.length === 0 ? (
                <p className="text-emerald-600 dark:text-emerald-200">
                  No hay testimonios para este servicio.
                </p>
              ) : (
                <ul className="space-y-4">
                  {testimonios.map((t) => (
                    <li
                      key={t.id}
                      className="bg-emerald-100 dark:bg-emerald-800 rounded-xl p-4 flex items-start gap-4"
                    >
                      {t.imagenEmprendedor ? (
                        <div className="h-12 w-12 relative rounded-full overflow-hidden flex-shrink-0">
                          <Image
                            src={t.imagenEmprendedor}
                            alt={t.nombre}
                            fill
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="h-12 w-12 bg-emerald-200 dark:bg-emerald-700 rounded-full flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between flex-wrap">
                          <span className="font-semibold text-emerald-900 dark:text-white">
                            {t.nombre}
                            {t.cargo && (
                              <span className="text-sm text-emerald-700 dark:text-emerald-200 ml-2">
                                ({t.cargo})
                              </span>
                            )}
                          </span>
                          {/* Estrellas */}
                          <div className="flex items-center space-x-0.5 ml-auto">
                            {Array.from({ length: 5 }, (_, n) => (
                              <Star
                                key={n}
                                className={`h-5 w-5 ${
                                  t.calificacion && n < Number(t.calificacion)
                                    ? "text-emerald-500"
                                    : "text-emerald-300 dark:text-emerald-700"
                                }`}
                                fill={
                                  t.calificacion && n < Number(t.calificacion)
                                    ? "currentColor"
                                    : "none"
                                }
                                stroke="currentColor"
                              />
                            ))}
                          </div>
                        </div>
                        {t.comentario && (
                          <p className="text-emerald-900 dark:text-emerald-200 mt-1 whitespace-pre-wrap">
                            {t.comentario}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// Beneficios tamaño fijo
const benefits = [
  {
    title: "Equipo Experto",
    description:
      "Nuestro equipo cuenta con décadas de experiencia combinada en todos los aspectos de la construcción y el diseño.",
  },
  {
    title: "Comunicación Transparente",
    description:
      "Las actualizaciones periódicas y la comunicación abierta le mantienen informado durante todo el proyecto.",
  },
  {
    title: "Entrega a Tiempo",
    description:
      "Nos enorgullecemos de cumplir con los plazos y entregar los proyectos según lo prometido.",
  },
  {
    title: "Competitivos",
    description:
      "Precios justos y transparentes, sin costos ocultos ni sorpresas.",
  },
];
