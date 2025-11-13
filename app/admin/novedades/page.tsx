"use client";

import React, { useState, useEffect, ChangeEvent, FormEvent, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  getAllNodesRT,
  createNodeRT,
  updateRT,
  deleteNodeRT,
  uploadImageToStorage,
} from "@/lib/utilsRT";
import { Trash2, Edit2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

// ------ ESTILOS PARA ANIMACIONES Y VISUAL ------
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

interface Novedad {
  id: string;
  titulo: string;
  contenido: string;
  imagen?: string;
  fecha?: string;
}

const HERO_IMG =
  "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Fverde.gif?alt=media&token=add86bf8-556d-4456-8663-49dab250af8e";
const fondoGifUrl =
  "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Foscuro.avif?alt=media&token=b49e4dcf-d3db-4fb6-ab1d-6fdcb1122f85";

type ErroresNovedad = {
  titulo?: string;
  contenido?: string;
  fecha?: string;
};

export default function AdminNovedadesPage() {
  const router = useRouter();

  const [novedades, setNovedades] = useState<Novedad[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state CREAR
  const [titulo, setTitulo] = useState("");
  const [contenido, setContenido] = useState("");
  const [fecha, setFecha] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [erroresCrear, setErroresCrear] = useState<ErroresNovedad>({});
  const [crearFormValid, setCrearFormValid] = useState(false);
  const firstCrearRef = useRef<HTMLInputElement | null>(null);

  // Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitulo, setEditTitulo] = useState("");
  const [editContenido, setEditContenido] = useState("");
  const [editFecha, setEditFecha] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);
  const [erroresEditar, setErroresEditar] = useState<ErroresNovedad>({});
  const [editarFormValid, setEditarFormValid] = useState(false);
  const firstEditarRef = useRef<HTMLInputElement | null>(null);

  // Ayudas contextuales
  const ayudas = {
    titulo: "Ejemplo: Nueva norma de seguridad publicada.",
    contenido: "Ejemplo: Se publicó la NOM-XXX para protección civil.",
    fecha: "Ejemplo: 2024-07-15. Selecciona la fecha de la novedad.",
  };

  // ---- VALIDACIÓN DE NOVEDAD ----
  function validarNovedad({ titulo, contenido, fecha }: { titulo: string; contenido: string; fecha: string }) {
    const err: ErroresNovedad = {};
    if (!titulo.trim()) err.titulo = "El título es obligatorio.";
    else if (titulo.length < 5) err.titulo = "Al menos 5 caracteres.";
    if (!contenido.trim()) err.contenido = "El contenido es obligatorio.";
    else if (contenido.length < 10) err.contenido = "Mínimo 10 caracteres.";
    if (!fecha.trim()) err.fecha = "La fecha es obligatoria.";
    return err;
  }

  // ---- CARGAR NOVEDADES ----
  useEffect(() => {
    cargarNovedades();
  }, []);
  async function cargarNovedades() {
    setLoading(true);
    try {
      const lista = await getAllNodesRT("novedades");
      lista.sort((a: any, b: any) =>
        new Date(b.fecha || "").getTime() - new Date(a.fecha || "").getTime()
      );
      setNovedades(lista);
    } finally {
      setLoading(false);
    }
  }

  // ---- VALIDACIONES CREAR EN TIEMPO REAL ----
  useEffect(() => {
    const err = validarNovedad({ titulo, contenido, fecha });
    setErroresCrear(err);
    setCrearFormValid(Object.keys(err).length === 0);
  }, [titulo, contenido, fecha]);

  // ---- VALIDACIONES EDITAR EN TIEMPO REAL ----
  useEffect(() => {
    if (!isModalOpen) return;
    const err = validarNovedad({ titulo: editTitulo, contenido: editContenido, fecha: editFecha });
    setErroresEditar(err);
    setEditarFormValid(Object.keys(err).length === 0);
  }, [editTitulo, editContenido, editFecha, isModalOpen]);

  // ---- AUTOFOCUS ----
  useEffect(() => {
    if (firstCrearRef.current) firstCrearRef.current.focus();
  }, [loading]);
  useEffect(() => {
    if (isModalOpen && firstEditarRef.current) firstEditarRef.current.focus();
  }, [isModalOpen]);

  // ---- HANDLERS ----
  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setFile(e.target.files?.[0] ?? null);
  }
  function handleEditFileChange(e: ChangeEvent<HTMLInputElement>) {
    setEditFile(e.target.files?.[0] ?? null);
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const err = validarNovedad({ titulo, contenido, fecha });
    setErroresCrear(err);
    if (Object.keys(err).length > 0) {
      Object.keys(err).forEach((campo) => {
        const el = document.getElementById("crear_" + campo);
        if (el) {
          el.classList.remove("shake");
          void el.offsetWidth;
          el.classList.add("shake");
        }
      });
      return;
    }
    let urlImagen = "";
    if (file) urlImagen = await uploadImageToStorage("novedades", file);
    await createNodeRT("novedades", {
      titulo: titulo.trim(),
      contenido: contenido.trim(),
      imagen: urlImagen,
      fecha,
    });
    setTitulo("");
    setContenido("");
    setFecha("");
    setFile(null);
    cargarNovedades();
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Seguro que deseas eliminar esta novedad?")) return;
    await deleteNodeRT("novedades", id);
    cargarNovedades();
  }

  async function openEditModal(id: string) {
    const n = await getAllNodesRT("novedades").then((list) =>
      list.find((i: any) => i.id === id)
    );
    if (!n) return;
    setEditId(n.id);
    setEditTitulo(n.titulo || "");
    setEditContenido(n.contenido || "");
    setEditFecha(n.fecha || "");
    setEditFile(null);
    setIsModalOpen(true);
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editId) return;
    const err = validarNovedad({ titulo: editTitulo, contenido: editContenido, fecha: editFecha });
    setErroresEditar(err);
    if (Object.keys(err).length > 0) {
      Object.keys(err).forEach((campo) => {
        const el = document.getElementById("editar_" + campo);
        if (el) {
          el.classList.remove("shake");
          void el.offsetWidth;
          el.classList.add("shake");
        }
      });
      return;
    }
    let urlImagenEdit =
      (await getAllNodesRT("novedades")).find((i: any) => i.id === editId)
        ?.imagen || "";
    if (editFile)
      urlImagenEdit = await uploadImageToStorage("novedades", editFile);

    await updateRT(`novedades/${editId}`, {
      titulo: editTitulo.trim(),
      contenido: editContenido.trim(),
      imagen: urlImagenEdit,
      fecha: editFecha,
    });
    setIsModalOpen(false);
    cargarNovedades();
  }

  return (
    <>
      <ParpadeoEstilo />
      <div
        className="min-h-screen relative bg-cover bg-center p-0 font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif']"
        style={{ backgroundImage: `url(${fondoGifUrl})` }}
      >
        {/* Overlay esmeralda */}
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/90 via-emerald-800/60 to-emerald-900/90 z-10" />

        {/* HERO SECTION */}
        <section className="relative w-full flex items-center justify-center min-h-[310px] md:min-h-[390px] overflow-hidden mb-10">
          <img
            src={HERO_IMG}
            alt="Hero"
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
          <div className="absolute inset-0 bg-black/60 z-10" />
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
                  textShadow: "0 8px 30px #05966944, 0 4px 30px #0006"
                }}
              >
                Novedades / Noticias (Admin)
              </h1>
              <button
                onClick={() => router.push("/admin")}
                className="inline-block px-6 py-3 bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 text-white font-bold rounded-lg shadow-lg hover:shadow-emerald-700/70 transition-all text-lg mt-1"
              >
                ← Volver al Panel de Administración
              </button>
            </div>
          </div>
        </section>

        <div className="relative z-20 max-w-6xl mx-auto space-y-8 px-4">
          {/* Crear Novedad */}
          <section className="bg-white/90 dark:bg-emerald-900/90 rounded-2xl p-6 shadow-xl border-2 border-emerald-300 transition-all hover:shadow-2xl">
            <h2 className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-4">
              Agregar Nueva Novedad
            </h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">Título:</label>
                <input
                  id="crear_titulo"
                  ref={firstCrearRef}
                  type="text"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className={`mt-1 w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                    ${erroresCrear.titulo ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : crearFormValid && titulo ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                  aria-invalid={!!erroresCrear.titulo}
                  aria-describedby="crear_titulo_ayuda"
                  placeholder="Título de la novedad"
                />
                <small id="crear_titulo_ayuda" className={`block mt-1 text-xs ${erroresCrear.titulo ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                  {erroresCrear.titulo ? erroresCrear.titulo : ayudas.titulo}
                </small>
              </div>
              <div>
                <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">Contenido:</label>
                <textarea
                  id="crear_contenido"
                  value={contenido}
                  onChange={(e) => setContenido(e.target.value)}
                  rows={3}
                  className={`mt-1 w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                    ${erroresCrear.contenido ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : crearFormValid && contenido ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                  aria-invalid={!!erroresCrear.contenido}
                  aria-describedby="crear_contenido_ayuda"
                  placeholder="Contenido de la novedad"
                />
                <small id="crear_contenido_ayuda" className={`block mt-1 text-xs ${erroresCrear.contenido ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                  {erroresCrear.contenido ? erroresCrear.contenido : ayudas.contenido}
                </small>
              </div>
              <div>
                <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">Imagen (opcional):</label>
                <label className="mt-1 inline-block bg-gradient-to-r from-emerald-300 to-emerald-700 text-white px-4 py-2 rounded-lg cursor-pointer transition-all shadow hover:scale-105">
                  Seleccionar Imagen
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
              <div>
                <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">Fecha:</label>
                <input
                  id="crear_fecha"
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className={`mt-1 rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                    ${erroresCrear.fecha ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : crearFormValid && fecha ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                  aria-invalid={!!erroresCrear.fecha}
                  aria-describedby="crear_fecha_ayuda"
                />
                <small id="crear_fecha_ayuda" className={`block mt-1 text-xs ${erroresCrear.fecha ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                  {erroresCrear.fecha ? erroresCrear.fecha : ayudas.fecha}
                </small>
              </div>
              <Button
                type="submit"
                className={`bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-800 hover:from-emerald-800 hover:to-emerald-900 text-white font-semibold px-6 py-2 rounded-lg shadow-lg hover:shadow-emerald-800/60 hover:scale-105 transition-all
                  ${!crearFormValid ? "opacity-50 cursor-not-allowed" : ""}`}
                disabled={!crearFormValid}
              >
                Guardar Novedad
              </Button>
            </form>
          </section>

          {/* Listado */}
          <section>
            <h2 className="text-2xl font-bold text-emerald-100 mb-4">
              Novedades Existentes
            </h2>
            {loading ? (
              <p className="text-center text-emerald-100">Cargando...</p>
            ) : novedades.length === 0 ? (
              <p className="text-center text-emerald-100">No hay novedades.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {novedades.map((n) => (
                  <div
                    key={n.id}
                    className="bg-white/90 dark:bg-emerald-900/90 rounded-2xl p-4 shadow-lg border-2 border-emerald-300 transition-all hover:shadow-emerald-700/60 hover:scale-105 transform"
                  >
                    <h3 className="text-xl font-bold text-emerald-800 dark:text-emerald-200 mb-1">
                      {n.titulo}
                    </h3>
                    <p className="text-sm italic text-emerald-700 dark:text-emerald-300 mb-2">
                      {n.fecha}
                    </p>
                    <p className="text-emerald-900 dark:text-emerald-100 mb-3 whitespace-pre-wrap flex-grow">
                      {n.contenido}
                    </p>
                    {n.imagen && (
                      <img
                        src={n.imagen}
                        alt={n.titulo}
                        className="w-full h-40 object-cover rounded-lg mb-4"
                      />
                    )}
                    <div className="flex space-x-2">
                      <button
                        onClick={() => openEditModal(n.id)}
                        className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-800 hover:from-emerald-700 hover:to-emerald-900 text-white px-4 py-2 rounded-lg shadow-lg hover:shadow-emerald-700/60 hover:scale-105 transition-all"
                      >
                        <Edit2 className="inline-block mr-1 h-4 w-4" />
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(n.id)}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg shadow-lg hover:shadow-2xl hover:scale-105 transition-all"
                      >
                        <Trash2 className="inline-block mr-1 h-4 w-4" />
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Modal */}
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
              <div className="bg-white/90 dark:bg-emerald-900/95 rounded-2xl p-6 shadow-2xl w-full max-w-md relative border-2 border-emerald-400">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-4 right-4 text-emerald-700 dark:text-emerald-200 hover:text-emerald-900"
                >
                  <X className="h-5 w-5" />
                </button>
                <h3 className="text-xl font-bold text-emerald-800 dark:text-emerald-200 mb-4">
                  Editar Novedad
                </h3>
                <form onSubmit={handleEditSubmit} className="space-y-4">
                  <div>
                    <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">Título:</label>
                    <input
                      id="editar_titulo"
                      ref={firstEditarRef}
                      type="text"
                      value={editTitulo}
                      onChange={(e) => setEditTitulo(e.target.value)}
                      className={`mt-1 w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresEditar.titulo ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : editarFormValid && editTitulo ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresEditar.titulo}
                      aria-describedby="editar_titulo_ayuda"
                    />
                    <small id="editar_titulo_ayuda" className={`block mt-1 text-xs ${erroresEditar.titulo ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresEditar.titulo ? erroresEditar.titulo : ayudas.titulo}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">Contenido:</label>
                    <textarea
                      id="editar_contenido"
                      value={editContenido}
                      onChange={(e) => setEditContenido(e.target.value)}
                      rows={3}
                      className={`mt-1 w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresEditar.contenido ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : editarFormValid && editContenido ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresEditar.contenido}
                      aria-describedby="editar_contenido_ayuda"
                    />
                    <small id="editar_contenido_ayuda" className={`block mt-1 text-xs ${erroresEditar.contenido ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresEditar.contenido ? erroresEditar.contenido : ayudas.contenido}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">Imagen (opcional):</label>
                    <label className="mt-1 inline-block bg-gradient-to-r from-emerald-300 to-emerald-700 text-white px-4 py-2 rounded-lg cursor-pointer transition-all shadow hover:scale-105">
                      Seleccionar Imagen
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleEditFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div>
                    <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">Fecha:</label>
                    <input
                      id="editar_fecha"
                      type="date"
                      value={editFecha}
                      onChange={(e) => setEditFecha(e.target.value)}
                      className={`mt-1 rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresEditar.fecha ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : editarFormValid && editFecha ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresEditar.fecha}
                      aria-describedby="editar_fecha_ayuda"
                    />
                    <small id="editar_fecha_ayuda" className={`block mt-1 text-xs ${erroresEditar.fecha ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresEditar.fecha ? erroresEditar.fecha : ayudas.fecha}
                    </small>
                  </div>
                  <Button
                    type="submit"
                    className={`bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-800 hover:from-emerald-800 hover:to-emerald-900 text-white font-semibold px-6 py-2 rounded-lg shadow-lg hover:shadow-emerald-800/60 hover:scale-105 transition-all
                      ${!editarFormValid ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={!editarFormValid}
                  >
                    Guardar Cambios
                  </Button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
