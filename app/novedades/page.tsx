"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { onValueRT } from "@/lib/utilsRT";

interface Novedad {
  id: string;
  titulo: string;
  contenido: string;
  fecha: string;
  imagen?: string;
  link?: string;
}

export default function NovedadesPage() {
  const [novedades, setNovedades] = useState<Novedad[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const unsubscribe = onValueRT("novedades", (snapshot) => {
      const dataObj = snapshot.val();
      if (!dataObj) {
        setNovedades([]);
        setCargando(false);
        return;
      }
      const arr: Novedad[] = Object.entries(dataObj).map(([key, val]) => ({
        id: key,
        titulo: (val as any).titulo || "",
        contenido: (val as any).contenido || "",
        fecha: (val as any).fecha || "",
        imagen: (val as any).imagen || "",
        link: (val as any).link || "",
      }));
      arr.sort((a, b) => {
        const fa = new Date(a.fecha).getTime();
        const fb = new Date(b.fecha).getTime();
        return fb - fa;
      });
      setNovedades(arr);
      setCargando(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <section className="py-0 bg-white dark:bg-gray-900">
      <div className="flex min-h-screen flex-col">
        {/* Hero Section */}
        <section className="relative h-[300px] sm:h-[400px] w-full overflow-hidden">
          <div className="absolute inset-0 bg-black/60 z-10" />
          <Image
            src="/images/novedades.png"
            alt="Catálogo NOM"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="relative z-20 container mx-auto px-4 h-full flex flex-col justify-center items-center text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3 md:mb-4">
              Novedades y Noticias
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-white/90 max-w-xl sm:max-w-2xl">
              Revisa nuestros avisos y mantente enterado de las ultimas novedades que tenemos en esta casa empresarial
            </p>
          </div>
        </section>
        <br /><br />

        {/* ——— Encabezado ——— */}
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <div className="inline-block px-4 py-2 bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300 rounded-full text-sm font-medium mb-4">
            Noticias y Avisos
          </div>
          <h2 className="text-4xl font-bold mb-6 text-emerald-900 dark:text-white">
            Últimas Novedades
          </h2>
          <p className="text-emerald-800 dark:text-emerald-200 text-lg">
            Mantente informado con las últimas actualizaciones normativas, capacitaciones y novedades importantes sobre seguridad laboral.
          </p>
        </div>

        {/* ——— Estado de carga y listado ——— */}
        {cargando ? (
          <p className="text-center text-emerald-700 dark:text-emerald-300">Cargando novedades…</p>
        ) : novedades.length === 0 ? (
          <p className="text-center text-emerald-700 dark:text-emerald-300">No hay novedades por el momento.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10 max-w-6xl mx-auto">
            {novedades.map((item) => (
              <div
                key={item.id}
                className="bg-emerald-50 dark:bg-emerald-900 p-6 rounded-2xl shadow-lg hover:shadow-emerald-800/30 transition-shadow flex flex-col border-0"
              >
                {/* Fecha */}
                <p className="text-sm text-emerald-700 dark:text-emerald-300 mb-2">
                  {item.fecha
                    ? new Date(item.fecha).toLocaleDateString("es-MX", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : ""}
                </p>
                {/* Título */}
                <h3 className="text-xl font-semibold text-emerald-900 dark:text-white mb-2">
                  {item.titulo}
                </h3>
                {/* Imagen */}
                {item.imagen ? (
                  <div className="relative h-40 w-full mb-4 rounded-lg overflow-hidden">
                    <Image
                      src={item.imagen}
                      alt={item.titulo}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                ) : null}
                {/* Contenido */}
                <p className="text-emerald-950 dark:text-emerald-100 mb-4 text-sm sm:text-base line-clamp-3">
                  {item.contenido}
                </p>
                {/* Botón “Leer más” si existe link */}
                {item.link ? (
                  <Link href={item.link}>
                    <button
                      className="inline-flex items-center px-4 py-2 rounded-md transition shadow-lg bg-gradient-to-r from-emerald-600 via-emerald-400 to-emerald-600 text-white font-semibold hover:brightness-110 focus:ring-2 focus:ring-emerald-700 mt-auto"
                      style={{ filter: "drop-shadow(0 1px 4px #0f766e88)" }}
                    >
                      Leer más
                    </button>
                  </Link>
                ) : null}
              </div>
            ))}
          </div>
        )}
        <br /><br /> <br /><br /><br />
      </div>
    </section>
  );
}
