"use client";

import { useState, useEffect, useRef, ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  getAllNodesRT,
  createNodeRT,
  updateRT,
  deleteNodeRT,
  uploadImageToStorage,
  getOnceRT,
} from "@/lib/utilsRT";
import { List, Edit2, Trash2, X } from "lucide-react";

// ANIMACIÓN PARPADEO HOVER LENTO Y SHAKE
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
    @keyframes shake {
      0% { transform: translateX(0); }
      20% { transform: translateX(-6px); }
      40% { transform: translateX(6px); }
      60% { transform: translateX(-4px); }
      80% { transform: translateX(4px); }
      100% { transform: translateX(0); }
    }
    .shake { animation: shake 0.25s linear 1; }
  `}</style>
);

interface Service {
  id: string;
  titulo: string;
}

interface Testimonio {
  id: string;
  nombre: string;
  imagenEmprendedor?: string;
  cargo?: string;
  comentario?: string;
  calificacion?: number;
}

export default function AdminTestimoniosPage() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<string>("");

  // testimonios list
  const [testimonios, setTestimonios] = useState<Testimonio[]>([]);

  // create form
  const [nombre, setNombre] = useState("");
  const [cargo, setCargo] = useState("");
  const [comentario, setComentario] = useState("");
  const [calificacion, setCalificacion] = useState(3);
  const [file, setFile] = useState<File | null>(null);

  // Validaciones creación
  const [errores, setErrores] = useState<{ [k: string]: string }>({});
  const [formValido, setFormValido] = useState(false);
  const firstRef = useRef<HTMLInputElement | null>(null);

  // Ayudas contextuales
  const ayudas = {
    nombre: "Nombre real del cliente. Ej: Juan Pérez",
    comentario: "Breve opinión o experiencia (min. 10 caracteres)",
    calificacion: "Selecciona de 1 a 5 estrellas",
  };

  // edit modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editId, setEditId] = useState<string>("");
  const [editNombre, setEditNombre] = useState("");
  const [editCargo, setEditCargo] = useState("");
  const [editComentario, setEditComentario] = useState("");
  const [editCalificacion, setEditCalificacion] = useState(3);
  const [editFile, setEditFile] = useState<File | null>(null);

  // Validaciones edición
  const [erroresEditar, setErroresEditar] = useState<{ [k: string]: string }>({});
  const [formEditarValido, setFormEditarValido] = useState(false);
  const firstEditRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    getAllNodesRT("servicios").then(setServices);
  }, []);

  useEffect(() => {
    if (!selectedService) {
      setTestimonios([]);
      return;
    }
    loadTestimonios();
  }, [selectedService]);

  async function loadTestimonios() {
    const list = await getAllNodesRT(`servicios/${selectedService}/testimonios`);
    setTestimonios(list);
  }

  // Validaciones en tiempo real - CREACIÓN
  useEffect(() => {
    const errs: { [k: string]: string } = {};
    if (!nombre.trim()) errs.nombre = "El nombre es obligatorio.";
    else if (!/^[\w\sÁÉÍÓÚáéíóúüÜñÑ'.-]{3,}/.test(nombre)) errs.nombre = "Solo letras y mínimo 3 caracteres.";
    if (!comentario.trim() || comentario.length < 10) errs.comentario = "El comentario debe tener mínimo 10 caracteres.";
    setErrores(errs);
    setFormValido(Object.keys(errs).length === 0 && nombre && comentario.length >= 10);
  }, [nombre, comentario, calificacion, file]);

  // Validaciones en tiempo real - EDICIÓN
  useEffect(() => {
    const errs: { [k: string]: string } = {};
    if (!editNombre.trim()) errs.nombre = "El nombre es obligatorio.";
    else if (!/^[\w\sÁÉÍÓÚáéíóúüÜñÑ'.-]{3,}/.test(editNombre)) errs.nombre = "Solo letras y mínimo 3 caracteres.";
    if (!editComentario.trim() || editComentario.length < 10) errs.comentario = "El comentario debe tener mínimo 10 caracteres.";
    setErroresEditar(errs);
    setFormEditarValido(Object.keys(errs).length === 0 && editNombre && editComentario.length >= 10);
  }, [editNombre, editComentario, editCalificacion, editFile]);

  useEffect(() => {
    if (firstRef.current) firstRef.current.focus();
  }, [selectedService]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!formValido) return setErrores((prev) => ({ ...prev, form: "Corrige los campos resaltados." }));
    if (!selectedService) return;

    let imagenEmprendedor = "";
    if (file) {
      imagenEmprendedor = await uploadImageToStorage("testimonios", file);
    }

    await createNodeRT(`servicios/${selectedService}/testimonios`, {
      nombre: nombre.trim(),
      imagenEmprendedor,
      cargo: cargo.trim(),
      comentario: comentario.trim(),
      calificacion,
    });
    setNombre("");
    setCargo("");
    setComentario("");
    setCalificacion(3);
    setFile(null);
    setErrores({});
    setFormValido(false);
    loadTestimonios();
    if (firstRef.current) firstRef.current.focus();
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Seguro que deseas eliminar este testimonio?")) return;
    await deleteNodeRT(`servicios/${selectedService}/testimonios`, id);
    loadTestimonios();
  }

  function openEdit(t: Testimonio) {
    setEditId(t.id);
    setEditNombre(t.nombre);
    setEditCargo(t.cargo || "");
    setEditComentario(t.comentario || "");
    setEditCalificacion(t.calificacion || 3);
    setEditFile(null);
    setIsEditOpen(true);
    setTimeout(() => {
      if (firstEditRef.current) firstEditRef.current.focus();
    }, 300);
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!formEditarValido) return setErroresEditar((prev) => ({ ...prev, form: "Corrige los campos resaltados." }));
    let imagenEmprendedor = "";
    try {
      const prev = await getOnceRT(`servicios/${selectedService}/testimonios/${editId}`);
      imagenEmprendedor = prev.imagenEmprendedor || "";
    } catch {}
    if (editFile) {
      imagenEmprendedor = await uploadImageToStorage("testimonios", editFile);
    }

    await updateRT(`servicios/${selectedService}/testimonios/${editId}`, {
      nombre: editNombre.trim(),
      imagenEmprendedor,
      cargo: editCargo.trim(),
      comentario: editComentario.trim(),
      calificacion: editCalificacion,
    });
    setIsEditOpen(false);
    setErroresEditar({});
    setFormEditarValido(false);
    loadTestimonios();
  }

  // HERO & fondo gris
  const HERO_IMG =
    "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Fverde.gif?alt=media&token=add86bf8-556d-4456-8663-49dab250af8e";
  const fondoGifUrl =
    "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Foscuro.avif?alt=media&token=b49e4dcf-d3db-4fb6-ab1d-6fdcb1122f85";

  return (
    <>
      <ParpadeoEstilo />
      <div
        className="min-h-screen relative bg-cover bg-center py-0"
        style={{ backgroundImage: `url(${fondoGifUrl})` }}
      >
        {/* HERO SECTION */}
        <section className="relative w-full flex items-center justify-center min-h-[310px] md:min-h-[390px] overflow-hidden mb-10">
          {/* Fondo hero */}
          <img
            src={HERO_IMG}
            alt="Hero"
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
          {/* Card Glass Hero */}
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
                Testimonios por Servicio
              </h1>
              <button
                onClick={() => router.push("/admin")}
                className="inline-block px-6 py-3 bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-700 text-white font-bold rounded-lg shadow-lg hover:shadow-emerald-800/50 transition-all text-lg mt-1"
              >
                ← Volver al Panel de Administración
              </button>
            </div>
          </div>
        </section>

        {/* CONTENIDO PRINCIPAL */}
        {/* Overlay verde */}
          <div className="absolute inset-0 bg-emerald-900/60 z-10" />
        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-white">
          {/* Menú desplegable estilizado */}
          <div className="max-w-lg mx-auto mb-8">
            <label className="block text-xl font-bold text-emerald-200 mb-2 flex items-center gap-2">
              <List className="w-6 h-6 text-emerald-300" /> Selecciona el servicio:
            </label>
            <div className="relative">
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="block w-full appearance-none bg-white/90 dark:bg-emerald-900/90 border-2 border-emerald-300 text-emerald-900 dark:text-white font-semibold rounded-xl px-5 py-3 text-lg shadow-md focus:ring-2 focus:ring-emerald-500 transition-all"
              >
                <option value=""> Selecciona un servicio </option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.titulo}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-emerald-300">
                ▼
              </span>
            </div>
          </div>

          {/* Formulario agregar testimonio */}
          {selectedService && (
            <>
              <section className="mb-10 bg-white/95 dark:bg-emerald-900/95 rounded-2xl shadow-xl p-8 max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold text-emerald-700 dark:text-emerald-100 mb-6">Agregar Testimonio</h2>
                <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-lg font-bold text-emerald-700 dark:text-emerald-200 mb-2">
                      Nombre del emprendedor:
                    </label>
                    <input
                      ref={firstRef}
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${errores.nombre ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : formValido && nombre ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      placeholder="Nombre del cliente"
                      aria-invalid={!!errores.nombre}
                      aria-describedby="ayuda_nombre"
                    />
                    <small id="ayuda_nombre" className={`block mt-1 text-xs ${errores.nombre ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {errores.nombre ? errores.nombre : ayudas.nombre}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-700 dark:text-emerald-200 mb-2">
                      Imagen del emprendedor:
                    </label>
                    <label className="mt-1 inline-block w-full bg-emerald-400 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg cursor-pointer transition-all shadow hover:shadow-lg hover:brightness-125 hover:shadow-xl text-center parpadeo-hover">
                      Seleccionar Imagen
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => e.target.files && setFile(e.target.files[0])}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-700 dark:text-emerald-200 mb-2">
                      Cargo / Título:
                    </label>
                    <input
                      type="text"
                      value={cargo}
                      onChange={(e) => setCargo(e.target.value)}
                      className="w-full rounded-lg border-2 border-emerald-300 bg-gray-50 dark:bg-emerald-950 px-4 py-2"
                      placeholder="Cargo / Título"
                    />
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-700 dark:text-emerald-200 mb-2">
                      Comentario:
                    </label>
                    <textarea
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                      rows={2}
                      className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${errores.comentario ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : formValido && comentario ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!errores.comentario}
                      aria-describedby="ayuda_comentario"
                      placeholder="Comentario"
                    />
                    <small id="ayuda_comentario" className={`block mt-1 text-xs ${errores.comentario ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {errores.comentario ? errores.comentario : ayudas.comentario}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-700 dark:text-emerald-200 mb-2">
                      Calificación:
                    </label>
                    <select
                      value={calificacion}
                      onChange={(e) => setCalificacion(Number(e.target.value))}
                      className="w-full rounded-lg border-2 border-emerald-300 bg-gray-50 dark:bg-emerald-950 px-4 py-2"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} ⭐
                        </option>
                      ))}
                    </select>
                    <small className="block mt-1 text-xs text-emerald-600 dark:text-emerald-200">
                      {ayudas.calificacion}
                    </small>
                  </div>
                  <div className="md:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className={`parpadeo-hover bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-900 hover:to-emerald-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-emerald-900/80 transition-all text-lg
                        ${!formValido ? "opacity-50 cursor-not-allowed" : ""}`}
                      disabled={!formValido}
                    >
                      Guardar Testimonio
                    </button>
                  </div>
                </form>
              </section>

              {/* List testimonios */}
              <section className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {testimonios.length === 0 ? (
                  <p className="text-white/80 text-lg col-span-full">
                    No hay testimonios aún.
                  </p>
                ) : (
                  testimonios.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white/90 dark:bg-emerald-900/90 rounded-2xl shadow-xl p-6 flex flex-col items-center hover:scale-105 transition-all"
                    >
                      {t.imagenEmprendedor && (
                        <img
                          src={t.imagenEmprendedor}
                          alt={t.nombre}
                          className="mb-3 rounded-full object-cover h-24 w-24 border-4 border-emerald-300"
                        />
                      )}
                      <h3 className="text-xl font-bold text-emerald-800 dark:text-emerald-200 mb-2">
                        {t.nombre} {t.cargo && <span className="text-emerald-600 dark:text-emerald-400 text-base">({t.cargo})</span>}
                      </h3>
                      <p className="text-emerald-900 dark:text-emerald-100 mb-2 text-center">
                        {t.comentario}
                      </p>
                      <p className="text-base text-yellow-500 mb-4">
                        Calificación: {t.calificacion} <span className="text-yellow-400">★</span>
                      </p>
                      <div className="flex gap-2 w-full justify-center">
                        <button
                          onClick={() => openEdit(t)}
                          className="parpadeo-hover flex-1 bg-gradient-to-r from-emerald-600 to-emerald-800 hover:from-emerald-700 hover:to-emerald-900 text-white text-base rounded-lg shadow transition-all px-4 py-2"
                        >
                          <Edit2 className="inline-block mr-1 h-4 w-4" />
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="parpadeo-hover flex-1 bg-red-500 hover:bg-red-600 text-white text-base rounded-lg shadow transition-all px-4 py-2"
                        >
                          <Trash2 className="inline-block mr-1 h-4 w-4" />
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </section>
            </>
          )}

          {/* Edit Modal */}
          {isEditOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
              <div className="bg-white/95 dark:bg-emerald-900/95 rounded-2xl shadow-2xl w-full max-w-md p-6 relative border-2 border-emerald-400">
                <button
                  onClick={() => setIsEditOpen(false)}
                  className="absolute top-4 right-4 text-emerald-700 dark:text-emerald-200 hover:text-emerald-900"
                >
                  <X className="h-5 w-5" />
                </button>
                <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-4">Editar Testimonio</h3>
                <form onSubmit={handleEditSubmit} className="space-y-4">
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                      Nombre del emprendedor:
                    </label>
                    <input
                      ref={firstEditRef}
                      type="text"
                      value={editNombre}
                      onChange={(e) => setEditNombre(e.target.value)}
                      className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresEditar.nombre ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : formEditarValido && editNombre ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresEditar.nombre}
                      aria-describedby="ayuda_edit_nombre"
                    />
                    <small id="ayuda_edit_nombre" className={`block mt-1 text-xs ${erroresEditar.nombre ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresEditar.nombre ? erroresEditar.nombre : ayudas.nombre}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                      Imagen:
                    </label>
                    <label className="mt-1 inline-block w-full bg-emerald-400 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg cursor-pointer transition-all shadow hover:shadow-lg hover:brightness-125 hover:shadow-xl text-center parpadeo-hover">
                      Seleccionar Imagen
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => e.target.files && setEditFile(e.target.files[0])}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                      Cargo:
                    </label>
                    <input
                      type="text"
                      value={editCargo}
                      onChange={(e) => setEditCargo(e.target.value)}
                      className="w-full rounded-lg border-2 border-emerald-300 bg-gray-50 dark:bg-emerald-950 px-4 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                      Comentario:
                    </label>
                    <textarea
                      value={editComentario}
                      onChange={(e) => setEditComentario(e.target.value)}
                      rows={2}
                      className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresEditar.comentario ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : formEditarValido && editComentario ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresEditar.comentario}
                      aria-describedby="ayuda_edit_comentario"
                    />
                    <small id="ayuda_edit_comentario" className={`block mt-1 text-xs ${erroresEditar.comentario ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresEditar.comentario ? erroresEditar.comentario : ayudas.comentario}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                      Calificación:
                    </label>
                    <select
                      value={editCalificacion}
                      onChange={(e) => setEditCalificacion(Number(e.target.value))}
                      className="w-full rounded-lg border-2 border-emerald-300 bg-gray-50 dark:bg-emerald-950 px-4 py-2"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} ⭐
                        </option>
                      ))}
                    </select>
                    <small className="block mt-1 text-xs text-emerald-600 dark:text-emerald-200">
                      {ayudas.calificacion}
                    </small>
                  </div>
                  <button
                    type="submit"
                    className={`parpadeo-hover bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-900 hover:to-emerald-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-emerald-900/80 transition-all text-lg
                      ${!formEditarValido ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={!formEditarValido}
                  >
                    Guardar Cambios
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
