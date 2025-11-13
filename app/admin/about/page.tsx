"use client";

import { useState, useEffect, ChangeEvent, FormEvent, useRef } from "react";
import {
  getOnceRT,
  createNodeRT,
  updateRT,
  getAllNodesRT,
  deleteNodeRT,
  uploadImageToStorage,
} from "@/lib/utilsRT";
import { useRouter } from "next/navigation";
import { X, Edit2, Trash2 } from "lucide-react";

// Animación y shake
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

interface Historia {
  tituloHistoria?: string;
  textoHistoria?: string;
}
interface Valor {
  id: string;
  titulo: string;
  descripcionBreve: string;
}
interface Miembro {
  id: string;
  imagen?: string;
  nombre: string;
  cargo?: string;
  descripcion?: string;
}

const ayudasValor = {
  titulo: "Ejemplo: Responsabilidad, Honestidad, Compromiso, etc.",
  descripcionBreve: "Breve descripción del valor (mín. 8 caracteres).",
};
const ayudasMiembro = {
  nombre: "Ejemplo: Juan Pérez",
  cargo: "Opcional. Ejemplo: Coordinador de Seguridad.",
  descripcion: "Descripción breve del miembro o su función.",
};

type ErroresValor = { titulo?: string; descripcionBreve?: string; };
type ErroresMiembro = { nombre?: string; };

