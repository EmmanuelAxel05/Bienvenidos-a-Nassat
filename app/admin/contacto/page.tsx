"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getOnceRT, setRT, getAllNodesRT, deleteNodeRT } from "@/lib/utilsRT";
import { ArrowLeft, Mail, MessageCircle, AlertCircle, CheckCircle2, Phone, Trash2 } from "lucide-react";

// Animación institucional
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
      animation: shake .23s linear 2;
    }
    @keyframes shake {
      10%, 90% { transform: translateX(-1px); }
      20%, 80% { transform: translateX(+2px); }
      30%, 50%, 70% { transform: translateX(-4px);}
      40%, 60% { transform: translateX(+4px);}
    }
  `}</style>
);

// Nuevo: Ahora un teléfono es { numero, tipo }
interface TelefonoInfo {
  numero: string;
  tipo: string;
}

interface ContactoInfo {
  oficinas?: string;
  telefonos?: TelefonoInfo[];
  correos?: string[];
  horario?: string;
}

interface MensajeRecibido {
  id: string;
  nombre: string;
  correo: string;
  telefono?: string;
  asunto: string;
  mensaje: string;
  fechaEnvio: string;
}

export default function AdminContactPage() {
  const router = useRouter();

  // Hero y fondo
  const HERO_IMG =
    "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Fverde.gif?alt=media&token=add86bf8-556d-4456-8663-49dab250af8e";
  const fondoGifUrl =
    "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Foscuro.avif?alt=media&token=b49e4dcf-d3db-4fb6-ab1d-6fdcb1122f85";

  // Info de contacto editable
  const [info, setInfo] = useState<ContactoInfo>({
    oficinas: "",
    telefonos: [{ numero: "", tipo: "" }],
    correos: [""],
    horario: "",
  });
  const [loading, setLoading] = useState(true);

  // Validaciones
  const [errores, setErrores] = useState<{ [k: string]: any }>({});
  const [formValido, setFormValido] = useState(false);

  // Mensajes recibidos
  const [mensajes, setMensajes] = useState<MensajeRecibido[]>([]);

  // --- Validaciones en tiempo real ---
  useEffect(() => {
    const errs: { [k: string]: any } = {};

    // Oficinas
    if (!info.oficinas || info.oficinas.trim().length < 6)
      errs.oficinas = ["La dirección es obligatoria y debe ser más detallada."];

    // Teléfonos (array)
    if (!info.telefonos || !info.telefonos.length)
      errs.telefonos = ["Debes agregar al menos un teléfono."];
    else {
      errs.telefonos = [];
      info.telefonos.forEach((t, idx) => {
        let errTel = "";
        if (!t.numero || !/^(\+\d{1,3}\s?)?[\d\s-]{8,18}$/.test(t.numero.trim()))
          errTel = "Formato no válido. Ej: (+52) 55-1234-5678";
        if (!t.tipo || t.tipo.trim().length < 3)
          errTel += (errTel ? " | " : "") + "Describe para qué es este número.";
        if (errTel) errs.telefonos[idx] = errTel;
      });
      if (errs.telefonos.length === 0) delete errs.telefonos;
    }

    // Correos
    if (!info.correos || !info.correos.length) errs.correos = ["Debes poner al menos un correo."];
    else {
      const correoRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
      const corrErrs = info.correos
        .map((c, idx) =>
          correoRegex.test(c.trim())
            ? null
            : `Correo no válido: ${c || "(vacío)"}`
        )
        .filter(Boolean);
      if (corrErrs.length) errs.correos = corrErrs as string[];
    }

    // Horario
    if (!info.horario || info.horario.length < 8)
      errs.horario = ["Completa el horario de atención (ejemplo: Lun–Vie: 9:00–18:00)"];

    setErrores(errs);
    setFormValido(Object.keys(errs).length === 0);
  }, [info]);

  // --- Cargar info y mensajes ---
  useEffect(() => {
    getOnceRT("contacto/infoUnicaContacto")
      .then((data: any) => {
        if (data) {
          setInfo({
            oficinas: data.oficinas || "",
            telefonos: Array.isArray(data.telefonos)
              ? data.telefonos
              : data.telefonos
              ? [data.telefonos]
              : [{ numero: "", tipo: "" }],
            correos: Array.isArray(data.correos) ? data.correos : [data.correos || ""],
            horario: data.horario || "",
          });
        }
      })
      .finally(() => setLoading(false));
    getAllNodesRT("mensajes")
      .then((msgs: any) => {
        if (Array.isArray(msgs)) {
          msgs.sort((a, b) =>
            new Date(b.fechaEnvio).getTime() - new Date(a.fechaEnvio).getTime()
          );
          setMensajes(msgs);
        }
      });
  }, []);

  // Actualizar campos
  function updateField<K extends keyof ContactoInfo>(key: K, value: ContactoInfo[K]) {
    setInfo((prev) => ({ ...prev, [key]: value }));
  }
  function handleCorreoChange(idx: number, value: string) {
    const list = [...(info.correos || [])];
    list[idx] = value;
    updateField("correos", list);
  }
  function addCorreoField() {
    updateField("correos", [...(info.correos || []), ""]);
  }
  function removeCorreoField(idx: number) {
    const list = info.correos!.filter((_, i) => i !== idx);
    updateField("correos", list);
  }
  // --- Teléfonos ---
  function handleTelefonoChange(idx: number, key: "numero" | "tipo", value: string) {
    const list = [...(info.telefonos || [])];
    list[idx][key] = value;
    updateField("telefonos", list);
  }
  function addTelefonoField() {
    updateField("telefonos", [...(info.telefonos || []), { numero: "", tipo: "" }]);
  }
  function removeTelefonoField(idx: number) {
    const list = info.telefonos!.filter((_, i) => i !== idx);
    updateField("telefonos", list.length ? list : [{ numero: "", tipo: "" }]);
  }

  // Guardar info de contacto
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!formValido) return;
    const payload: ContactoInfo = {
      oficinas: info.oficinas,
      telefonos: info.telefonos,
      correos: info.correos,
      horario: info.horario,
    };
    try {
      await setRT("contacto/infoUnicaContacto", payload);
      alert("Información de contacto guardada.");
    } catch (err) {
      console.error(err);
      alert("Error al guardar. Revisa la consola.");
    }
  }

  // --------- FUNCIÓN PARA ELIMINAR MENSAJES ---------
  async function handleDeleteMensaje(id: string) {
    if (!window.confirm("¿Seguro que deseas eliminar este mensaje?")) return;
    try {
      await deleteNodeRT("mensajes", id);
      setMensajes((prev) => prev.filter((m) => m.id !== id)); // Actualiza el estado sin el mensaje borrado
    } catch (err) {
      alert("Error al eliminar el mensaje. Revisa la consola.");
      console.error(err);
    }
  }
  // --------------------------------------------------

  if (loading) {
    return <p className="p-6 text-gray-600 dark:text-gray-400">Cargando...</p>;
  }

  return (
    <>
      <ParpadeoEstilo />
      <div
        className="min-h-screen relative bg-cover bg-center py-0"
        style={{ backgroundImage: `url(${fondoGifUrl})` }}
      >
        {/* HERO GLASS */}
        <section className="relative w-full flex items-center justify-center min-h-[310px] md:min-h-[390px] overflow-hidden mb-10">
          <img
            src={HERO_IMG}
            alt="Hero"
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
          <div className="relative z-20 w-full flex justify-center">
            <div className="backdrop-blur-lg shadow-2xl px-2 py-7 md:py-12 flex flex-col items-center w-[90vw]">
              <h1
                className="font-extrabold text-center drop-shadow-lg mb-3"
                style={{
                  fontSize: "clamp(2.2rem, 6vw, 4.1rem)",
                  lineHeight: "1.08",
                  letterSpacing: "-.02em",
                  color: "#059669",
                  textShadow: "0 8px 30px #05966944, 0 4px 30px #0006"
                }}
              >
                Información de Contacto
              </h1>
              <button
                onClick={() => router.push("/admin")}
                className="inline-block px-6 py-3 bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-700 text-white font-bold rounded-lg shadow-lg hover:shadow-emerald-800/50 transition-all text-lg mt-1 parpadeo-hover"
              >
                <ArrowLeft className="w-5 h-5 mr-2 inline-block" />
                Volver al Panel
              </button>
            </div>
          </div>
        </section>
        <div className="absolute inset-0 bg-emerald-900/70 z-10" />

        {/* FORMULARIO INFO DE CONTACTO */}
        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-white">
          <form
            onSubmit={handleSubmit}
            className="bg-white/95 dark:bg-emerald-900/95 rounded-2xl shadow-xl p-8 max-w-3xl mx-auto mb-10"
          >
            <div className="mb-5">
              <label className="block text-lg font-bold text-emerald-700 dark:text-emerald-200 mb-2">
                Oficinas:
                <span className="text-emerald-400 text-sm ml-2">(Dirección completa)</span>
              </label>
              <textarea
                value={info.oficinas}
                onChange={(e) => updateField("oficinas", e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border-2 ${
                  errores.oficinas ? "border-red-400 shake" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"
                } bg-gray-50 dark:bg-emerald-950 text-gray-900 dark:text-white`}
                placeholder="Dirección de oficinas"
                required
                rows={2}
              />
              {errores.oficinas && (
                <div className="text-red-500 text-sm flex items-center mt-1 gap-1">
                  <AlertCircle className="w-4 h-4" /> {errores.oficinas[0]}
                </div>
              )}
            </div>
            <div className="mb-5">
              <label className="block text-lg font-bold text-emerald-700 dark:text-emerald-200 mb-2">
                Teléfonos:
                <span className="text-emerald-400 text-sm ml-2">(personal, oficina, administrativo, etc.)</span>
              </label>
              {info.telefonos!.map((tel, idx) => (
                <div key={idx} className="flex gap-2 items-center mb-2">
                  <Phone className="w-5 h-5 text-emerald-400" />
                  <input
                    type="text"
                    value={tel.numero}
                    onChange={(e) => handleTelefonoChange(idx, "numero", e.target.value)}
                    className={`px-3 py-2 rounded-lg border-2 ${
                      errores.telefonos && errores.telefonos[idx]
                        ? "border-red-400 shake"
                        : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"
                    } bg-gray-50 dark:bg-emerald-950 text-gray-900 dark:text-white w-[190px]`}
                    placeholder="Ej. 55-1234-5678"
                    required
                  />
                  <input
                    type="text"
                    value={tel.tipo}
                    onChange={(e) => handleTelefonoChange(idx, "tipo", e.target.value)}
                    className={`px-3 py-2 rounded-lg border-2 ${
                      errores.telefonos && errores.telefonos[idx]
                        ? "border-red-400 shake"
                        : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"
                    } bg-gray-50 dark:bg-emerald-950 text-gray-900 dark:text-white w-[180px]`}
                    placeholder="¿Para qué es? (personal, oficina, etc.)"
                    required
                  />
                  {info.telefonos!.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTelefonoField(idx)}
                      className="ml-2 text-red-500 hover:text-red-700 text-xl font-bold"
                      aria-label="Eliminar teléfono"
                    >
                      ✕
                    </button>
                  )}
                  <span className="ml-2">
                    {errores.telefonos && errores.telefonos[idx] ? (
                      <AlertCircle className="w-5 h-5 text-red-400" />
                    ) : tel.numero.length > 6 && tel.tipo.length > 2 ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : null}
                  </span>
                </div>
              ))}
              {errores.telefonos && (
                <div className="text-red-500 text-sm flex items-center mt-1 gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {Array.isArray(errores.telefonos)
                    ? errores.telefonos.join(" | ")
                    : errores.telefonos}
                </div>
              )}
              <button
                type="button"
                onClick={addTelefonoField}
                className="mt-1 text-sm text-emerald-800 dark:text-emerald-300 hover:underline font-medium"
              >
                + Agregar otro teléfono
              </button>
            </div>
            <div className="mb-5">
              <label className="block text-lg font-bold text-emerald-700 dark:text-emerald-200 mb-2">
                Correos:
                <span className="text-emerald-400 text-sm ml-2">(uno o varios, tipo Gmail, Outlook...)</span>
              </label>
              {info.correos!.map((correo, idx) => (
                <div key={idx} className="flex items-center mb-2">
                  <input
                    type="text"
                    value={correo}
                    onChange={(e) => handleCorreoChange(idx, e.target.value)}
                    className={`flex-1 px-4 py-2 rounded-lg border-2 ${
                      errores.correos && errores.correos[idx]
                        ? "border-red-400 shake"
                        : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"
                    } bg-gray-50 dark:bg-emerald-950 text-gray-900 dark:text-white`}
                    placeholder="correo@ejemplo.com"
                    required
                    autoComplete="email"
                  />
                  {info.correos!.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCorreoField(idx)}
                      className="ml-2 text-red-500 hover:text-red-700 text-xl font-bold"
                      aria-label="Eliminar correo"
                    >
                      ✕
                    </button>
                  )}
                  <span className="ml-2">
                    {errores.correos && errores.correos[idx] ? (
                      <AlertCircle className="w-5 h-5 text-red-400" />
                    ) : correo.length > 3 &&
                      /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/.test(
                        correo.trim()
                      ) ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : null}
                  </span>
                </div>
              ))}
              {errores.correos && (
                <div className="text-red-500 text-sm flex items-center mt-1 gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {Array.isArray(errores.correos)
                    ? errores.correos.join(", ")
                    : errores.correos}
                </div>
              )}
              <button
                type="button"
                onClick={addCorreoField}
                className="mt-1 text-sm text-emerald-800 dark:text-emerald-300 hover:underline font-medium"
              >
                + Agregar otro correo
              </button>
            </div>
            <div className="mb-8">
              <label className="block text-lg font-bold text-emerald-700 dark:text-emerald-200 mb-2">
                Horario:
                <span className="text-emerald-400 text-sm ml-2">(ejemplo: Lun–Vie: 9:00–18:00)</span>
              </label>
              <input
                type="text"
                value={info.horario}
                onChange={(e) => updateField("horario", e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border-2 ${
                  errores.horario ? "border-red-400 shake" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"
                } bg-gray-50 dark:bg-emerald-950 text-gray-900 dark:text-white`}
                placeholder="Lun–Vie: 9:00–18:00, Sáb: 9:00–13:00"
                required
              />
              {errores.horario && (
                <div className="text-red-500 text-sm flex items-center mt-1 gap-1">
                  <AlertCircle className="w-4 h-4" /> {errores.horario[0]}
                </div>
              )}
            </div>
            <button
              type="submit"
              className={`w-full parpadeo-hover bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-900 hover:to-emerald-700 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-emerald-900/60 transition-all text-lg ${
                !formValido ? "opacity-60 cursor-not-allowed" : ""
              }`}
              disabled={!formValido}
            >
              Guardar Información
            </button>
          </form>

          {/* Lista de mensajes recibidos */}
          <section className="bg-white/95 dark:bg-emerald-900/95 rounded-2xl shadow-xl p-7 max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-5">
              <MessageCircle className="w-7 h-7 text-emerald-600" />
              <h2 className="text-2xl font-bold text-emerald-800 dark:text-emerald-200">
                Mensajes Recibidos
              </h2>
            </div>
            {mensajes.length === 0 ? (
              <p className="text-emerald-500 dark:text-emerald-300">No hay mensajes recibidos.</p>
            ) : (
              <div className="grid gap-6">
                {mensajes.map((m) => (
                  <div
                    key={m.id}
                    className="bg-white/100 dark:bg-emerald-950 rounded-xl shadow p-5 border border-emerald-100 dark:border-emerald-800 relative"
                  >
                    {/* Botón de eliminar */}
                    <button
                      onClick={() => handleDeleteMensaje(m.id)}
                      className="absolute top-3 right-3 p-1 rounded-full text-red-600 hover:bg-red-100 dark:hover:bg-red-900 transition"
                      title="Eliminar mensaje"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <div className="flex flex-wrap gap-2 items-center mb-2">
                      <Mail className="w-5 h-5 text-emerald-400" />
                      <span className="font-bold text-emerald-800 dark:text-emerald-200">
                        {m.asunto}
                      </span>
                    </div>
                    <div className="mb-1 text-emerald-900 dark:text-emerald-200 text-base">
                      <span className="font-semibold">{m.nombre}</span>
                      <span> – {m.correo}</span>
                      {m.telefono && <span> – {m.telefono}</span>}
                    </div>
                    <p className="text-emerald-700 dark:text-emerald-100 mb-2">{m.mensaje}</p>
                    <p className="text-xs text-emerald-500 dark:text-emerald-300">
                      {new Date(m.fechaEnvio).toLocaleString("es-MX")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
        <br /><br /><br />
      </div>
    </>
  );
}
