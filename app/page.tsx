"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle, ChevronRight, Eye, Lightbulb, HardHat, Hammer, Compass, Target } from "lucide-react";
import { motion } from "framer-motion";
import { AnimatedButton } from "@/components/ui/animated-button";
import { HoverButton } from "@/components/ui/hover-button";
import { FadeIn } from "@/components/animations/fade-in";
import { StaggerIn } from "@/components/animations/stagger-in";
import { ScaleIn } from "@/components/animations/scale-in";
import { HoverCard } from "@/components/animations/hover-card";
import { ScrollProgress } from "@/components/animations/scroll-progress";

import { useEffect, useState } from "react";
import { onValueRT } from "../lib/utilsRT";

/**
 * Tipo del nodo /institucional/principal en RTDB
 */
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

export default function Home() {
  const [instData, setInstData] = useState<InstitucionalData | null>(null);

  useEffect(() => {
    const unsub = onValueRT("institucional/principal", (snapshot) => {
      const data = snapshot.val() as InstitucionalData;
      setInstData(data);
    });
    return () => {
      unsub();
    };
  }, []);

  const texto = (valor: string | undefined) => valor ?? "Cargando…";

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollProgress />

      {/* Hero Section */}
      <section className="relative w-full overflow-hidden h-[600px] md:h-[700px] lg:h-[800px]">
        <div className="absolute inset-0">
          <Image
            src="/images/NASSAT.png"
            alt="Construction site background"
            fill
            priority
            className="object-cover"
            sizes="100vw"
            quality={90}
          />
        </div>
        <div className="absolute inset-0 bg-black/50 z-10" />

        <div className="absolute inset-0 z-30 flex items-center justify-center">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-3xl mx-auto text-center"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="inline-block px-4 py-2 bg-emerald-800/90 text-white rounded-full text-sm font-medium mb-4"
              >
                Bienvenidos a Todos
              </motion.div>

              <h1
              className="
                font-bold text-white mb-4 md:mb-6 drop-shadow-md
                text-6xl      /* Celular */
                sm:text-7xl   /* >= 640px */
                md:text-8xl   /* >= 768px */
                lg:text-[160px] xl:text-[180px] 2x2:text-[189px]
                leading-none
                max-w-full
                break-words
                "
            >
              NASSAT
            </h1>

              <br />
              <span className="text-emerald-400 text-[2rem] font-bold leading-tight">
                ING. ARELY MARROQUÍN HERNÁNDEZ
              </span>

              <p className="text-base sm:text-lg md:text-xl text-white/90 mb-6 md:mb-10 max-w-xl md:max-w-2xl mx-auto drop-shadow-md">
                Asesoría y cumplimiento en materia legal, contable, normativa de ingeniería y de diversos servicios.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              {/* Botón Explorar Servicios (fuerte) */}
              <Link href="/services" className="w-full sm:w-auto">
                <AnimatedButton
                  size="lg"
                  className="bg-emerald-800 hover:bg-emerald-700 text-white font-semibold px-6 sm:px-8 w-full sm:w-auto rounded-full transition-all duration-300 shadow-lg"
                  hoverEffect="lift"
                  iconAnimation={true}
                >
                  Explorar Servicios
                  <ChevronRight className="ml-2 h-4 w-4 text-emerald-200" />
                </AnimatedButton>
              </Link>
              {/* Botón Conócenos (más claro) */}
              <Link href="/about" className="w-full sm:w-auto">
                <AnimatedButton
                  size="lg"
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold border border-emerald-800 px-6 sm:px-8 w-full sm:w-auto rounded-full transition-all duration-300 shadow-md"
                  hoverEffect="lift"
                  iconAnimation={true}
                >
                  Conócenos
                  <ChevronRight className="ml-2 h-4 w-4 text-emerald-600" />
                </AnimatedButton>
              </Link>
            </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="py-12 md:py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <FadeIn>
            <div className="text-center mb-10 md:mb-16 max-w-3xl mx-auto">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6 text-gray-900 dark:text-white">
                PERSONAL
              </h2>
              <p className="text-base md:text-lg text-gray-700 dark:text-gray-300">
                {instData
                  ? instData.personal
                  : "Cargando información del personal…"}
              </p>
              <br />
              <br />
              <div className="inline-block px-4 py-2 bg-emerald-50 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-400 rounded-full text-sm font-medium mb-3 md:mb-4">
                Nuestro Propósito
              </div>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-8 md:gap-12 max-w-5xl mx-auto">
            {/* “Nuestra Misión” */}
            <FadeIn direction="left" delay={0.2}>
              <div className="bg-gray-50 dark:bg-gray-800 p-6 md:p-10 rounded-2xl shadow-md">
                <div className="flex items-center mb-4 md:mb-6 justify-center sm:justify-start">
                  <motion.div
                    whileHover={{ rotate: 15, scale: 1.1 }}
                    transition={{ duration: 0.3 }}
                    className="bg-emerald-50 dark:bg-emerald-900 w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center mr-4"
                  >
                    <Target className="h-6 w-6 md:h-7 md:w-7 text-emerald-600 dark:text-emerald-400" />
                  </motion.div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                    Nuestra Misión
                  </h3>
                </div>
                <p className="text-gray-700 dark:text-gray-300 mb-4 md:mb-6 text-sm sm:text-base text-center sm:text-left whitespace-pre-wrap">
                  {instData
                    ? instData.mision
                    : "Cargando misión…"}
                </p>
                <StaggerIn direction="up" staggerDelay={0.1}></StaggerIn>
              </div>
            </FadeIn>

            {/* “Nuestra Visión” */}
            <FadeIn direction="right" delay={0.4}>
              <div className="bg-gray-50 dark:bg-gray-800 p-6 md:p-10 rounded-2xl shadow-md">
                <div className="flex items-center mb-4 md:mb-6 justify-center sm:justify-start">
                  <motion.div
                    whileHover={{ rotate: 15, scale: 1.1 }}
                    transition={{ duration: 0.3 }}
                    className="bg-emerald-50 dark:bg-emerald-900 w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center mr-4"
                  >
                    <Eye className="h-6 w-6 md:h-7 md:w-7 text-emerald-600 dark:text-emerald-400" />
                  </motion.div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                    Nuestra Visión
                  </h3>
                </div>
                <p className="text-gray-700 dark:text-gray-300 mb-4 md:mb-6 text-sm sm:text-base text-center sm:text-left whitespace-pre-wrap">
                  {instData
                    ? instData.vision
                    : "Cargando visión…"}
                </p>
                <StaggerIn direction="up" staggerDelay={0.1}></StaggerIn>
              </div>
            </FadeIn>
          </div>

          {/* “Giro” */}
          <ScaleIn delay={0.6}>
            <div className="mt-10 md:mt-16 text-center">
              <div className="bg-emerald-50 dark:bg-emerald-900/30 p-6 md:p-8 rounded-2xl max-w-3xl mx-auto">
                <motion.div
                  whileHover={{ rotate: 15, scale: 1.1 }}
                  transition={{ duration: 0.3 }}
                  className="bg-emerald-100 dark:bg-emerald-900 w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                >
                  <Lightbulb className="h-6 w-6 md:h-7 md:w-7 text-emerald-600 dark:text-emerald-400" />
                </motion.div>
                <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4 text-gray-900 dark:text-white">
                  Giro
                </h3>
                <p className="text-gray-700 dark:text-gray-300 text-sm sm:text-base md:text-lg mb-5 md:mb-6 whitespace-pre-wrap">
                  {instData
                    ? instData.giro
                    : "Cargando giro…"}
                </p>
                <Link href="/contact">
                  <AnimatedButton
                    className="bg-emerald-800 hover:bg-emerald-700 text-white font-semibold"
                    hoverEffect="shine"
                    iconRotate={true}
                  >
                    Contáctanos
                    <ArrowRight className="ml-2 h-4 w-4 text-emerald-400" />
                  </AnimatedButton>
                </Link>
              </div>
            </div>
          </ScaleIn>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-10 md:py-16 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <StaggerIn direction="up" staggerDelay={0.1}>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
              {/* Política de Calidad */}
              <HoverCard>
                <div className="bg-white dark:bg-gray-900 p-6 md:p-8 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow">
                  <motion.div
                    whileHover={{ rotate: 15, scale: 1.1 }}
                    transition={{ duration: 0.3 }}
                    className="bg-emerald-50 dark:bg-emerald-900 w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  >
                    <HardHat className="h-7 w-7 md:h-8 md:w-8 text-emerald-600 dark:text-emerald-400" />
                  </motion.div>
                  <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3 text-gray-900 dark:text-white">
                    Política de Calidad
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 text-sm sm:text-base whitespace-pre-wrap">
                    {instData
                      ? instData.politicaCalidad
                      : "Cargando política de calidad…"}
                  </p>
                </div>
              </HoverCard>

              {/* Método de Trabajo */}
              <HoverCard>
                <div className="bg-white dark:bg-gray-900 p-6 md:p-8 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow">
                  <motion.div
                    whileHover={{ rotate: 15, scale: 1.1 }}
                    transition={{ duration: 0.3 }}
                    className="bg-emerald-50 dark:bg-emerald-900 w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  >
                    <Hammer className="h-7 w-7 md:h-8 md:w-8 text-emerald-600 dark:text-emerald-400" />
                  </motion.div>
                  <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3 text-gray-900 dark:text-white">
                    Método de Trabajo
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 text-sm sm:text-base whitespace-pre-wrap">
                    {instData
                      ? instData.metodoTrabajo
                      : "Cargando método de trabajo…"}
                  </p>
                </div>
              </HoverCard>

              {/* Política de Confidencialidad */}
              <HoverCard className="sm:col-span-2 md:col-span-1">
                <div className="bg-white dark:bg-gray-900 p-6 md:p-8 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow">
                  <motion.div
                    whileHover={{ rotate: 15, scale: 1.1 }}
                    transition={{ duration: 0.3 }}
                    className="bg-emerald-50 dark:bg-emerald-900 w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  >
                    <Compass className="h-7 w-7 md:h-8 md:w-8 text-emerald-600 dark:text-emerald-400" />
                  </motion.div>
                  <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3 text-gray-900 dark:text-white">
                    Política de Confidencialidad
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 text-sm sm:text-base whitespace-pre-wrap">
                    {instData
                      ? instData.politicaConfidencialidad
                      : "Cargando política de confidencialidad…"}
                  </p>
                </div>
              </HoverCard>
            </div>
          </StaggerIn>
        </div>
      </section>

      <section className="py-10 md:py-16 bg-emerald-800 dark:bg-emerald-900">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 md:mb-6 text-white">
            {instData
              ? instData.compromiso
              : "Cargando compromiso…"}
          </h2>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20 bg-gray-900 dark:bg-black text-white">
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <FadeIn>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6">
              ¿Listo para empezar?
            </h2>

            <p className="text-gray-300 text-sm sm:text-base md:text-lg max-w-xl sm:max-w-2xl mx-auto mb-6 md:mb-10">
              Contáctanos hoy para una consulta gratuita. Nuestro equipo está listo para hacer realidad tu visión con precisión y excelencia.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <Link href="/contact" className="w-full sm:w-auto">
                <AnimatedButton
                  size="lg"
                  variant="outline"
                  className="text-white border-white hover:bg-white/10 hover:text-white font-semibold px-6 md:px-8 w-full sm:w-auto"
                  hoverEffect="pulse"
                  iconAnimation={true}
                >
                  Contáctanos
                  <ChevronRight className="ml-2 h-4 w-4 text-emerald-400" />
                </AnimatedButton>
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
