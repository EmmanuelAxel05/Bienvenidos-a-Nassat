"use client";

import React, { useEffect, useState, ChangeEvent, FormEvent, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  getAllNodesRT,
  getOnceRT,
  createNodeRT,
  updateRT,
  deleteNodeRT,
  uploadImageToStorage,
} from "@/lib/utilsRT";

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

// Cambiado a hero verde animado
const HERO_IMG =
  "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Fverde.gif?alt=media&token=add86bf8-556d-4456-8663-49dab250af8e";
const fondoGifUrl =
  "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Foscuro.avif?alt=media&token=b49e4dcf-d3db-4fb6-ab1d-6fdcb1122f85";

interface Servicio {
  id: string;
  titulo: string;
  descripcionBreve: string;
  descripcionCompleta?: string;
  imagen?: string;
}

type ErroresServicio = {
  titulo?: string;
  descripcionBreve?: string;
  descripcionCompleta?: string;
  imagen?: string;
};

export default function AdminServiciosPage() {
  const router = useRouter();
  const ADMIN_TOKEN = "AQL!T.I-udgyvuV-BL";

  useEffect(() => {
    const tokenGuardado = localStorage.getItem("adminToken");
    if (tokenGuardado !== ADMIN_TOKEN) {
      router.push("/admin/login");
    }
  }, [router]);

  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState(true);

  // CREAR SERVICIO
  const [nuevoTitulo, setNuevoTitulo] = useState("");
  const [nuevaDescBreve, setNuevaDescBreve] = useState("");
  const [nuevaDescCompleta, setNuevaDescCompleta] = useState("");
  const [nuevoArchivo, setNuevoArchivo] = useState<File | null>(null);
  const [erroresCrear, setErroresCrear] = useState<ErroresServicio>({});
  const [crearFormValid, setCrearFormValid] = useState(false);
  const firstCrearRef = useRef<HTMLInputElement | null>(null);

  // EDITAR SERVICIO
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editarId, setEditarId] = useState("");
  const [editarTitulo, setEditarTitulo] = useState("");
  const [editarDescBreve, setEditarDescBreve] = useState("");
  const [editarDescCompleta, setEditarDescCompleta] = useState("");
  const [editarArchivo, setEditarArchivo] = useState<File | null>(null);
  const [editarImagenURL, setEditarImagenURL] = useState("");
  const [erroresEditar, setErroresEditar] = useState<ErroresServicio>({});
  const [editarFormValid, setEditarFormValid] = useState(false);
  const firstEditarRef = useRef<HTMLInputElement | null>(null);

  // --------- AYUDAS ---------
  const ayudas = {
    titulo: "Ejemplo: Inspección ambiental en obra civil.",
    descripcionBreve: "Ejemplo: Asesoría especializada para el sector industrial.",
    descripcionCompleta: "Opcional: Detalla los servicios, proceso o alcances.",
    imagen: "Formato: .jpg, .png o .webp (Opcional pero recomendable)"
  };

  // --------- VALIDACIÓN GENÉRICA DE CAMPOS ---------
  function validarServicio({ titulo, descripcionBreve, descripcionCompleta }: { titulo: string; descripcionBreve: string; descripcionCompleta: string; }) {
    const err: ErroresServicio = {};
    if (!titulo.trim()) err.titulo = "El título es obligatorio.";
    else if (titulo.length < 5) err.titulo = "El título debe tener mínimo 5 caracteres.";
    if (!descripcionBreve.trim()) err.descripcionBreve = "La descripción breve es obligatoria.";
    else if (descripcionBreve.length < 10) err.descripcionBreve = "Mínimo 10 caracteres.";
    if (descripcionCompleta && descripcionCompleta.length < 15)
      err.descripcionCompleta = "Si agregas una descripción completa, usa al menos 15 caracteres.";
    return err;
  }

  // --------- CARGAR SERVICIOS ---------
  const cargarServicios = async () => {
    setCargando(true);
    try {
      const arr = await getAllNodesRT("servicios");
      setServicios(arr as Servicio[]);
    } catch {
      setServicios([]);
    }
    setCargando(false);
  };

  useEffect(() => {
    cargarServicios();
  }, []);

  useEffect(() => {
    const err = validarServicio({
      titulo: nuevoTitulo,
      descripcionBreve: nuevaDescBreve,
      descripcionCompleta: nuevaDescCompleta,
    });
    setErroresCrear(err);
    setCrearFormValid(Object.keys(err).length === 0);
  }, [nuevoTitulo, nuevaDescBreve, nuevaDescCompleta]);

  useEffect(() => {
    if (!modalAbierto) return;
    const err = validarServicio({
      titulo: editarTitulo,
      descripcionBreve: editarDescBreve,
      descripcionCompleta: editarDescCompleta,
    });
    setErroresEditar(err);
    setEditarFormValid(Object.keys(err).length === 0);
  }, [editarTitulo, editarDescBreve, editarDescCompleta, modalAbierto]);

  useEffect(() => {
    if (firstCrearRef.current) firstCrearRef.current.focus();
  }, [cargando]);
  useEffect(() => {
    if (modalAbierto && firstEditarRef.current) firstEditarRef.current.focus();
  }, [modalAbierto]);

  const handleArchivoChange = (e: ChangeEvent<HTMLInputElement>) => {
    setNuevoArchivo(e.target.files?.[0] ?? null);
  };

  const handleCrearServicio = async (e: FormEvent) => {
    e.preventDefault();
    const err = validarServicio({
      titulo: nuevoTitulo,
      descripcionBreve: nuevaDescBreve,
      descripcionCompleta: nuevaDescCompleta,
    });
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
    if (nuevoArchivo) {
      try {
        urlImagen = await uploadImageToStorage("servicios", nuevoArchivo);
      } catch {
        alert("Error al subir imagen.");
      }
    }
    await createNodeRT("servicios", {
      titulo: nuevoTitulo.trim(),
      descripcionBreve: nuevaDescBreve.trim(),
      descripcionCompleta: nuevaDescCompleta.trim(),
      imagen: urlImagen,
    });
    setNuevoTitulo("");
    setNuevaDescBreve("");
    setNuevaDescCompleta("");
    setNuevoArchivo(null);
    cargarServicios();
  };

  const handleEditarArchivoChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEditarArchivo(e.target.files?.[0] ?? null);
  };

  const handleMostrarModalEditar = async (id: string) => {
    const s = (await getOnceRT(`servicios/${id}`)) as Servicio;
    setEditarId(id);
    setEditarTitulo(s.titulo);
    setEditarDescBreve(s.descripcionBreve);
    setEditarDescCompleta(s.descripcionCompleta ?? "");
    setEditarImagenURL(s.imagen ?? "");
    setModalAbierto(true);
  };

  const handleEditarSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const err = validarServicio({
      titulo: editarTitulo,
      descripcionBreve: editarDescBreve,
      descripcionCompleta: editarDescCompleta,
    });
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

    let urlImagenEdit = editarImagenURL;
    if (editarArchivo) {
      try {
        urlImagenEdit = await uploadImageToStorage("servicios", editarArchivo);
      } catch {}
    }
    await updateRT(`servicios/${editarId}`, {
      titulo: editarTitulo.trim(),
      descripcionBreve: editarDescBreve.trim(),
      descripcionCompleta: editarDescCompleta.trim(),
      imagen: urlImagenEdit,
    });
    setModalAbierto(false);
    cargarServicios();
  };

  const handleCerrarModal = () => setModalAbierto(false);

  const handleEliminarServicio = async (id: string) => {
    if (confirm("¿Eliminar este servicio?")) {
      await deleteNodeRT("servicios", id);
      cargarServicios();
    }
  };

  return (
    <>
      <ParpadeoEstilo />
      <div
        className="min-h-screen relative bg-cover bg-center py-0 font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif'] transition-all"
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
                  fontSize: "clamp(2.2rem, 6vw, 3.5rem)",
                  lineHeight: "1.08",
                  letterSpacing: "-.02em",
                  color: "#059669",
                  fontFamily: "'Montserrat','Poppins','Segoe UI',Arial,sans-serif",
                  textShadow: "0 8px 30px #05966944, 0 4px 30px #0006"
                }}
              >
                Catálogo de Servicios
              </h1>
              <button
                onClick={() => router.push("/admin")}
                className="inline-block px-6 py-3 bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 text-white font-bold rounded-lg shadow-lg hover:shadow-emerald-700/70 parpadeo-hover transition-all text-lg mt-1"
              >
                ← Volver al Panel de Administración
              </button>
            </div>
          </div>
        </section>

        {/* FORMULARIO DE CREACIÓN */}
        <div className="relative z-20 container mx-auto px-4 text-center">
          <section className="mt-8 p-6 bg-white/90 dark:bg-emerald-900/90 rounded-2xl shadow-xl border-2 border-emerald-300">
            <h2 className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-6">
              Crear Nuevo Servicio
            </h2>
            <form onSubmit={handleCrearServicio} className="space-y-6">
              <div className="space-y-2 text-left">
                <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">
                  Título
                </label>
                <input
                  id="crear_titulo"
                  ref={firstCrearRef}
                  type="text"
                  value={nuevoTitulo}
                  onChange={(e) => setNuevoTitulo(e.target.value)}
                  className={`w-full p-3 rounded-lg border-2 transition-all
                    ${erroresCrear.titulo ? "border-red-600 shake" : crearFormValid && nuevoTitulo ? "border-emerald-600" : "border-emerald-300"}
                    focus:ring-2 ${erroresCrear.titulo ? "focus:ring-red-500" : "focus:ring-emerald-400"}
                    font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif']`}
                  aria-invalid={!!erroresCrear.titulo}
                  aria-describedby="crear_titulo_ayuda"
                />
                <small
                  id="crear_titulo_ayuda"
                  className={`block mt-1 text-xs ${erroresCrear.titulo ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}
                >
                  {erroresCrear.titulo ? erroresCrear.titulo : ayudas.titulo}
                </small>
              </div>
              <div className="space-y-2 text-left">
                <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">
                  Descripción Breve
                </label>
                <input
                  id="crear_descripcionBreve"
                  type="text"
                  value={nuevaDescBreve}
                  onChange={(e) => setNuevaDescBreve(e.target.value)}
                  className={`w-full p-3 rounded-lg border-2 transition-all
                    ${erroresCrear.descripcionBreve ? "border-red-600 shake" : crearFormValid && nuevaDescBreve ? "border-emerald-600" : "border-emerald-300"}
                    focus:ring-2 ${erroresCrear.descripcionBreve ? "focus:ring-red-500" : "focus:ring-emerald-400"}
                    font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif']`}
                  aria-invalid={!!erroresCrear.descripcionBreve}
                  aria-describedby="crear_descripcionBreve_ayuda"
                />
                <small
                  id="crear_descripcionBreve_ayuda"
                  className={`block mt-1 text-xs ${erroresCrear.descripcionBreve ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}
                >
                  {erroresCrear.descripcionBreve ? erroresCrear.descripcionBreve : ayudas.descripcionBreve}
                </small>
              </div>
              <div className="space-y-2 text-left">
                <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">
                  Imagen
                </label>
                <label className="block w-full py-3 bg-gradient-to-r from-emerald-300 to-emerald-700 text-white text-center rounded-lg cursor-pointer hover:shadow-2xl hover:animate-pulse transition-all">
                  Seleccionar Archivo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleArchivoChange}
                    className="hidden"
                  />
                </label>
                <small className="block mt-1 text-xs text-emerald-600 dark:text-emerald-200">
                  {ayudas.imagen}
                </small>
              </div>
              <div className="space-y-2 text-left">
                <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">
                  Descripción Completa
                </label>
                <textarea
                  id="crear_descripcionCompleta"
                  value={nuevaDescCompleta}
                  onChange={(e) => setNuevaDescCompleta(e.target.value)}
                  rows={4}
                  className={`w-full p-3 rounded-lg border-2 transition-all
                    ${erroresCrear.descripcionCompleta ? "border-red-600 shake" : crearFormValid && nuevaDescCompleta ? "border-emerald-600" : "border-emerald-300"}
                    focus:ring-2 ${erroresCrear.descripcionCompleta ? "focus:ring-red-500" : "focus:ring-emerald-400"}
                    font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif']`}
                  aria-invalid={!!erroresCrear.descripcionCompleta}
                  aria-describedby="crear_descripcionCompleta_ayuda"
                />
                <small
                  id="crear_descripcionCompleta_ayuda"
                  className={`block mt-1 text-xs ${erroresCrear.descripcionCompleta ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}
                >
                  {erroresCrear.descripcionCompleta ? erroresCrear.descripcionCompleta : ayudas.descripcionCompleta}
                </small>
              </div>
              <button
                type="submit"
                className={`w-full py-3 font-bold text-white bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-800 rounded-lg shadow-lg hover:shadow-emerald-800/70 hover:animate-pulse transition-all
                  ${!crearFormValid ? "opacity-50 cursor-not-allowed" : ""}`}
                disabled={!crearFormValid}
              >
                Guardar Servicio
              </button>
            </form>
          </section>

          {/* SERVICIOS EXISTENTES */}
          <section className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            {cargando ? (
              <p className="text-white">Cargando servicios…</p>
            ) : servicios.length === 0 ? (
              <p className="text-white">No hay servicios registrados.</p>
            ) : (
              servicios.map((s) => (
                <div
                  key={s.id}
                  className="p-6 bg-white/90 dark:bg-emerald-900/90 text-emerald-900 dark:text-emerald-100 rounded-2xl shadow-lg hover:shadow-emerald-700/60 hover:scale-105 transform transition-all border-2 border-emerald-300"
                >
                  <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-3 text-center">
                    {s.titulo}
                  </h3>
                  <p className="text-emerald-700 dark:text-emerald-300 mb-4 text-center">
                    {s.descripcionBreve}
                  </p>
                  {s.imagen && (
                    <img
                      src={s.imagen}
                      alt={s.titulo}
                      className="w-full h-40 object-cover rounded-lg mb-4"
                    />
                  )}
                  <p className="text-emerald-600 dark:text-emerald-200 line-clamp-3 mb-6">
                    {s.descripcionCompleta}
                  </p>
                  <div className="flex space-x-4">
                    <button
                      onClick={() => handleMostrarModalEditar(s.id)}
                      className="flex-1 py-2 font-semibold text-white bg-gradient-to-r from-emerald-600 to-emerald-800 rounded-lg hover:bg-emerald-800 transition-all"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleEliminarServicio(s.id)}
                      className="flex-1 py-2 font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-all"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* MODAL DE EDICIÓN */}
          {modalAbierto && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/70 z-50">
              <div className="bg-white/90 dark:bg-emerald-900/95 p-6 rounded-2xl shadow-2xl w-full max-w-lg border-2 border-emerald-400">
                <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-4 text-center">
                  Editar Servicio
                </h3>
                <form onSubmit={handleEditarSubmit} className="space-y-6">
                  <input type="hidden" value={editarId} />
                  <div className="space-y-2 text-left">
                    <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">
                      Título
                    </label>
                    <input
                      id="editar_titulo"
                      ref={firstEditarRef}
                      type="text"
                      value={editarTitulo}
                      onChange={(e) => setEditarTitulo(e.target.value)}
                      className={`w-full p-3 rounded-lg border-2 transition-all
                        ${erroresEditar.titulo ? "border-red-600 shake" : editarFormValid && editarTitulo ? "border-emerald-600" : "border-emerald-300"}
                        focus:ring-2 ${erroresEditar.titulo ? "focus:ring-red-500" : "focus:ring-emerald-400"}
                        font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif']`}
                      aria-invalid={!!erroresEditar.titulo}
                      aria-describedby="editar_titulo_ayuda"
                    />
                    <small
                      id="editar_titulo_ayuda"
                      className={`block mt-1 text-xs ${erroresEditar.titulo ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}
                    >
                      {erroresEditar.titulo ? erroresEditar.titulo : ayudas.titulo}
                    </small>
                  </div>
                  <div className="space-y-2 text-left">
                    <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">
                      Descripción Breve
                    </label>
                    <input
                      id="editar_descripcionBreve"
                      type="text"
                      value={editarDescBreve}
                      onChange={(e) => setEditarDescBreve(e.target.value)}
                      className={`w-full p-3 rounded-lg border-2 transition-all
                        ${erroresEditar.descripcionBreve ? "border-red-600 shake" : editarFormValid && editarDescBreve ? "border-emerald-600" : "border-emerald-300"}
                        focus:ring-2 ${erroresEditar.descripcionBreve ? "focus:ring-red-500" : "focus:ring-emerald-400"}
                        font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif']`}
                      aria-invalid={!!erroresEditar.descripcionBreve}
                      aria-describedby="editar_descripcionBreve_ayuda"
                    />
                    <small
                      id="editar_descripcionBreve_ayuda"
                      className={`block mt-1 text-xs ${erroresEditar.descripcionBreve ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}
                    >
                      {erroresEditar.descripcionBreve ? erroresEditar.descripcionBreve : ayudas.descripcionBreve}
                    </small>
                  </div>
                  <div className="space-y-2 text-left">
                    <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">
                      Imagen Nueva
                    </label>
                    <label className="block w-full py-3 bg-gradient-to-r from-emerald-300 to-emerald-700 text-white text-center rounded-lg cursor-pointer hover:shadow-2xl hover:animate-pulse transition-all">
                      Seleccionar Archivo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleEditarArchivoChange}
                        className="hidden"
                      />
                    </label>
                    <small className="block mt-1 text-xs text-emerald-600 dark:text-emerald-200">
                      {ayudas.imagen}
                    </small>
                  </div>
                  <div className="space-y-2 text-left">
                    <label className="block text-lg font-semibold text-emerald-900 dark:text-emerald-100">
                      Descripción Completa
                    </label>
                    <textarea
                      id="editar_descripcionCompleta"
                      value={editarDescCompleta}
                      onChange={(e) => setEditarDescCompleta(e.target.value)}
                      rows={4}
                      className={`w-full p-3 rounded-lg border-2 transition-all
                        ${erroresEditar.descripcionCompleta ? "border-red-600 shake" : editarFormValid && editarDescCompleta ? "border-emerald-600" : "border-emerald-300"}
                        focus:ring-2 ${erroresEditar.descripcionCompleta ? "focus:ring-red-500" : "focus:ring-emerald-400"}
                        font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif']`}
                      aria-invalid={!!erroresEditar.descripcionCompleta}
                      aria-describedby="editar_descripcionCompleta_ayuda"
                    />
                    <small
                      id="editar_descripcionCompleta_ayuda"
                      className={`block mt-1 text-xs ${erroresEditar.descripcionCompleta ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}
                    >
                      {erroresEditar.descripcionCompleta ? erroresEditar.descripcionCompleta : ayudas.descripcionCompleta}
                    </small>
                  </div>
                  <div className="flex justify-end space-x-4">
                    <button
                      type="button"
                      onClick={handleCerrarModal}
                      className="px-4 py-2 font-semibold text-emerald-900 bg-white rounded-lg border-2 border-emerald-700 hover:bg-emerald-100 transition-all"
                    >Cancelar</button>
                    <button
                      type="submit"
                      className={`px-4 py-2 font-semibold text-white bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-800 rounded-lg shadow-lg hover:shadow-emerald-800/70 hover:animate-pulse transition-all
                        ${!editarFormValid ? "opacity-50 cursor-not-allowed" : ""}`}
                      disabled={!editarFormValid}
                    >Guardar Cambios</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