export default function AdminAboutPage() {
  const router = useRouter();

  // 1. Historia
  const ID_HISTORIA = "historiaUnica";
  const [historia, setHistoria] = useState<Historia>({});
  const [tituloHistoria, setTituloHistoria] = useState("");
  const [textoHistoria, setTextoHistoria] = useState("");

  // 2. Valores
  const [valores, setValores] = useState<Valor[]>([]);
  const [valorTitulo, setValorTitulo] = useState("");
  const [valorDescripcion, setValorDescripcion] = useState("");
  const [erroresValor, setErroresValor] = useState<ErroresValor>({});
  const [valorFormValid, setValorFormValid] = useState(false);
  const firstValorRef = useRef<HTMLInputElement | null>(null);

  // Editar Valor
  const [isValorModalOpen, setIsValorModalOpen] = useState(false);
  const [editValorId, setEditValorId] = useState<string | null>(null);
  const [editValorTitulo, setEditValorTitulo] = useState("");
  const [editValorDescripcion, setEditValorDescripcion] = useState("");
  const [erroresValorEditar, setErroresValorEditar] = useState<ErroresValor>({});
  const [valorEditarFormValid, setValorEditarFormValid] = useState(false);
  const firstValorEditarRef = useRef<HTMLInputElement | null>(null);

  // 3. Equipo
  const [equipo, setEquipo] = useState<Miembro[]>([]);
  const [miembroNombre, setMiembroNombre] = useState("");
  const [miembroCargo, setMiembroCargo] = useState("");
  const [miembroDescripcion, setMiembroDescripcion] = useState("");
  const [miembroFile, setMiembroFile] = useState<File | null>(null);
  const [erroresMiembro, setErroresMiembro] = useState<ErroresMiembro>({});
  const [miembroFormValid, setMiembroFormValid] = useState(false);
  const firstMiembroRef = useRef<HTMLInputElement | null>(null);

  // Editar Miembro
  const [isMiembroModalOpen, setIsMiembroModalOpen] = useState(false);
  const [editMiembroId, setEditMiembroId] = useState<string | null>(null);
  const [editMiembroNombre, setEditMiembroNombre] = useState("");
  const [editMiembroCargo, setEditMiembroCargo] = useState("");
  const [editMiembroDescripcion, setEditMiembroDescripcion] = useState("");
  const [editMiembroFile, setEditMiembroFile] = useState<File | null>(null);
  const [erroresMiembroEditar, setErroresMiembroEditar] = useState<ErroresMiembro>({});
  const [miembroEditarFormValid, setMiembroEditarFormValid] = useState(false);
  const firstMiembroEditarRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    cargarHistoria();
    cargarValores();
    cargarEquipo();
  }, []);

  // --- Historia ---
  async function cargarHistoria() {
    try {
      const doc = await getOnceRT(`acerca/${ID_HISTORIA}`);
      if (doc) {
        setHistoria(doc);
        setTituloHistoria(doc.tituloHistoria || "");
        setTextoHistoria(doc.textoHistoria || "");
      }
    } catch (err) {
      console.error("Error al leer Historia:", err);
    }
  }
  async function handleHistoriaSubmit(e: FormEvent) {
    e.preventDefault();
    const data = {
      tituloHistoria: tituloHistoria.trim(),
      textoHistoria: textoHistoria.trim(),
    };
    try {
      const existente = await getOnceRT(`acerca/${ID_HISTORIA}`);
      if (existente) {
        await updateRT(`acerca/${ID_HISTORIA}`, data);
      } else {
        await createNodeRT(`acerca/${ID_HISTORIA}`, data);
      }
      alert("Historia guardada.");
      cargarHistoria();
    } catch (err) {
      console.error("Error al guardar Historia:", err);
      alert("No se pudo guardar la historia. Revisa la consola.");
    }
  }

  // --- Validación de VALORES ---
  function validarValor({ titulo, descripcionBreve }: { titulo: string; descripcionBreve: string }) {
    const err: ErroresValor = {};
    if (!titulo.trim()) err.titulo = "El título es obligatorio.";
    else if (titulo.length < 3) err.titulo = "Mínimo 3 caracteres.";
    if (!descripcionBreve.trim()) err.descripcionBreve = "La descripción es obligatoria.";
    else if (descripcionBreve.length < 8) err.descripcionBreve = "Mínimo 8 caracteres.";
    return err;
  }
  useEffect(() => {
    const err = validarValor({ titulo: valorTitulo, descripcionBreve: valorDescripcion });
    setErroresValor(err);
    setValorFormValid(Object.keys(err).length === 0);
  }, [valorTitulo, valorDescripcion]);
  useEffect(() => { if (firstValorRef.current) firstValorRef.current.focus(); }, []);
  useEffect(() => {
    if (!isValorModalOpen) return;
    const err = validarValor({ titulo: editValorTitulo, descripcionBreve: editValorDescripcion });
    setErroresValorEditar(err);
    setValorEditarFormValid(Object.keys(err).length === 0);
  }, [editValorTitulo, editValorDescripcion, isValorModalOpen]);
  useEffect(() => { if (isValorModalOpen && firstValorEditarRef.current) firstValorEditarRef.current.focus(); }, [isValorModalOpen]);

  async function cargarValores() {
    try {
      const lista = await getAllNodesRT("valores");
      setValores(lista);
    } catch (err) {
      console.error("Error al cargar Valores:", err);
    }
  }
  async function handleValorSubmit(e: FormEvent) {
    e.preventDefault();
    const err = validarValor({ titulo: valorTitulo, descripcionBreve: valorDescripcion });
    setErroresValor(err);
    if (Object.keys(err).length > 0) {
      Object.keys(err).forEach((campo) => {
        const el = document.getElementById("valor_" + campo);
        if (el) {
          el.classList.remove("shake");
          void el.offsetWidth;
          el.classList.add("shake");
        }
      });
      return;
    }
    const data = {
      titulo: valorTitulo.trim(),
      descripcionBreve: valorDescripcion.trim(),
    };
    try {
      await createNodeRT("valores", data);
      setValorTitulo("");
      setValorDescripcion("");
      cargarValores();
    } catch (err) {
      console.error("Error al crear Valor:", err);
      alert("No se pudo crear el valor. Revisa la consola.");
    }
  }
  async function handleEliminarValor(id: string) {
    if (!confirm("¿Eliminar este valor?")) return;
    try {
      await deleteNodeRT("valores", id);
      cargarValores();
    } catch (err) {
      console.error("Error al eliminar Valor:", err);
      alert("No se pudo eliminar el valor. Revisa la consola.");
    }
  }
  async function openEditarValorModal(id: string) {
    try {
      const lista = await getAllNodesRT("valores");
      const v = lista.find((x) => x.id === id);
      if (!v) throw new Error("Valor no encontrado");
      setEditValorId(v.id);
      setEditValorTitulo(v.titulo);
      setEditValorDescripcion(v.descripcionBreve);
      setIsValorModalOpen(true);
    } catch (err) {
      console.error("Error al cargar Valor para editar:", err);
      alert("No se pudo cargar el valor. Revisa la consola.");
    }
  }
  async function handleEditarValorSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editValorId) return;
    const err = validarValor({ titulo: editValorTitulo, descripcionBreve: editValorDescripcion });
    setErroresValorEditar(err);
    if (Object.keys(err).length > 0) {
      Object.keys(err).forEach((campo) => {
        const el = document.getElementById("valor_edit_" + campo);
        if (el) {
          el.classList.remove("shake");
          void el.offsetWidth;
          el.classList.add("shake");
        }
      });
      return;
    }
    const data = {
      titulo: editValorTitulo.trim(),
      descripcionBreve: editValorDescripcion.trim(),
    };
    try {
      await updateRT(`valores/${editValorId}`, data);
      setIsValorModalOpen(false);
      cargarValores();
    } catch (err) {
      console.error("Error al actualizar Valor:", err);
      alert("No se pudo actualizar el valor. Revisa la consola.");
    }
  }

  // --- Validación de MIEMBROS ---
  function validarMiembro({ nombre }: { nombre: string }) {
    const err: ErroresMiembro = {};
    if (!nombre.trim()) err.nombre = "El nombre es obligatorio.";
    else if (nombre.length < 3) err.nombre = "Mínimo 3 caracteres.";
    return err;
  }
  useEffect(() => {
    const err = validarMiembro({ nombre: miembroNombre });
    setErroresMiembro(err);
    setMiembroFormValid(Object.keys(err).length === 0 && miembroFile !== null);
  }, [miembroNombre, miembroFile]);
  useEffect(() => { if (firstMiembroRef.current) firstMiembroRef.current.focus(); }, []);
  useEffect(() => {
    if (!isMiembroModalOpen) return;
    const err = validarMiembro({ nombre: editMiembroNombre });
    setErroresMiembroEditar(err);
    setMiembroEditarFormValid(Object.keys(err).length === 0);
  }, [editMiembroNombre, isMiembroModalOpen]);
  useEffect(() => { if (isMiembroModalOpen && firstMiembroEditarRef.current) firstMiembroEditarRef.current.focus(); }, [isMiembroModalOpen]);

  async function cargarEquipo() {
    try {
      const lista = await getAllNodesRT("equipo");
      setEquipo(lista);
    } catch (err) {
      console.error("Error al cargar Equipo:", err);
    }
  }
  function handleMiembroFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      setMiembroFile(e.target.files[0]);
    }
  }
  async function handleEquipoSubmit(e: FormEvent) {
    e.preventDefault();
    const err = validarMiembro({ nombre: miembroNombre });
    setErroresMiembro(err);
    if (Object.keys(err).length > 0 || !miembroFile) {
      if (!miembroFile) alert("Selecciona una imagen.");
      Object.keys(err).forEach((campo) => {
        const el = document.getElementById("miembro_" + campo);
        if (el) {
          el.classList.remove("shake");
          void el.offsetWidth;
          el.classList.add("shake");
        }
      });
      return;
    }
    let urlImagen = "";
    if (miembroFile) {
      try {
        urlImagen = await uploadImageToStorage("equipo", miembroFile);
      } catch (err) {
        console.error("Error al subir imagen de miembro:", err);
      }
    }
    const data = {
      imagen: urlImagen,
      nombre: miembroNombre.trim(),
      cargo: miembroCargo.trim(),
      descripcion: miembroDescripcion.trim(),
    };
    try {
      await createNodeRT("equipo", data);
      setMiembroNombre("");
      setMiembroCargo("");
      setMiembroDescripcion("");
      setMiembroFile(null);
      cargarEquipo();
    } catch (err) {
      console.error("Error al crear miembro:", err);
      alert("No se pudo agregar el miembro. Revisa la consola.");
    }
  }
  async function handleEliminarMiembro(id: string) {
    if (!confirm("¿Eliminar este miembro?")) return;
    try {
      await deleteNodeRT("equipo", id);
      cargarEquipo();
    } catch (err) {
      console.error("Error al eliminar miembro:", err);
      alert("No se pudo eliminar el miembro. Revisa la consola.");
    }
  }
  async function openEditarMiembroModal(id: string) {
    try {
      const lista = await getAllNodesRT("equipo");
      const m = lista.find((x) => x.id === id);
      if (!m) throw new Error("Miembro no encontrado");
      setEditMiembroId(m.id);
      setEditMiembroNombre(m.nombre);
      setEditMiembroCargo(m.cargo || "");
      setEditMiembroDescripcion(m.descripcion || "");
      setEditMiembroFile(null);
      setIsMiembroModalOpen(true);
    } catch (err) {
      console.error("Error al cargar miembro para editar:", err);
      alert("No se pudo cargar el miembro. Revisa la consola.");
    }
  }
  function handleEditMiembroFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      setEditMiembroFile(e.target.files[0]);
    }
  }
  async function handleEditarMiembroSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editMiembroId) return;
    const err = validarMiembro({ nombre: editMiembroNombre });
    setErroresMiembroEditar(err);
    if (Object.keys(err).length > 0) {
      Object.keys(err).forEach((campo) => {
        const el = document.getElementById("miembro_edit_" + campo);
        if (el) {
          el.classList.remove("shake");
          void el.offsetWidth;
          el.classList.add("shake");
        }
      });
      return;
    }
    let urlImagen = "";
    try {
      const prev = await getOnceRT(`equipo/${editMiembroId}`);
      urlImagen = prev.imagen || "";
    } catch {
      urlImagen = "";
    }
    if (editMiembroFile) {
      try {
        urlImagen = await uploadImageToStorage("equipo", editMiembroFile);
      } catch (err) {
        console.error("Error al subir nueva imagen de miembro:", err);
      }
    }
    const data = {
      imagen: urlImagen,
      nombre: editMiembroNombre.trim(),
      cargo: editMiembroCargo.trim(),
      descripcion: editMiembroDescripcion.trim(),
    };
    try {
      await updateRT(`equipo/${editMiembroId}`, data);
      setIsMiembroModalOpen(false);
      cargarEquipo();
    } catch (err) {
      console.error("Error al actualizar miembro:", err);
      alert("No se pudo guardar los cambios. Revisa la consola.");
    }
  }

  // Imagen Hero y fondo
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
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/90 via-emerald-800/80 to-emerald-900/90 z-0" />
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
                className="font-extrabold text-center drop-shadow-lg mb-3"
                style={{
                  fontSize: "clamp(2.2rem, 6vw, 4.1rem)",
                  lineHeight: "1.08",
                  letterSpacing: "-.02em",
                  color: "#059669",
                  textShadow: "0 8px 30px #05966944, 0 4px 30px #0006"
                }}
              >
                Acerca de Nosotros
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
        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-white">
          {/* 1. Historia */}
          <section className="mb-8">
            <h2 className="text-3xl font-bold text-emerald-200 mb-3 text-center">Nuestra Historia</h2>
            <form
              onSubmit={handleHistoriaSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto bg-white/90 dark:bg-emerald-900/90 rounded-2xl shadow-xl p-5"
            >
              <div className="md:col-span-2">
                <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                  Título de la Historia:
                </label>
                <input
                  type="text"
                  value={tituloHistoria}
                  onChange={(e) => setTituloHistoria(e.target.value)}
                  className="w-full rounded-lg border-2 border-emerald-300 bg-gray-50 dark:bg-emerald-950 px-4 py-2"
                  placeholder="Título..."
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                  Texto de la Historia:
                </label>
                <textarea
                  value={textoHistoria}
                  onChange={(e) => setTextoHistoria(e.target.value)}
                  rows={4}
                  className="w-full rounded-lg border-2 border-emerald-300 bg-gray-50 dark:bg-emerald-950 px-4 py-2"
                  placeholder="Escribe la historia..."
                />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="parpadeo-hover bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-900 hover:to-emerald-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-emerald-900/80 transition-all text-lg"
                >
                  Guardar Historia
                </button>
              </div>
            </form>
          </section>
          {/* 2. Valores */}
          <section className="mb-8">
            <h2 className="text-3xl font-bold text-emerald-200 mb-3 text-center">Valores</h2>
            <div className="bg-white/90 dark:bg-emerald-900/90 p-5 rounded-2xl shadow-xl mb-6 max-w-4xl mx-auto">
              <form onSubmit={handleValorSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Título de Valor:</label>
                  <input
                    id="valor_titulo"
                    ref={firstValorRef}
                    type="text"
                    value={valorTitulo}
                    onChange={(e) => setValorTitulo(e.target.value)}
                    className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                      ${erroresValor.titulo ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : valorFormValid && valorTitulo ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                    aria-invalid={!!erroresValor.titulo}
                    aria-describedby="ayuda_valor_titulo"
                    placeholder="Ej. Responsabilidad"
                  />
                  <small id="ayuda_valor_titulo" className={`block mt-1 text-xs ${erroresValor.titulo ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                    {erroresValor.titulo ? erroresValor.titulo : ayudasValor.titulo}
                  </small>
                </div>
                <div>
                  <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Descripción breve:</label>
                  <textarea
                    id="valor_descripcionBreve"
                    value={valorDescripcion}
                    onChange={(e) => setValorDescripcion(e.target.value)}
                    rows={2}
                    className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                      ${erroresValor.descripcionBreve ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : valorFormValid && valorDescripcion ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                    aria-invalid={!!erroresValor.descripcionBreve}
                    aria-describedby="ayuda_valor_desc"
                    placeholder="Descripción..."
                  />
                  <small id="ayuda_valor_desc" className={`block mt-1 text-xs ${erroresValor.descripcionBreve ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                    {erroresValor.descripcionBreve ? erroresValor.descripcionBreve : ayudasValor.descripcionBreve}
                  </small>
                </div>
                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className={`parpadeo-hover bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-900 hover:to-emerald-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-emerald-900/80 transition-all text-lg
                      ${!valorFormValid ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={!valorFormValid}
                  >
                    Agregar Valor
                  </button>
                </div>
              </form>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {valores.length === 0 ? (
                <p className="text-emerald-100/90 text-lg">No hay valores definidos.</p>
              ) : (
                valores.map((v) => (
                  <div
                    key={v.id}
                    className="bg-white/95 dark:bg-emerald-900/95 rounded-2xl shadow-xl p-5 flex flex-col items-center hover:scale-105 transition-all"
                  >
                    <h3 className="text-xl font-bold text-emerald-800 dark:text-emerald-200 mb-2">{v.titulo}</h3>
                    <p className="text-emerald-900 dark:text-emerald-100 flex-grow text-center">
                      {v.descripcionBreve}
                    </p>
                    <div className="mt-4 flex space-x-2">
                      <button
                        onClick={() => openEditarValorModal(v.id)}
                        className="parpadeo-hover flex items-center px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-800 hover:from-emerald-700 hover:to-emerald-900 text-white text-base rounded-lg shadow transition-all"
                      >
                        <Edit2 className="mr-1 h-4 w-4" />
                        Editar
                      </button>
                      <button
                        onClick={() => handleEliminarValor(v.id)}
                        className="parpadeo-hover flex items-center px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-base rounded-lg shadow transition-all"
                      >
                        <Trash2 className="mr-1 h-4 w-4" />
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
          {/* Modal para editar Valor */}
          {isValorModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
              <div className="bg-white/95 dark:bg-emerald-900/95 rounded-2xl shadow-2xl w-full max-w-md p-6 relative border-2 border-emerald-400">
                <button
                  onClick={() => setIsValorModalOpen(false)}
                  className="absolute top-4 right-4 text-emerald-700 dark:text-emerald-200 hover:text-emerald-900"
                >
                  <X className="h-5 w-5" />
                </button>
                <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-4">Editar Valor</h3>
                <form onSubmit={handleEditarValorSubmit} className="space-y-4">
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                      Título de Valor:
                    </label>
                    <input
                      id="valor_edit_titulo"
                      ref={firstValorEditarRef}
                      type="text"
                      value={editValorTitulo}
                      onChange={(e) => setEditValorTitulo(e.target.value)}
                      className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresValorEditar.titulo ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : valorEditarFormValid && editValorTitulo ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresValorEditar.titulo}
                      aria-describedby="ayuda_edit_valor_titulo"
                      placeholder="Ej. Responsabilidad"
                    />
                    <small id="ayuda_edit_valor_titulo" className={`block mt-1 text-xs ${erroresValorEditar.titulo ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresValorEditar.titulo ? erroresValorEditar.titulo : ayudasValor.titulo}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                      Descripción breve:
                    </label>
                    <textarea
                      id="valor_edit_descripcionBreve"
                      value={editValorDescripcion}
                      onChange={(e) => setEditValorDescripcion(e.target.value)}
                      rows={2}
                      className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresValorEditar.descripcionBreve ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : valorEditarFormValid && editValorDescripcion ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresValorEditar.descripcionBreve}
                      aria-describedby="ayuda_edit_valor_desc"
                      placeholder="Descripción..."
                    />
                    <small id="ayuda_edit_valor_desc" className={`block mt-1 text-xs ${erroresValorEditar.descripcionBreve ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresValorEditar.descripcionBreve ? erroresValorEditar.descripcionBreve : ayudasValor.descripcionBreve}
                    </small>
                  </div>
                  <button
                    type="submit"
                    className={`parpadeo-hover bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-900 hover:to-emerald-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-emerald-900/80 transition-all text-lg
                      ${!valorEditarFormValid ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={!valorEditarFormValid}
                  >
                    Guardar Cambios
                  </button>
                </form>
              </div>
            </div>
          )}
          {/* 3. Equipo de Trabajo */}
          <section className="mb-8">
            <h2 className="text-3xl font-bold text-emerald-200 mb-3 text-center">Equipo de Trabajo</h2>
            <div className="bg-white/90 dark:bg-emerald-900/90 p-5 rounded-2xl shadow-xl mb-6 max-w-4xl mx-auto">
              <form onSubmit={handleEquipoSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                    Imagen del integrante:
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleMiembroFileChange}
                    required
                    className="w-full text-emerald-800 dark:text-emerald-200 bg-gray-50 dark:bg-emerald-950 px-3 py-2 rounded-lg border-2 border-emerald-300"
                  />
                </div>
                <div>
                  <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                    Nombre del integrante:
                  </label>
                  <input
                    id="miembro_nombre"
                    ref={firstMiembroRef}
                    type="text"
                    value={miembroNombre}
                    onChange={(e) => setMiembroNombre(e.target.value)}
                    required
                    className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                      ${erroresMiembro.nombre ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : miembroFormValid && miembroNombre ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                    aria-invalid={!!erroresMiembro.nombre}
                    aria-describedby="ayuda_miembro_nombre"
                    placeholder="Nombre completo"
                  />
                  <small id="ayuda_miembro_nombre" className={`block mt-1 text-xs ${erroresMiembro.nombre ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                    {erroresMiembro.nombre ? erroresMiembro.nombre : ayudasMiembro.nombre}
                  </small>
                </div>
                <div>
                  <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Cargo:</label>
                  <input
                    type="text"
                    value={miembroCargo}
                    onChange={(e) => setMiembroCargo(e.target.value)}
                    className="w-full rounded-lg border-2 border-emerald-300 bg-gray-50 dark:bg-emerald-950 px-4 py-2"
                    placeholder="Ej. Coordinador"
                  />
                </div>
                <div>
                  <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                    Descripción breve:
                  </label>
                  <textarea
                    value={miembroDescripcion}
                    onChange={(e) => setMiembroDescripcion(e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border-2 border-emerald-300 bg-gray-50 dark:bg-emerald-950 px-4 py-2"
                    placeholder="Descripción breve"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className={`parpadeo-hover bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-900 hover:to-emerald-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-emerald-900/80 transition-all text-lg
                      ${!miembroFormValid ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={!miembroFormValid}
                  >
                    Agregar Miembro
                  </button>
                </div>
              </form>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {equipo.length === 0 ? (
                <p className="text-emerald-100/90 text-lg">
                  No hay miembros registrados.
                </p>
              ) : (
                equipo.map((m) => (
                  <div
                    key={m.id}
                    className="bg-white/95 dark:bg-emerald-900/95 rounded-2xl shadow-xl p-5 flex flex-col items-center hover:scale-105 transition-all"
                  >
                    {m.imagen && (
                      <img
                        src={m.imagen}
                        alt={m.nombre}
                        className="mb-3 rounded-full object-cover h-24 w-24 border-4 border-emerald-300"
                      />
                    )}
                    <h3 className="text-xl font-bold text-emerald-800 dark:text-emerald-200 mb-2">{m.nombre}</h3>
                    {m.cargo && (
                      <p className="text-sm italic text-emerald-600 dark:text-emerald-400 mb-2">
                        {m.cargo}
                      </p>
                    )}
                    <p className="text-emerald-900 dark:text-emerald-100 mb-3 text-center">
                      {m.descripcion}
                    </p>
                    <div className="mt-auto flex space-x-2">
                      <button
                        onClick={() => openEditarMiembroModal(m.id)}
                        className="parpadeo-hover flex items-center px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-800 hover:from-emerald-700 hover:to-emerald-900 text-white text-base rounded-lg shadow transition-all"
                      >
                        <Edit2 className="mr-1 h-4 w-4" />
                        Editar
                      </button>
                      <button
                        onClick={() => handleEliminarMiembro(m.id)}
                        className="parpadeo-hover flex items-center px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-base rounded-lg shadow transition-all"
                      >
                        <Trash2 className="mr-1 h-4 w-4" />
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
          {/* Modal para editar Miembro */}
          {isMiembroModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
              <div className="bg-white/95 dark:bg-emerald-900/95 rounded-2xl shadow-2xl w-full max-w-md p-6 relative border-2 border-emerald-400">
                <button
                  onClick={() => setIsMiembroModalOpen(false)}
                  className="absolute top-4 right-4 text-emerald-700 dark:text-emerald-200 hover:text-emerald-900"
                >
                  <X className="h-5 w-5" />
                </button>
                <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-4">Editar Miembro</h3>
                <form onSubmit={handleEditarMiembroSubmit} className="space-y-4">
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                      Imagen (opcional):
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleEditMiembroFileChange}
                      className="w-full text-emerald-800 dark:text-emerald-200 bg-gray-50 dark:bg-emerald-950 px-3 py-2 rounded-lg border-2 border-emerald-300"
                    />
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                      Nombre del integrante:
                    </label>
                    <input
                      id="miembro_edit_nombre"
                      ref={firstMiembroEditarRef}
                      type="text"
                      value={editMiembroNombre}
                      onChange={(e) => setEditMiembroNombre(e.target.value)}
                      required
                      className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresMiembroEditar.nombre ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : miembroEditarFormValid && editMiembroNombre ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresMiembroEditar.nombre}
                      aria-describedby="ayuda_edit_miembro_nombre"
                    />
                    <small id="ayuda_edit_miembro_nombre" className={`block mt-1 text-xs ${erroresMiembroEditar.nombre ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresMiembroEditar.nombre ? erroresMiembroEditar.nombre : ayudasMiembro.nombre}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Cargo:</label>
                    <input
                      type="text"
                      value={editMiembroCargo}
                      onChange={(e) => setEditMiembroCargo(e.target.value)}
                      className="w-full rounded-lg border-2 border-emerald-300 bg-gray-50 dark:bg-emerald-950 px-4 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">
                      Descripción breve:
                    </label>
                    <textarea
                      value={editMiembroDescripcion}
                      onChange={(e) => setEditMiembroDescripcion(e.target.value)}
                      rows={2}
                      className="w-full rounded-lg border-2 border-emerald-300 bg-gray-50 dark:bg-emerald-950 px-4 py-2"
                    />
                  </div>
                  <button
                    type="submit"
                    className={`parpadeo-hover bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-900 hover:to-emerald-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-emerald-900/80 transition-all text-lg
                      ${!miembroEditarFormValid ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={!miembroEditarFormValid}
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
