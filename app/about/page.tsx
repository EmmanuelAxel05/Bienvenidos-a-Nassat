"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle,
  Award,
  Target,
  Eye,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { onValueRT } from "@/lib/utilsRT";

interface Historia {
  tituloHistoria: string;
  textoHistoria: string;
  imagenHistoria?: string;
}
interface Valor {
  id: string;
  titulo: string;
  descripcionBreve: string;
}
interface EquipoMiembro {
  id: string;
  nombre: string;
  cargo: string;
  descripcion: string;
  imagen: string;
}

export default function AboutPage() {
  // 1) Estado “Historia”
  const [historia, setHistoria] = useState<Historia | null>(null);
  // 2) Estado “Valores”
  const [valores, setValores] = useState<Valor[]>([]);
  // 3) Estado “Equipo”
  const [equipo, setEquipo] = useState<EquipoMiembro[]>([]);
  // 4) Cargando general
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let unsubHistoria: () => void;
    let unsubValores: () => void;
    let unsubEquipo: () => void;

    // Suscribir a “/acerca/historiaUnica”
    unsubHistoria = onValueRT("acerca/historiaUnica", (snap) => {
      const data = snap.val();
      if (data) {
        setHistoria({
          tituloHistoria: (data as any).tituloHistoria || "",
          textoHistoria: (data as any).textoHistoria || "",
          imagenHistoria: (data as any).imagenHistoria || "/placeholder-historia.jpg",
        });
      } else {
        setHistoria(null);
      }
    });

    // Suscribir a “/valores”
    unsubValores = onValueRT("valores", (snap) => {
      const obj = snap.val();
      if (!obj) {
        setValores([]);
      } else {
        const arr: Valor[] = Object.entries(obj).map(([key, v]) => ({
          id: key,
          titulo: (v as any).titulo || "",
          descripcionBreve: (v as any).descripcionBreve || "",
        }));
        setValores(arr);
      }
    });

    // Suscribir a “/equipo”
    unsubEquipo = onValueRT("equipo", (snap) => {
      const obj = snap.val();
      if (!obj) {
        setEquipo([]);
      } else {
        const arr: EquipoMiembro[] = Object.entries(obj).map(([key, m]) => ({
          id: key,
          nombre: (m as any).nombre || "",
          cargo: (m as any).cargo || "",
          descripcion: (m as any).descripcion || "",
          imagen: (m as any).imagen || "/placeholder-equipo.jpg",
        }));
        setEquipo(arr);
      }
      setCargando(false);
    });

    return () => {
      unsubHistoria();
      unsubValores();
      unsubEquipo();
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="relative h-[400px] w-full overflow-hidden">
        <div className="absolute inset-0 bg-black/60 z-10" />
        <Image
          src="/images/about.png"
          alt="Construction team"
          fill
          className="object-cover"
          priority
        />
        <div className="relative z-20 container mx-auto px-4 h-full flex flex-col justify-center items-center text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Acerca de Nosotros
          </h1>
          <p className="text-xl text-white/90 max-w-2xl">
            Somos una empresa comprometida con la excelencia en seguridad y salud en
            el trabajo, dedicada a brindar soluciones integrales que aseguren el
            cumplimiento normativo y la protección del recurso humano.
          </p>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <div className="inline-block px-4 py-2 bg-emerald-50 text-emerald-800 rounded-full text-sm font-medium mb-4">
              Nuestro Propósito
            </div>
            <h2 className="text-4xl font-bold mb-6 text-emerald-900 dark:text-white">
              Misión y Visión
            </h2>
            <p className="text-emerald-800 dark:text-emerald-100 text-lg">
              Guiados por nuestros principios fundamentales, nos esforzamos por
              mejorar la seguridad y crear un valor de seguridad para nuestros clientes.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            {/* Nuestra Misión */}
            <div className="bg-emerald-50 dark:bg-emerald-900 p-10 rounded-2xl shadow-lg hover:shadow-emerald-700/40 transition-shadow">
              <div className="flex items-center mb-6">
                <div className="bg-emerald-100 dark:bg-emerald-800 w-14 h-14 rounded-full flex items-center justify-center mr-4">
                  <Target className="h-7 w-7 text-emerald-700 dark:text-emerald-300" />
                </div>
                <h3 className="text-2xl font-bold text-emerald-900 dark:text-white">
                  Nuestra Misión
                </h3>
              </div>
              <p className="text-emerald-800 dark:text-emerald-100 mb-6">
                Aportar las mejores soluciones a nuestros clientes mediante servicios
                de alta calidad y un firme cumplimiento normativo, como empresa
                comprometida con los estándares laborales. Estamos comprometidos con:
              </p>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-emerald-500 mr-3 mt-1 flex-shrink-0" />
                  <p className="text-emerald-800 dark:text-emerald-100">
                    Asegurar el cumplimiento de las leyes y reglamentos ambientales,
                    contribuyendo a un futuro más seguro y sostenible
                  </p>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-emerald-500 mr-3 mt-1 flex-shrink-0" />
                  <p className="text-emerald-800 dark:text-emerald-100">
                    Coordinar de manera efectiva la atención a emergencias para responder
                    a las exigencias de la autoridad en materia de Seguridad y Salud en
                    el Trabajo
                  </p>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-emerald-500 mr-3 mt-1 flex-shrink-0" />
                  <p className="text-emerald-800 dark:text-emerald-100">
                    Fomentar una cultura de responsabilidad, integridad y mejora continua
                    en todas nuestras áreas de operación
                  </p>
                </li>
              </ul>
            </div>

            {/* Nuestra Visión */}
            <div className="bg-emerald-50 dark:bg-emerald-900 p-10 rounded-2xl shadow-lg hover:shadow-emerald-700/40 transition-shadow">
              <div className="flex items-center mb-6">
                <div className="bg-emerald-100 dark:bg-emerald-800 w-14 h-14 rounded-full flex items-center justify-center mr-4">
                  <Eye className="h-7 w-7 text-emerald-700 dark:text-emerald-300" />
                </div>
                <h3 className="text-2xl font-bold text-emerald-900 dark:text-white">
                  Nuestra Visión
                </h3>
              </div>
              <p className="text-emerald-800 dark:text-emerald-100 mb-6">
                Ser una organización líder y referente en Seguridad y Salud en el
                Trabajo, reconocida por:
              </p>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-emerald-500 mr-3 mt-1 flex-shrink-0" />
                  <p className="text-emerald-800 dark:text-emerald-100">
                    Fortalecer una cultura preventiva ejemplar que priorice el bienestar
                    y la preservación del recurso humano
                  </p>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-emerald-500 mr-3 mt-1 flex-shrink-0" />
                  <p className="text-emerald-800 dark:text-emerald-100">
                    Demostrar liderazgo y ser modelo en el cumplimiento de las normas de
                    seguridad laboral
                  </p>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-emerald-500 mr-3 mt-1 flex-shrink-0" />
                  <p className="text-emerald-800 dark:text-emerald-100">
                    Impulsar mejoras continuas en la prevención de riesgos, con el firme
                    objetivo de evitar cualquier tipo de accidente mayor
                  </p>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-16 text-center">
            <div className="bg-emerald-100 dark:bg-emerald-800/40 p-8 rounded-2xl max-w-3xl mx-auto">
              <div className="bg-emerald-200 dark:bg-emerald-900 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lightbulb className="h-7 w-7 text-emerald-700 dark:text-emerald-200" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-emerald-900 dark:text-white">
                Nuestro Enfoque
              </h3>
              <p className="text-emerald-800 dark:text-emerald-100 text-lg mb-6">
                Creemos que el éxito en la Seguridad y Salud en el Trabajo se construye
                sobre una base de colaboración, compromiso e innovación. Al combinar
                experiencia técnica con soluciones modernas y normativas actualizadas,
                ofrecemos servicios que generan confianza, previenen riesgos y protegen
                lo más valioso: las personas.
              </p>
              <Link href="/contact">
                <Button className="bg-gradient-to-r from-emerald-700 via-emerald-500 to-emerald-700 text-white font-semibold hover:brightness-110 px-8 shadow-lg">
                  Contáctanos
                  <ArrowRight className="ml-2 h-4 w-4 text-emerald-200" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Nuestra Historia Section */}
      <section className="py-20 bg-emerald-50 dark:bg-emerald-900">
        <div className="flex justify-center">
          <div className="inline-block px-4 py-2 bg-emerald-50 text-emerald-800 rounded-full text-sm font-medium mb-4">
          Nuestra Historia
          </div>
        </div>

        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            {cargando ? (
              <p className="col-span-2 text-center text-emerald-800 dark:text-emerald-100">
                Cargando historia…
              </p>
            ) : historia ? (
              <>
                <div className="relative h-full w-full rounded-2xl overflow-hidden shadow-xl">
                  <Image
                    src="/images/historia.png"
                    alt="Descripción de la imagen"
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-2xl font-semibold text-emerald-900 dark:text-white mb-4">
                    {historia.tituloHistoria}
                  </h3>
                  <p className="text-emerald-800 dark:text-emerald-100 text-lg text-justify whitespace-pre-wrap">
                    {historia.textoHistoria}
                  </p>
                </div>
              </>
            ) : (
              <p className="col-span-2 text-center text-emerald-800 dark:text-emerald-100">
                Historia no disponible.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Valores Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <div className="inline-block px-4 py-2 bg-emerald-50 text-emerald-800 rounded-full text-sm font-medium mb-4">
              Nuestros Valores
            </div>
            <h2 className="text-4xl font-bold mb-6 text-emerald-900 dark:text-white">
              ¿Qué nos impulsa?
            </h2>
            <p className="text-emerald-800 dark:text-emerald-100 text-lg">
              Nuestros valores fundamentales guían todo lo que hacemos, desde cómo
              interactuamos con los clientes hasta cómo abordamos cada proyecto.
            </p>
          </div>
          {cargando ? (
            <p className="text-center text-emerald-800 dark:text-emerald-100">Cargando valores…</p>
          ) : valores.length === 0 ? (
            <p className="text-center text-emerald-800 dark:text-emerald-100">
              No hay valores para mostrar.
            </p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
              {valores.map((v) => (
                <div
                  key={v.id}
                  className="bg-emerald-50 dark:bg-emerald-900 p-8 rounded-2xl shadow-lg hover:shadow-emerald-700/40 transition-shadow text-center"
                >
                  <div className="bg-emerald-100 dark:bg-emerald-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Award className="h-8 w-8 text-emerald-700 dark:text-emerald-200" />
                  </div>
                  <h3 className="text-xl font-bold mb-4 text-emerald-900 dark:text-white">
                    {v.titulo}
                  </h3>
                  <p className="text-emerald-800 dark:text-emerald-100">{v.descripcionBreve}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Equipo Section */}
      <section className="py-20 bg-emerald-50 dark:bg-emerald-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <div className="inline-block px-4 py-2 bg-emerald-50 text-emerald-800 rounded-full text-sm font-medium mb-4">
              Nuestro Equipo
            </div>
            <h2 className="text-4xl font-bold mb-6 text-emerald-900 dark:text-white">
              Conoce a Nuestros Líderes
            </h2>
            <p className="text-emerald-800 dark:text-emerald-100 text-lg">
              Nuestro experimentado equipo de liderazgo aporta décadas de experiencia
              en la industria a cada proyecto.
            </p>
          </div>
          {cargando ? (
            <p className="text-center text-emerald-800 dark:text-emerald-100">Cargando equipo…</p>
          ) : equipo.length === 0 ? (
            <p className="text-center text-emerald-800 dark:text-emerald-100">
              No hay miembros para mostrar.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 justify-center max-w-6xl mx-auto">
              {equipo.map((m) => (
                <div
                  key={m.id}
                  className="bg-white dark:bg-emerald-950 rounded-2xl overflow-hidden shadow-lg hover:shadow-emerald-700/40 transition-all duration-300"
                >
                  <div className="relative h-80 overflow-hidden">
                    {m.imagen ? (
                      <Image
                        src={m.imagen}
                        alt={m.nombre}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="bg-emerald-100 dark:bg-emerald-800 w-full h-full" />
                    )}
                  </div>
                  <div className="p-8 text-center">
                    <h3 className="text-2xl font-bold mb-2 text-emerald-900 dark:text-white">
                      {m.nombre}
                    </h3>
                    <p className="text-emerald-700 dark:text-emerald-200 mb-4">{m.cargo}</p>
                    <p className="text-emerald-800 dark:text-emerald-100 mb-6">
                      {m.descripcion}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-emerald-900 dark:bg-black text-white">
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <h2 className="text-4xl font-bold mb-6">¿Listo para Unirte a Nosotros?</h2>
          <p className="text-emerald-100 text-lg max-w-2xl mx-auto mb-10">
            Contáctenos hoy para discutir las necesidades y descubrir cómo NASSAT puede
            hacer realidad su visión.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/contact">
              <Button
                size="lg"
                className="bg-gradient-to-r from-emerald-700 via-emerald-500 to-emerald-700 text-white font-semibold hover:brightness-110 px-8 shadow-lg"
              >
                Contáctanos
                <ArrowRight className="ml-2 h-4 w-4 text-emerald-200" />
              </Button>
            </Link>
            <Link href="/projects">
              <Button
                size="lg"
                variant="outline"
                className="text-white border-white hover:bg-white/10 font-semibold px-8"
              >
                Mira Nuestros Proyectos
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
