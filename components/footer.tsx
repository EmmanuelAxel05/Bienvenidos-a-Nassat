// /components/footer.tsx
import Link from "next/link";
import {
  HardHat,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Twitter,
  Clock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useEffect, useState } from "react";
import { getOnceRT, onValueRT } from "@/lib/utilsRT";

// Cambiado aquí la estructura de contacto
interface TelefonoInfo {
  numero: string;
  tipo: string;
}
interface ContactoInfo {
  oficinas?: string;
  telefonos?: TelefonoInfo[];
  correos?: string[];
  horario?: string;
  // Para retrocompatibilidad:
  telefono?: string;
}

export function Footer() {
  const [serviciosFooter, setServiciosFooter] = useState<{ id: string; titulo: string }[]>([]);
  const [contactoInfo, setContactoInfo] = useState<ContactoInfo | null>(null);

  useEffect(() => {
    const unsub = onValueRT("servicios", (snap) => {
      const data = snap.val();
      if (data) {
        const arr: { id: string; titulo: string }[] = Object.entries(data).map(
          ([key, val]) => ({
            id: key,
            titulo: (val as any).titulo || "",
          })
        );
        setServiciosFooter(arr);
      } else {
        setServiciosFooter([]);
      }
    });
    return () => unsub();
  }, []);

  // Leer contacto con teléfonos múltiples
  useEffect(() => {
    (async () => {
      const info = await getOnceRT("contacto/infoUnicaContacto");
      if (info) {
        // Procesa teléfonos nuevos o antiguos
        let telefonosArr: TelefonoInfo[] = [];
        if (Array.isArray(info.telefonos)) {
          telefonosArr = info.telefonos;
        } else if (typeof info.telefono === "string" && info.telefono.trim()) {
          telefonosArr = [{ numero: info.telefono, tipo: "Oficina" }];
        }
        setContactoInfo({
          oficinas: info.oficinas || "",
          telefonos: telefonosArr,
          correos: Array.isArray(info.correos) ? info.correos : [],
          horario: info.horario || "",
        });
      } else {
        setContactoInfo(null);
      }
    })();
  }, []);

  return (
    <footer className="[background-color:rgba(2,59,84,0.8)] text-white">
      <div className="container py-10 sm:py-12 md:py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
          {/* Company Info */}
          <div className="text-center sm:text-left">
            <Link
              href="/"
              className="flex items-center gap-2 mb-4 sm:mb-6 justify-center sm:justify-start"
            >
              <div className="relative h-40 w-40">
                <Image
                  src="/nassat.png"
                  alt="Logo NASSAT"
                  fill
                  className="object-contain"
                  sizes="28px"
                />
              </div>
            </Link>
            <p className="text-gray-400 mb-6 text-sm sm:text-base">
              Tu aliado estratégico en la construcción de entornos laborales seguros. Liderando con compromiso y excelencia en prevención de riesgos desde el año 2018.
            </p>
            <div className="flex space-x-4 justify-center sm:justify-start">
              <Link href="#" className="text-gray-400 hover:text-emerald-800 transition-colors">
                <Facebook className="h-5 w-5" />
                <span className="sr-only">Facebook</span>
              </Link>
              <Link href="#" className="text-gray-400 hover:text-emerald-800 transition-colors">
                <Twitter className="h-5 w-5" />
                <span className="sr-only">Twitter</span>
              </Link>
              <Link href="#" className="text-gray-400 hover:text-emerald-800 transition-colors">
                <Instagram className="h-5 w-5" />
                <span className="sr-only">Instagram</span>
              </Link>
              <Link href="#" className="text-gray-400 hover:text-emerald-800 transition-colors">
                <Linkedin className="h-5 w-5" />
                <span className="sr-only">LinkedIn</span>
              </Link>
            </div>
          </div>

          {/* Servicios */}
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-semibold mb-4 text-white">Nuestros Servicios</h3>
            <ul className="space-y-2 sm:space-y-3">
              {serviciosFooter.length === 0 ? (
                <li className="text-gray-400 text-sm sm:text-base">Cargando…</li>
              ) : (
                serviciosFooter.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/services/${s.id}`}
                      className="text-gray-400 text-sm sm:text-base hover:text-emerald-800 transition-colors inline-block"
                    >
                      {s.titulo}
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-semibold mb-4 text-white">Enlaces Directos</h3>
            <ul className="space-y-2 sm:space-y-3">
              <li>
                <Link
                  href="/about"
                  className="text-gray-400 text-sm sm:text-base hover:text-emerald-800 transition-colors inline-block"
                >
                  Acerca de Nosotros
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="text-gray-400 text-sm sm:text-base hover:text-emerald-800 transition-colors inline-block"
                >
                  Normas Mexicanas
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-gray-400 text-sm sm:text-base hover:text-emerald-800 transition-colors inline-block"
                >
                  Contáctanos
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-gray-400 text-sm sm:text-base hover:text-emerald-800 transition-colors inline-block"
                >
                  Mapa
                </Link>
              </li>
              {/* LOGIN ADMIN OCULTO */}
              <li>
                <Link
                  href="/login"
                  className="bg-transparent text-transparent border-none hover:bg-transparent focus:bg-transparent outline-none shadow-none select-none cursor-pointer"
                  style={{
                    height: "1px",
                    width: "100%",
                    display: "block",
                    padding: 0,
                    margin: 0,
                  }}
                  tabIndex={0}
                  aria-label="Admin Login"
                >
                  Login Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-semibold mb-4 text-white">Información de Contacto</h3>
            <ul className="space-y-3 sm:space-y-4">
              {/* Oficinas */}
              <li className="flex items-start justify-center sm:justify-start">
                <MapPin className="h-5 w-5 text-emerald-800 mr-3 mt-1 flex-shrink-0" />
                <span className="text-gray-400 text-sm sm:text-base">
                  {contactoInfo?.oficinas || "Cargando…"}
                </span>
              </li>
              {/* Teléfonos múltiples */}
              <li className="flex items-start justify-center sm:justify-start">
                <Phone className="h-5 w-5 text-emerald-800 mr-3 mt-1 flex-shrink-0" />
                <span className="text-gray-400 text-sm sm:text-base">
                  {(contactoInfo?.telefonos && contactoInfo.telefonos.length > 0) ? (
                    <ul>
                      {contactoInfo.telefonos.map((tel, idx) => (
                        <li key={idx}>
                          <b className="font-semibold">{tel.tipo}:</b> {tel.numero}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    "Cargando…"
                  )}
                </span>
              </li>
              {/* Correos */}
              <li className="flex items-start justify-center sm:justify-start">
                <Mail className="h-5 w-5 text-emerald-800 mr-3 mt-1 flex-shrink-0" />
                <span className="text-gray-400 text-sm sm:text-base">
                  {(contactoInfo?.correos || []).length > 0
                    ? (contactoInfo?.correos || []).join(", ")
                    : "Cargando…"}
                </span>
              </li>
              {/* Horario */}
              <li className="flex items-start justify-center sm:justify-start">
                <Clock className="h-5 w-5 text-emerald-800 mr-3 mt-1 flex-shrink-0" />
                <span className="text-gray-400 text-sm sm:text-base">
                  {contactoInfo?.horario || "Cargando…"}
                </span>
              </li>
            </ul>
            <div className="mt-6">
              <Link href="/contact#quote-form">
                <Button className="bg-emerald-800 hover:bg-emerald-600 text-white font-medium w-full transition-all duration-300">
                  Envíanos un mensaje
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 mt-8 sm:mt-10 pt-6 text-center text-gray-400 text-sm max-w-6xl mx-auto">
          <p>Copyright &copy; {new Date().getFullYear()} NASSAT. Todos los Derechos Reservados</p>
        </div>
      </div>
    </footer>
  );
}
