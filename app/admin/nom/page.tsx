"use client";

import { useState, useEffect, ChangeEvent, FormEvent, useRef } from "react";
import {
  getAllNodesRT,
  createNodeRT,
  updateRT,
  deleteNodeRT,
  uploadImageToStorage,
  getOnceRT,
} from "@/lib/utilsRT";
import { Button } from "@/components/ui/button";

// ------ ESTILOS PARA ANIMACIONES Y VISUAL ------
const ParpadeoEstilo = () => (
  <style>{`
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

interface Nom {
  id: string;
  numero: string;
  titulo: string;
  descripcion: string;
  categoria: string;
  imagen?: string;
}

type ErroresNom = {
  numero?: string;
  titulo?: string;
  descripcion?: string;
  categoria?: string;
};

export default function AdminNomPage() {
  // Fondo y Hero
  const HERO_IMG =
    "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Fverde.gif?alt=media&token=add86bf8-556d-4456-8663-49dab250af8e";
  const fondoGifUrl =
    "https://firebasestorage.googleapis.com/v0/b/emma9points.appspot.com/o/DOCUMENTO%2Foscuro.avif?alt=media&token=b49e4dcf-d3db-4fb6-ab1d-6fdcb1122f85";

  // form state CREAR
  const [numero, setNumero] = useState("");
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoria, setCategoria] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [erroresCrear, setErroresCrear] = useState<ErroresNom>({});
  const [crearFormValid, setCrearFormValid] = useState(false);
  const firstCrearRef = useRef<HTMLInputElement | null>(null);

  // filter & list
  const [filter, setFilter] = useState("");
  const [noms, setNoms] = useState<Nom[]>([]);

  // edit modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editNumero, setEditNumero] = useState("");
  const [editTitulo, setEditTitulo] = useState("");
  const [editDescripcion, setEditDescripcion] = useState("");
  const [editCategoria, setEditCategoria] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);
  const [erroresEditar, setErroresEditar] = useState<ErroresNom>({});
  const [editarFormValid, setEditarFormValid] = useState(false);
  const firstEditarRef = useRef<HTMLInputElement | null>(null);

  // Ayuda contextual
  const ayudas = {
    numero: "Ejemplo: NOM-001-STPS-2008",
    titulo: "Ejemplo: Edificios, locales, instalaciones y áreas en los centros de trabajo",
    descripcion: "Breve descripción de la NOM (mínimo 15 caracteres).",
    categoria: "Selecciona la categoría a la que pertenece la NOM.",
  };

  // Validación
  function validarNom({ numero, titulo, descripcion, categoria }: { numero: string; titulo: string; descripcion: string; categoria: string }) {
    const err: ErroresNom = {};
    if (!numero.trim()) err.numero = "El número es obligatorio.";
    else if (!/^NOM-\d{3}-[A-Z]+-\d{4}$/i.test(numero.trim()))
      err.numero = "Formato sugerido: NOM-XXX-STPS-YYYY";
    if (!titulo.trim()) err.titulo = "El título es obligatorio.";
    else if (titulo.length < 5) err.titulo = "Al menos 5 caracteres.";
    if (!descripcion.trim()) err.descripcion = "La descripción es obligatoria.";
    else if (descripcion.length < 15) err.descripcion = "Mínimo 15 caracteres.";
    if (!categoria) err.categoria = "Selecciona una categoría.";
    return err;
  }

  // Cargar y filtrar
  useEffect(() => {
    loadNoms();
  }, []);
  async function loadNoms() {
    const all = await getAllNodesRT("noms");
    setNoms(all);
  }

  // Validación en tiempo real crear
  useEffect(() => {
    const err = validarNom({ numero, titulo, descripcion, categoria });
    setErroresCrear(err);
    setCrearFormValid(Object.keys(err).length === 0);
  }, [numero, titulo, descripcion, categoria]);

  // Validación en tiempo real editar
  useEffect(() => {
    if (!isEditOpen) return;
    const err = validarNom({ numero: editNumero, titulo: editTitulo, descripcion: editDescripcion, categoria: editCategoria });
    setErroresEditar(err);
    setEditarFormValid(Object.keys(err).length === 0);
  }, [editNumero, editTitulo, editDescripcion, editCategoria, isEditOpen]);

  // Autofocus crear
  useEffect(() => {
    if (firstCrearRef.current) firstCrearRef.current.focus();
  }, []);
  // Autofocus editar
  useEffect(() => {
    if (isEditOpen && firstEditarRef.current) firstEditarRef.current.focus();
  }, [isEditOpen]);

  // Crear
  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const err = validarNom({ numero, titulo, descripcion, categoria });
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
    let imagenUrl = "";
    if (file) {
      imagenUrl = await uploadImageToStorage("noms", file);
    }
    await createNodeRT("noms", {
      numero: numero.trim(),
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      categoria,
      imagen: imagenUrl,
    });
    setNumero(""); setTitulo(""); setDescripcion(""); setCategoria(""); setFile(null);
    loadNoms();
  }

  function handleFilterChange(e: ChangeEvent<HTMLSelectElement>) {
    setFilter(e.target.value);
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Deseas eliminar esta NOM?")) return;
    await deleteNodeRT("noms", id);
    loadNoms();
  }

  function openEdit(n: Nom) {
    setEditId(n.id);
    setEditNumero(n.numero);
    setEditTitulo(n.titulo);
    setEditDescripcion(n.descripcion);
    setEditCategoria(n.categoria);
    setIsEditOpen(true);
    setEditFile(null);
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editId) return;
    const err = validarNom({ numero: editNumero, titulo: editTitulo, descripcion: editDescripcion, categoria: editCategoria });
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
    let imagenUrl = "";
    const prev = await getOnceRT(`noms/${editId}`);
    imagenUrl = prev?.imagen || "";
    if (editFile) {
      imagenUrl = await uploadImageToStorage("noms", editFile);
    }
    await updateRT(`noms/${editId}`, {
      numero: editNumero.trim(),
      titulo: editTitulo.trim(),
      descripcion: editDescripcion.trim(),
      categoria: editCategoria,
      imagen: imagenUrl,
    });
    setIsEditOpen(false);
    loadNoms();
  }

  const displayed = filter
    ? noms.filter((n) => n.categoria === filter)
    : noms;

  return (
    <>
      <ParpadeoEstilo />
      <div
        className="min-h-screen relative bg-cover bg-center p-0 font-['Montserrat','Poppins','Segoe UI',Arial,sans-serif'] transition-all"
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
                Catálogo NOM (Admin)
              </h1>
              <button
                onClick={() => window.history.back()}
                className="inline-block px-6 py-3 bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 text-white font-bold rounded-lg shadow-lg hover:shadow-emerald-700/70 transition-all text-lg mt-1"
              >
                ← Volver al Panel
              </button>
            </div>
          </div>
        </section>

        {/* FORMULARIO CREAR NOM */}
        <div className="relative z-20 max-w-6xl mx-auto space-y-10 px-4">
          <section className="bg-white/90 dark:bg-emerald-900/90 rounded-2xl p-8 shadow-xl border-2 border-emerald-300 transition-all hover:shadow-2xl">
            <h2 className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-6">Agregar Nueva NOM</h2>
            <form onSubmit={handleCreate} className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Número NOM:</label>
                <input
                  id="crear_numero"
                  ref={firstCrearRef}
                  type="text"
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                  placeholder="Número NOM"
                  className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                    ${erroresCrear.numero ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : crearFormValid && numero ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                  aria-invalid={!!erroresCrear.numero}
                  aria-describedby="crear_numero_ayuda"
                />
                <small id="crear_numero_ayuda" className={`block mt-1 text-xs ${erroresCrear.numero ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                  {erroresCrear.numero ? erroresCrear.numero : ayudas.numero}
                </small>
              </div>
              <div>
                <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Título:</label>
                <input
                  id="crear_titulo"
                  type="text"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Título"
                  className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                    ${erroresCrear.titulo ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : crearFormValid && titulo ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                  aria-invalid={!!erroresCrear.titulo}
                  aria-describedby="crear_titulo_ayuda"
                />
                <small id="crear_titulo_ayuda" className={`block mt-1 text-xs ${erroresCrear.titulo ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                  {erroresCrear.titulo ? erroresCrear.titulo : ayudas.titulo}
                </small>
              </div>
              <div className="md:col-span-2">
                <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Descripción:</label>
                <textarea
                  id="crear_descripcion"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  rows={2}
                  placeholder="Descripción breve"
                  className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                    ${erroresCrear.descripcion ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : crearFormValid && descripcion ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                  aria-invalid={!!erroresCrear.descripcion}
                  aria-describedby="crear_descripcion_ayuda"
                />
                <small id="crear_descripcion_ayuda" className={`block mt-1 text-xs ${erroresCrear.descripcion ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                  {erroresCrear.descripcion ? erroresCrear.descripcion : ayudas.descripcion}
                </small>
              </div>
              <div>
                <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Categoría:</label>
                <select
                  id="crear_categoria"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                    ${erroresCrear.categoria ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : crearFormValid && categoria ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                  aria-invalid={!!erroresCrear.categoria}
                  aria-describedby="crear_categoria_ayuda"
                >
                  <option value="">-- Categoría --</option>
                  <option value="Instalaciones">Instalaciones</option>
                  <option value="Seguridad industrial">Seguridad industrial</option>
                  <option value="Agentes y sustancias">Agentes y sustancias</option>
                  <option value="Protección al trabajador">Protección al trabajador</option>
                  <option value="Organización y bienestar">Organización y bienestar</option>
                </select>
                <small id="crear_categoria_ayuda" className={`block mt-1 text-xs ${erroresCrear.categoria ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                  {erroresCrear.categoria ? erroresCrear.categoria : ayudas.categoria}
                </small>
              </div>
              <div>
                <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Imagen:</label>
                <label className="inline-block w-full bg-gradient-to-r from-emerald-300 to-emerald-700 text-white px-4 py-2 rounded-lg cursor-pointer shadow hover:shadow-lg hover:scale-105 transition-all text-center">
                  Seleccionar Imagen
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => e.target.files && setFile(e.target.files[0])}
                    className="hidden"
                  />
                </label>
              </div>
              <Button
                type="submit"
                className={`md:col-span-2 bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-800 hover:from-emerald-800 hover:to-emerald-900 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-emerald-800/60 hover:scale-105 transition-all mt-2
                  ${!crearFormValid ? "opacity-50 cursor-not-allowed" : ""}`}
                disabled={!crearFormValid}
              >
                Guardar NOM
              </Button>
            </form>
          </section>

          {/* Filtros */}
          <section className="mb-6 text-center">
            <select
              value={filter}
              onChange={handleFilterChange}
              className="w-full md:w-1/3 rounded-lg border-2 border-emerald-300 px-4 py-2 bg-white dark:bg-emerald-950 text-emerald-900 dark:text-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
            >
              <option value="">-- Todas las categorías --</option>
              <option value="Instalaciones">Instalaciones</option>
              <option value="Seguridad industrial">Seguridad industrial</option>
              <option value="Agentes y sustancias">Agentes y sustancias</option>
              <option value="Protección al trabajador">Protección al trabajador</option>
              <option value="Organización y bienestar">Organización y bienestar</option>
            </select>
          </section>

          {/* Cards de NOM */}
          <section className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {displayed.length === 0 ? (
              <p className="text-white text-center">No hay registros.</p>
            ) : (
              displayed.map((n) => (
                <div
                  key={n.id}
                  className="bg-white/90 dark:bg-emerald-900/90 rounded-2xl shadow-lg p-6 flex flex-col transition-all hover:shadow-emerald-700/60 hover:scale-105 border-2 border-emerald-300 group"
                >
                  <h3 className="font-bold text-2xl text-emerald-800 dark:text-emerald-200 mb-2 text-center">
                    {n.numero} – {n.titulo}
                  </h3>
                  <p className="text-sm text-emerald-700 dark:text-emerald-300 mb-2 text-center">
                    <strong>Categoría:</strong> {n.categoria}
                  </p>
                  <p className="text-emerald-900 dark:text-emerald-100 mb-2 text-center">{n.descripcion}</p>
                  {n.imagen && (
                    <img
                      src={n.imagen}
                      alt={n.titulo}
                      className="mx-auto w-full h-40 object-cover rounded-xl mb-4 shadow transition-all group-hover:scale-105"
                    />
                  )}
                  <div className="flex space-x-2 mt-auto">
                    <button
                      onClick={() => openEdit(n)}
                      className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-800 hover:from-emerald-700 hover:to-emerald-900 text-white font-bold py-2 rounded-lg shadow-lg hover:shadow-emerald-700/70 hover:scale-105 transition-all"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(n.id)}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-lg shadow-lg hover:shadow-2xl hover:scale-105 transition-all"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* Edit Modal */}
          {isEditOpen && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/70 p-4 z-50">
              <div className="bg-white/90 dark:bg-emerald-900/95 rounded-2xl p-8 w-full max-w-md relative border-2 border-emerald-400 shadow-xl">
                <button
                  onClick={() => setIsEditOpen(false)}
                  className="absolute top-4 right-4 text-emerald-700 dark:text-emerald-200 hover:text-emerald-900 text-2xl"
                >
                  ✕
                </button>
                <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-6 text-center">
                  Editar NOM
                </h3>
                <form onSubmit={handleEditSubmit} className="space-y-5">
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Número NOM:</label>
                    <input
                      id="editar_numero"
                      ref={firstEditarRef}
                      type="text"
                      value={editNumero}
                      onChange={(e) => setEditNumero(e.target.value)}
                      placeholder="Número NOM"
                      className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresEditar.numero ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : editarFormValid && editNumero ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresEditar.numero}
                      aria-describedby="editar_numero_ayuda"
                    />
                    <small id="editar_numero_ayuda" className={`block mt-1 text-xs ${erroresEditar.numero ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresEditar.numero ? erroresEditar.numero : ayudas.numero}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Título:</label>
                    <input
                      id="editar_titulo"
                      type="text"
                      value={editTitulo}
                      onChange={(e) => setEditTitulo(e.target.value)}
                      placeholder="Título"
                      className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresEditar.titulo ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : editarFormValid && editTitulo ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresEditar.titulo}
                      aria-describedby="editar_titulo_ayuda"
                    />
                    <small id="editar_titulo_ayuda" className={`block mt-1 text-xs ${erroresEditar.titulo ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresEditar.titulo ? erroresEditar.titulo : ayudas.titulo}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Descripción:</label>
                    <textarea
                      id="editar_descripcion"
                      value={editDescripcion}
                      onChange={(e) => setEditDescripcion(e.target.value)}
                      rows={2}
                      placeholder="Descripción"
                      className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresEditar.descripcion ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : editarFormValid && editDescripcion ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresEditar.descripcion}
                      aria-describedby="editar_descripcion_ayuda"
                    />
                    <small id="editar_descripcion_ayuda" className={`block mt-1 text-xs ${erroresEditar.descripcion ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresEditar.descripcion ? erroresEditar.descripcion : ayudas.descripcion}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Categoría:</label>
                    <select
                      id="editar_categoria"
                      value={editCategoria}
                      onChange={(e) => setEditCategoria(e.target.value)}
                      className={`w-full rounded-lg border-2 px-4 py-2 bg-gray-50 dark:bg-emerald-950 focus:outline-none transition-all
                        ${erroresEditar.categoria ? "border-red-600 shake focus:ring-2 focus:ring-red-500" : editarFormValid && editCategoria ? "border-emerald-600 focus:ring-2 focus:ring-emerald-400" : "border-emerald-300 focus:ring-2 focus:ring-emerald-200"}`}
                      aria-invalid={!!erroresEditar.categoria}
                      aria-describedby="editar_categoria_ayuda"
                    >
                      <option value="Instalaciones">Instalaciones</option>
                      <option value="Seguridad industrial">Seguridad industrial</option>
                      <option value="Agentes y sustancias">Agentes y sustancias</option>
                      <option value="Protección al trabajador">Protección al trabajador</option>
                      <option value="Organización y bienestar">Organización y bienestar</option>
                    </select>
                    <small id="editar_categoria_ayuda" className={`block mt-1 text-xs ${erroresEditar.categoria ? "text-red-500 font-bold" : "text-emerald-600 dark:text-emerald-200"}`}>
                      {erroresEditar.categoria ? erroresEditar.categoria : ayudas.categoria}
                    </small>
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-emerald-900 dark:text-emerald-100 mb-2">Imagen:</label>
                    <label className="inline-block w-full bg-gradient-to-r from-emerald-300 to-emerald-700 text-white px-4 py-2 rounded-lg cursor-pointer shadow hover:shadow-lg hover:scale-105 transition-all text-center">
                      Seleccionar Imagen
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => e.target.files && setEditFile(e.target.files[0])}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <Button
                    type="submit"
                    className={`w-full bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-800 hover:from-emerald-800 hover:to-emerald-900 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-emerald-800/70 hover:scale-105 transition-all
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