"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import { onValueRT } from "@/lib/utilsRT";

interface Nom {
  id: string;
  numero: string;
  titulo: string;
  descripcion: string;
  category: string;
  imagen?: string;
}

export default function NomPage() {
  const [noms, setNoms] = useState<Nom[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [selectedNom, setSelectedNom] = useState<Nom | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 1) Suscripción en tiempo real a `/noms`
  useEffect(() => {
    const unsubscribe = onValueRT("noms", (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr: Nom[] = Object.entries(data).map(([key, val]) => ({
          id: key,
          numero: (val as any).numero || "",
          titulo: (val as any).titulo || "",
          descripcion: (val as any).descripcion || "",
          category: (val as any).categoria || "",
          imagen: (val as any).imagen || "",
        }));
        setNoms(arr);
      } else {
        setNoms([]);
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Abre el modal con la información del NOM seleccionado
  const abrirModal = (nom: Nom) => {
    setSelectedNom(nom);
    setIsModalOpen(true);
  };

  const cerrarModal = () => {
    setIsModalOpen(false);
    setSelectedNom(null);
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="relative h-[300px] sm:h-[400px] w-full overflow-hidden">
        <div className="absolute inset-0 bg-black/60 z-10" />
        <Image
          src="/images/nom.png"
          alt="Catálogo NOM"
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="relative z-20 container mx-auto px-4 h-full flex flex-col justify-center items-center text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3 md:mb-4">
            Normas Oficiales Mexicanas (NOM)
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-white/90 max-w-xl sm:max-w-2xl">
            Explora nuestro catálogo de Normas Oficiales Mexicanas (NOM) que
            muestran nuestra experiencia y compromiso con la excelencia.
          </p>
        </div>
      </section>

      {/* Projects Gallery (Con Firebase + Modal) */}
      <section className="py-12 md:py-20 bg-white dark:bg-[#111827]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10 md:mb-16 max-w-3xl mx-auto">
            <div className="inline-block px-4 py-2 bg-emerald-50 text-emerald-800 rounded-full text-sm font-medium mb-3 md:mb-4">
              Catálogo NOM
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 md:mb-6 text-gray-900 dark:text-white">
              NOM Destacados
            </h2>
            <p className="text-base md:text-lg text-gray-700 dark:text-gray-300">
              Explora nuestras Normas Oficiales Mexicanas clasificadas por
              categoría. Mantente al día con los requisitos más relevantes para
              tu empresa.
            </p>
          </div>

          {loading ? (
            <p className="text-center text-gray-600 dark:text-gray-300">
              Cargando normas…
            </p>
          ) : (
            <div className="max-w-6xl mx-auto">
              <Tabs defaultValue="all" className="mb-8 md:mb-12">
                <div className="flex justify-center overflow-x-auto pb-2 -mx-4 px-4">
                  <TabsList className="flex space-x-2 p-1 rounded-lg bg-gray-100 dark:bg-gray-800">
                    <TabsTrigger
                      value="all"
                      className="px-4 py-2 text-sm rounded-md text-emerald-800 data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-900"
                    >
                      Todo
                    </TabsTrigger>
                    <TabsTrigger
                      value="Instalaciones"
                      className="px-4 py-2 text-sm rounded-md text-emerald-800 data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-900"
                    >
                      Instalaciones
                    </TabsTrigger>
                    <TabsTrigger
                      value="Seguridad industrial"
                      className="px-4 py-2 text-sm rounded-md text-emerald-800 data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-900"
                    >
                      Seguridad industrial
                    </TabsTrigger>
                    <TabsTrigger
                      value="Agentes y sustancias"
                      className="px-4 py-2 text-sm rounded-md text-emerald-800 data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-900"
                    >
                      Agentes y sustancias
                    </TabsTrigger>
                    <TabsTrigger
                      value="Protección al trabajador"
                      className="px-4 py-2 text-sm rounded-md text-emerald-800 data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-900"
                    >
                      Protección al trabajador
                    </TabsTrigger>
                    <TabsTrigger
                      value="Organización y bienestar"
                      className="px-4 py-2 text-sm rounded-md text-emerald-800 data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-900"
                    >
                      Organización y bienestar
                    </TabsTrigger>
                  </TabsList>
                </div>

                {/* Pestaña “Todo” */}
                <TabsContent value="all" className="mt-6 md:mt-8">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {noms.map((nom) => (
                      <NomCard
                        key={nom.id}
                        nom={nom}
                        abrirModal={abrirModal}
                      />
                    ))}
                  </div>
                </TabsContent>

                {/* El resto de pestañas igual, solo cambiando los colores si hay chips internos */}

                <TabsContent
                  value="Instalaciones"
                  className="mt-6 md:mt-8"
                >
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {noms
                      .filter((nom) => nom.category === "Instalaciones")
                      .map((nom) => (
                        <NomCard
                          key={nom.id}
                          nom={nom}
                          abrirModal={abrirModal}
                        />
                      ))}
                  </div>
                </TabsContent>

                <TabsContent
                  value="Seguridad industrial"
                  className="mt-6 md:mt-8"
                >
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {noms
                      .filter(
                        (nom) => nom.category === "Seguridad industrial"
                      )
                      .map((nom) => (
                        <NomCard
                          key={nom.id}
                          nom={nom}
                          abrirModal={abrirModal}
                        />
                      ))}
                  </div>
                </TabsContent>

                <TabsContent
                  value="Agentes y sustancias"
                  className="mt-6 md:mt-8"
                >
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {noms
                      .filter(
                        (nom) => nom.category === "Agentes y sustancias"
                      )
                      .map((nom) => (
                        <NomCard
                          key={nom.id}
                          nom={nom}
                          abrirModal={abrirModal}
                        />
                      ))}
                  </div>
                </TabsContent>

                <TabsContent
                  value="Protección al trabajador"
                  className="mt-6 md:mt-8"
                >
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {noms
                      .filter(
                        (nom) => nom.category === "Protección al trabajador"
                      )
                      .map((nom) => (
                        <NomCard
                          key={nom.id}
                          nom={nom}
                          abrirModal={abrirModal}
                        />
                      ))}
                  </div>
                </TabsContent>

                <TabsContent
                  value="Organización y bienestar"
                  className="mt-6 md:mt-8"
                >
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {noms
                      .filter(
                        (nom) => nom.category === "Organización y bienestar"
                      )
                      .map((nom) => (
                        <NomCard
                          key={nom.id}
                          nom={nom}
                          abrirModal={abrirModal}
                        />
                      ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </section>

      {/* Process Section */}
      <section className="py-12 md:py-20 bg-gray-50 dark:bg-[#111827]">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center max-w-6xl mx-auto">
            <div>
              <div className="inline-block px-4 py-2 bg-emerald-50 text-emerald-800 rounded-full text-sm font-medium mb-3 md:mb-4">
                Nuestro Enfoque
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6">
                Cómo Aseguramos el Cumplimiento y la Seguridad
              </h2>
              <p className="text-base md:text-lg text-gray-700 mb-6">
                Cada servicio que ofrecemos está respaldado por un proceso
                estructurado que garantiza resultados confiables, cumplimiento
                normativo y tranquilidad para nuestros clientes.
              </p>
              <div className="space-y-4 md:space-y-6">
                {[1, 2, 3, 4].map((num, i) => (
                  <div className="flex items-start" key={num}>
                    <div className="bg-emerald-100 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center mr-3 md:mr-4 flex-shrink-0">
                      <span className="text-emerald-700 font-bold text-sm md:text-base">
                        {num}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-base md:text-lg">
                        {[
                          "Diagnóstico Personalizado",
                          "Soluciones a Medida",
                          "Ejecución Técnica Especializada",
                          "Verificación y Mejora Continua",
                        ][i]}
                      </h3>
                      <p className="text-gray-700 text-sm md:text-base">
                        {[
                          "Analizamos a fondo las condiciones de tu empresa para identificar riesgos, necesidades específicas y requisitos normativos aplicables.",
                          "Diseñamos estrategias, programas y documentación conforme a las Normas Oficiales Mexicanas (NOM) y demás regulaciones aplicables, adaptándonos a cada giro y tamaño de empresa.",
                          "Nuestro equipo de profesionales capacitados lleva a cabo inspecciones, capacitaciones y acciones correctivas con precisión, profesionalismo y responsabilidad.",
                          "Aseguramos la conformidad mediante verificaciones periódicas y promovemos la mejora constante de las condiciones de seguridad y salud en el trabajo.",
                        ][i]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative h-[300px] sm:h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-xl mt-8 md:mt-0">
              <Image
                src="/images/dedicacion.jpg"
                alt="Construction process"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6">
            ¿Listo para empezar?
          </h2>
          <p className="text-gray-300 text-sm sm:text-base md:text-lg max-w-xl md:max-w-2xl mx-auto mb-6 md:mb-10">
            Contáctanos hoy para una consulta gratuita. Nuestro equipo está listo
            para hacer realidad tu visión con precisión y excelencia.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Link href="/contact">
              <Button
                size="lg"
                className="bg-emerald-800 hover:bg-emerald-700 text-white font-semibold px-6 md:px-8 w-full sm:w-auto"
              >
                Contáctanos
                <ArrowRight className="ml-2 h-4 w-4 text-emerald-200" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ———————————————— */}
      {/*        MODAL DE NOM         */}
      {/* ———————————————— */}
      {isModalOpen && selectedNom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.22 }}
            className="relative bg-emerald-50 dark:bg-emerald-900 rounded-3xl overflow-hidden w-full max-w-5xl shadow-2xl flex flex-col md:flex-row"
            style={{
              maxHeight: '90vh',
            }}
          >
            {/* Botón cerrar siempre visible */}
            <button
              onClick={cerrarModal}
              className="absolute top-4 right-4 z-10 bg-white dark:bg-emerald-800 rounded-full p-2 shadow hover:bg-emerald-100 dark:hover:bg-emerald-700 transition"
              aria-label="Cerrar"
              tabIndex={0}
            >
              <X size={28} className="text-emerald-700 dark:text-emerald-200" />
            </button>
            {/* Imagen */}
            <div className="relative flex-shrink-0 w-full md:w-1/2 h-52 md:h-auto">
              {selectedNom.imagen ? (
                <Image
                  src={selectedNom.imagen}
                  alt={`${selectedNom.numero} - ${selectedNom.titulo}`}
                  fill
                  className="object-contain md:object-contain rounded-b-3xl md:rounded-l-3xl md:rounded-br-none bg-white dark:bg-emerald-950"
                  style={{
                    maxHeight: '90vh',
                    height: '100%',
                    width: '100%',
                  }}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
              ) : (
                <div className="bg-emerald-100 dark:bg-emerald-800 w-full h-full rounded-b-3xl md:rounded-l-3xl md:rounded-br-none" />
              )}
            </div>
            {/* Info */}
            <div className="p-6 md:p-8 w-full md:w-1/2 flex flex-col overflow-y-auto" style={{ maxHeight: '90vh' }}>
              <span className="text-4xl sm:text-5xl font-extrabold text-emerald-700 dark:text-emerald-300 mb-2 block">
                {selectedNom.numero}
              </span>
              <h4 className="text-2xl sm:text-3xl font-semibold text-emerald-900 dark:text-white mb-3">
                {selectedNom.titulo}
              </h4>
              <span className="text-base font-medium text-emerald-500 dark:text-emerald-200 mb-1">
                {selectedNom.category}
              </span>
              <p className="flex-1 text-lg text-emerald-800 dark:text-emerald-100 whitespace-pre-wrap mt-4">
                {selectedNom.descripcion}
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// ——————————————————————————————————————————
//  Componente para cada tarjeta de NOM (NomCard)
// ——————————————————————————————————————————
interface NomCardProps {
  nom: Nom;
  abrirModal: (nom: Nom) => void;
}

function NomCard({ nom, abrirModal }: NomCardProps) {
  return (
    <Card className="overflow-hidden group h-full bg-emerald-50 dark:bg-emerald-900 transition-colors shadow-lg border-0">
      {/* Imagen / miniatura */}
      <div className="relative h-48 sm:h-56 md:h-64 w-full">
        {nom.imagen ? (
          <Image
            src={nom.imagen}
            alt={`${nom.numero} - ${nom.titulo}`}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="bg-emerald-200 dark:bg-emerald-800 w-full h-full" />
        )}
        {/* Overlay con verde */}
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
          <div className="p-4 md:p-6 w-full">
            <h3 className="text-lg md:text-xl font-bold text-white">
              {nom.numero}
            </h3>
            <p className="text-emerald-200 mb-4">{nom.category}</p>
            <button
              onClick={() => abrirModal(nom)}
              className="inline-flex items-center px-4 py-2 rounded-md transition shadow-lg bg-gradient-to-r from-emerald-600 via-emerald-400 to-emerald-600 text-white font-semibold hover:brightness-110 focus:ring-2 focus:ring-emerald-700"
              style={{ filter: "drop-shadow(0 1px 4px #0f766e88)" }}
            >
              Leer más
              <ArrowRight className="ml-2 h-4 w-4 text-emerald-100" />
            </button>
          </div>
        </div>
      </div>

      {/* Datos resumidos */}
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-xl text-emerald-900 dark:text-white">{nom.titulo}</CardTitle>
        <CardDescription className="text-emerald-600 dark:text-emerald-300">
          {nom.category}
        </CardDescription>
      </CardHeader>

      <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
        <p className="text-emerald-950 dark:text-emerald-100 text-sm sm:text-base line-clamp-3">
          {nom.descripcion}
        </p>
      </CardContent>

      <CardFooter className="p-4 md:p-6 pt-0">
        <button
          onClick={() => abrirModal(nom)}
          className="inline-flex items-center px-4 py-2 rounded-md transition shadow-lg bg-gradient-to-r from-emerald-600 via-emerald-400 to-emerald-600 text-white font-semibold hover:brightness-110 focus:ring-2 focus:ring-emerald-700"
          style={{ filter: "drop-shadow(0 1px 4px #0f766e88)" }}
        >
          Leer más
          <ArrowRight className="ml-2 h-4 w-4 text-emerald-100" />
        </button>
      </CardFooter>
    </Card>
  );
}

