"use client";

import { useEffect, useState, FormEvent } from "react";
import Image from "next/image";
import { Mail, MapPin, Phone, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import InteractiveMap from "@/components/InteractiveMap";
import {
  onValueRT,
  createNodeRT,
} from "@/lib/utilsRT";

// Cambiado: ContactInfo ahora con 'telefonos'
interface TelefonoInfo {
  numero: string;
  tipo: string;
}
interface ContactInfo {
  oficinas: string;
  telefonos: TelefonoInfo[];
  correos: string[];
  horario: string;
}

interface Mensaje {
  id: string;
  nombre: string;
  correo: string;
  telefono: string;
  asunto: string;
  mensaje: string;
  fechaEnvio: string;
}

export default function ContactPage() {
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(true);

  // Formulario
  const [msgNombre, setMsgNombre] = useState("");
  const [msgCorreo, setMsgCorreo] = useState("");
  const [msgTelefono, setMsgTelefono] = useState("");
  const [msgAsunto, setMsgAsunto] = useState("");
  const [msgTexto, setMsgTexto] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const unsubscribe = onValueRT("contacto/infoUnicaContacto", (snapshot) => {
      const data = snapshot.val();
      let correosArr: string[] = [];
      let telefonosArr: TelefonoInfo[] = [];
      if (data) {
        // Correos
        if (Array.isArray(data.correos)) {
          correosArr = data.correos;
        } else if (typeof data.correos === "string") {
          correosArr = data.correos.split(",").map((c: string) => c.trim());
        }
        // Teléfonos
        if (Array.isArray(data.telefonos)) {
          telefonosArr = data.telefonos;
        } else if (typeof data.telefono === "string" && data.telefono.trim()) {
          // Compatibilidad vieja: si existe solo uno y no está en arreglo
          telefonosArr = [{ numero: data.telefono, tipo: "Oficina" }];
        }
        setContactInfo({
          oficinas: data.oficinas || "",
          telefonos: telefonosArr,
          correos: correosArr,
          horario: data.horario || "",
        });
      } else {
        setContactInfo(null);
      }
      setLoadingInfo(false);
    });
    return () => unsubscribe();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!msgNombre || !msgCorreo || !msgAsunto || !msgTexto) {
      alert("Por favor, completa los campos obligatorios.");
      return;
    }
    setSending(true);
    const dataMsg = {
      nombre: msgNombre.trim(),
      correo: msgCorreo.trim(),
      telefono: msgTelefono.trim(),
      asunto: msgAsunto.trim(),
      mensaje: msgTexto.trim(),
      fechaEnvio: new Date().toISOString(),
    };
    try {
      // 1. Guarda en Firebase (como ya tienes)
      await createNodeRT("mensajes", dataMsg);

      // 2. Envía el correo (nuevo paso)
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataMsg),
      });

      if (!response.ok) {
        throw new Error("Error enviando el correo");
      }

      setMsgNombre("");
      setMsgCorreo("");
      setMsgTelefono("");
      setMsgAsunto("");
      setMsgTexto("");
      alert("¡Mensaje enviado con éxito! También se notificó al administrador.");
    } catch (err) {
      console.error("Error al enviar mensaje:", err);
      alert("No se pudo enviar. Revisa la consola.");
    }
    setSending(false);
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="relative h-[400px] w-full overflow-hidden">
        <div className="absolute inset-0 bg-black/60 z-10" />
        <Image
          src="/images/contactanos.png"
          alt="Contact us"
          fill
          className="object-cover"
          priority
        />
        <div className="relative z-20 container mx-auto px-4 h-full flex flex-col justify-center items-center text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            ¡Contáctanos!
          </h1>
          <p className="text-xl text-white/90 max-w-2xl">
            Póngase en contacto con nuestro equipo para discutir las necesidades de su proyecto o solicitar un presupuesto.
          </p>
        </div>
      </section>

      {/* Cards de Contacto y Formulario */}
      <section className="py-20 bg-white dark:bg-emerald-950">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Card de Información de contacto */}
            <div className="bg-emerald-50 dark:bg-emerald-900 p-10 rounded-2xl shadow-lg hover:shadow-emerald-700/40 transition-shadow">
              <div className="inline-block px-4 py-2 bg-emerald-100 dark:bg-emerald-800 text-emerald-800 dark:text-emerald-100 rounded-full text-sm font-medium mb-4">
                Información de Contacto
              </div>
              <h2 className="text-3xl font-bold mb-6 text-emerald-900 dark:text-white">
                ¿Dónde puedes encontrarnos?
              </h2>
              <div className="space-y-8 text-emerald-800 dark:text-emerald-100">
                {loadingInfo ? (
                  <p>Cargando información…</p>
                ) : contactInfo ? (
                  <>
                    {/* Oficinas */}
                    <div className="flex items-start">
                      <div className="bg-emerald-200 dark:bg-emerald-800 p-3 rounded-full mr-4">
                        <MapPin className="h-6 w-6 text-emerald-700 dark:text-emerald-200" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-emerald-900 dark:text-white">
                          Nuestras Oficinas
                        </h3>
                        <p>{contactInfo.oficinas}</p>
                      </div>
                    </div>
                    {/* Teléfonos */}
                    <div className="flex items-start">
                      <div className="bg-emerald-200 dark:bg-emerald-800 p-3 rounded-full mr-4">
                        <Phone className="h-6 w-6 text-emerald-700 dark:text-emerald-200" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-emerald-900 dark:text-white">
                          Números Telefónicos
                        </h3>
                        <ul className="list-none space-y-1">
                          {contactInfo.telefonos && contactInfo.telefonos.length > 0
                            ? contactInfo.telefonos.map((tel, i) => (
                                <li key={i}>
                                  <b className="font-semibold">{tel.tipo}:</b>{" "}
                                  <span className="">{tel.numero}</span>
                                </li>
                              ))
                            : <span>–</span>}
                        </ul>
                      </div>
                    </div>
                    {/* Correos */}
                    <div className="flex items-start">
                      <div className="bg-emerald-200 dark:bg-emerald-800 p-3 rounded-full mr-4">
                        <Mail className="h-6 w-6 text-emerald-700 dark:text-emerald-200" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-emerald-900 dark:text-white">
                          Correos Electrónicos
                        </h3>
                        <p>
                          {contactInfo.correos.length > 0
                            ? contactInfo.correos.map((c, i) => (
                                <span key={i}>
                                  {c}
                                  {i < contactInfo.correos.length - 1 && <br />}
                                </span>
                              ))
                            : "–"}
                        </p>
                      </div>
                    </div>
                    {/* Horario */}
                    <div className="flex items-start">
                      <div className="bg-emerald-200 dark:bg-emerald-800 p-3 rounded-full mr-4">
                        <Clock className="h-6 w-6 text-emerald-700 dark:text-emerald-200" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-emerald-900 dark:text-white">
                          Horas Laborales
                        </h3>
                        <p>{contactInfo.horario}</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <p>Información de contacto no disponible.</p>
                )}
              </div>
            </div>

            {/* Card de Formulario */}
            <div className="bg-emerald-50 dark:bg-emerald-900 p-10 rounded-2xl shadow-lg hover:shadow-emerald-700/40 transition-shadow">
              <div className="inline-block px-4 py-2 bg-emerald-100 dark:bg-emerald-800 text-emerald-800 dark:text-emerald-100 rounded-full text-sm font-medium mb-4">
                ¡Mándanos un Mensaje!
              </div>
              <h3 className="text-2xl font-bold mb-6 text-emerald-900 dark:text-white">
                Solicita más Información
              </h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="msgNombre" className="block text-sm font-medium text-emerald-800 dark:text-emerald-100 mb-2">
                      Tu Nombre
                    </label>
                    <input
                      type="text"
                      id="msgNombre"
                      value={msgNombre}
                      onChange={(e) => setMsgNombre(e.target.value)}
                      className="w-full px-4 py-3 border border-emerald-200 dark:border-emerald-800 rounded-lg bg-white dark:bg-emerald-950 text-emerald-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      placeholder="Nombre(s)"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="msgCorreo" className="block text-sm font-medium text-emerald-800 dark:text-emerald-100 mb-2">
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      id="msgCorreo"
                      value={msgCorreo}
                      onChange={(e) => setMsgCorreo(e.target.value)}
                      className="w-full px-4 py-3 border border-emerald-200 dark:border-emerald-800 rounded-lg bg-white dark:bg-emerald-950 text-emerald-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      placeholder="ejemplo@ejemplo.com"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="msgTelefono" className="block text-sm font-medium text-emerald-800 dark:text-emerald-100 mb-2">
                    Número Telefónico
                  </label>
                  <input
                    type="tel"
                    id="msgTelefono"
                    value={msgTelefono}
                    onChange={(e) => setMsgTelefono(e.target.value)}
                    className="w-full px-4 py-3 border border-emerald-200 dark:border-emerald-800 rounded-lg bg-white dark:bg-emerald-950 text-emerald-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    placeholder="(+00) 12-34-56-78-90"
                  />
                </div>
                <div>
                  <label htmlFor="msgAsunto" className="block text-sm font-medium text-emerald-800 dark:text-emerald-100 mb-2">
                    Asunto
                  </label>
                  <input
                    type="text"
                    id="msgAsunto"
                    value={msgAsunto}
                    onChange={(e) => setMsgAsunto(e.target.value)}
                    className="w-full px-4 py-3 border border-emerald-200 dark:border-emerald-800 rounded-lg bg-white dark:bg-emerald-950 text-emerald-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    placeholder="Redacta el asunto"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="msgTexto" className="block text-sm font-medium text-emerald-800 dark:text-emerald-100 mb-2">
                    Tu Mensaje
                  </label>
                  <textarea
                    id="msgTexto"
                    rows={4}
                    value={msgTexto}
                    onChange={(e) => setMsgTexto(e.target.value)}
                    className="w-full px-4 py-3 border border-emerald-200 dark:border-emerald-800 rounded-lg bg-white dark:bg-emerald-950 text-emerald-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    placeholder="Redacta el mensaje"
                    required
                  ></textarea>
                </div>
                <Button
                  type="submit"
                  disabled={sending}
                  className="w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-emerald-700 text-white font-semibold hover:brightness-110 py-3 shadow-lg"
                >
                  {sending ? "Enviando..." : "Enviar Mensaje"}
                  <ArrowRight className="ml-2 h-4 w-4 text-emerald-200" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Cobertura Nacional - Encuéntranos en todo México */}
      <section className="py-20 bg-emerald-50 dark:bg-emerald-900 transition-all">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10 max-w-3xl mx-auto">
            <div className="inline-block px-4 py-2 bg-emerald-100 dark:bg-emerald-800 text-emerald-800 dark:text-emerald-100 rounded-full text-sm font-medium mb-4">
              Cobertura Nacional
            </div>
            <h2 className="text-4xl font-bold mb-4 text-emerald-900 dark:text-white">
              ¡Encuéntranos en toda la República Mexicana!
            </h2>
            <p className="text-emerald-800 dark:text-emerald-100 text-lg mb-8">
              Brindamos servicios y asesoría en cualquier estado del país.<br />
              ¡Donde tú estés, NASSAT te acompaña!
            </p>
          </div>

          {/* Imagen de la República Mexicana (más grande y responsiva) */}
          <div className="flex flex-col items-center justify-center mb-8">
            <div className="bg-emerald-100 dark:bg-emerald-800 rounded-2xl p-6 shadow-lg w-full max-w-4xl mx-auto">
              <img
                src="mexico.png"
                alt="República Mexicana"
                className="w-full max-w-[700px] h-auto aspect-[4/3] object-contain mx-auto drop-shadow-2xl transition-all duration-300"
                style={{
                  filter: "drop-shadow(0 0 18px #05966955)",
                }}
              />
            </div>
          </div>
        </div>
      </section>
<br /><br /><br />
    </div>
  );
}
