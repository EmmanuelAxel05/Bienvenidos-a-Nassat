// components/AdminNavbar.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HardHat,
  ChevronDown,
  Menu,
  Moon,
  Sun
} from "lucide-react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { AnimatedButton } from "@/components/ui/animated-button";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { MobileMenu } from "@/components/mobile-menu";

export function AdminNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollDirection, setScrollDirection] = useState<"up" | "down" | null>(null);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Una vez montado, permitimos usar el tema
  useEffect(() => {
    setMounted(true);

    // Escuchar scroll para ocultar/mostrar navbar
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY + 5) {
        setScrollDirection("down");
      } else if (currentScrollY < lastScrollY - 5) {
        setScrollDirection("up");
      }

      if (currentScrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }

      if (currentScrollY < 50) {
        setScrollDirection("up");
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    // Cerrar menú móvil al cambiar de ruta
    const handleRouteChange = () => {
      setMobileMenuOpen(false);
    };
    window.addEventListener("popstate", handleRouteChange);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("popstate", handleRouteChange);
    };
  }, [lastScrollY]);

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);
  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const navVariants = {
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: prefersReducedMotion ? "tween" : "spring",
        stiffness: 100,
        damping: 20,
        duration: prefersReducedMotion ? 0.1 : undefined,
      },
    },
    hidden: {
      y: -100,
      opacity: 0,
      transition: {
        type: prefersReducedMotion ? "tween" : "spring",
        stiffness: 100,
        damping: 20,
        duration: prefersReducedMotion ? 0.1 : undefined,
      },
    },
  };

  const shouldShowNavbar = scrollDirection === "up" || !scrolled || lastScrollY < 50;

  return (
    <>
      <motion.header
        className={`sticky top-0 z-50 w-full backdrop-blur-sm transition-all duration-300 ${
          scrolled ? "bg-background/95 shadow-md" : "bg-background/80"
        } safe-top`}
        initial="visible"
        animate={shouldShowNavbar ? "visible" : "hidden"}
        variants={navVariants}
      >
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 max-w-[1920px]">
          <div className="flex h-14 sm:h-16 md:h-18 lg:h-20 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/admin/institucional" className="flex items-center gap-1.5 sm:gap-2 group">
                <motion.div
                  whileHover={{ rotate: 0, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                  className="bg-amber-500 text-white p-1.5 sm:p-2 rounded-lg"
                >
                  <div className="relative w-60 h-20 sm:w-60 sm:h-20">
                    <Image
                      src="/logo-nassat.png"
                      alt="Logo NASSAT"
                      fill
                      className="object-contain"
                      sizes="(min-width: 640px) 40px, 32px"
                    />
                  </div>
                </motion.div>
                <div className="flex flex-col">
                  <motion.span
                    className="text-lg sm:text-xl md:text-2xl font-bold text-foreground leading-none"
                    initial={{ opacity: 1 }}
                    whileHover={{ scale: 1.03, color: "#F59E0B" }}
                    transition={{ duration: 0.2 }}
                  >
                    Admin Panel
                  </motion.span>
                  <span className="text-[10px] sm:text-xs text-muted-foreground hidden xs:inline">
                    Consola de Control
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center justify-center">
              <ul className="flex items-center space-x-0.5 sm:space-x-1 lg:space-x-2">
                <NavItem
                  href="/admin/institucional"
                  label="Inicio"
                  isActive={pathname === "/admin/institucional"}
                  onHover={() => setHoveredItem("home")}
                  onLeave={() => setHoveredItem(null)}
                  isHovered={hoveredItem === "home"}
                />

                <NavItem
                  href="/admin/services"
                  label="NOM"
                  isActive={pathname?.startsWith("/admin/services")}
                  onHover={() => setHoveredItem("services")}
                  onLeave={() => setHoveredItem(null)}
                  isHovered={hoveredItem === "services"}
                />

                <NavItem
                  href="/admin/novedades"
                  label="Novedades"
                  isActive={pathname?.startsWith("/admin/novedades")}
                  onHover={() => setHoveredItem("novedades")}
                  onLeave={() => setHoveredItem(null)}
                  isHovered={hoveredItem === "novedades"}
                />

                <NavItem
                  href="/admin/about"
                  label="Acerca"
                  isActive={pathname?.startsWith("/admin/about")}
                  onHover={() => setHoveredItem("about")}
                  onLeave={() => setHoveredItem(null)}
                  isHovered={hoveredItem === "about"}
                />

                <NavItem
                  href="/admin/testimonios"
                  label="Testimonios"
                  isActive={pathname?.startsWith("/admin/testimonios")}
                  onHover={() => setHoveredItem("testimonios")}
                  onLeave={() => setHoveredItem(null)}
                  isHovered={hoveredItem === "testimonios"}
                />
              </ul>
            </nav>

            {/* Desktop Right Side */}
            <div className="hidden md:flex items-center gap-2 lg:gap-4">
              <Link href="/admin/contact" className="w-max">
                <AnimatedButton
                  className="bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm sm:text-base h-9 sm:h-10 transition-all duration-300 shadow-md hover:shadow-lg"
                  hoverEffect="lift"
                  iconAnimation={true}
                >
                  Contacto
                  <ChevronDown className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                </AnimatedButton>
              </Link>

              {/* Theme toggle button */}
              {mounted && (
                <motion.div
                  whileHover={{ rotate: 15 }}
                  whileTap={{ scale: 0.9, rotate: 30 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                  className="bg-gray-100 dark:bg-gray-800 p-1.5 sm:p-2 rounded-full"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    aria-label="Toggle theme"
                    className="h-7 w-7 sm:h-8 sm:w-8 rounded-full"
                    type="button"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={theme}
                        initial={{ opacity: 0, rotate: -30, scale: 0.5 }}
                        animate={{ opacity: 1, rotate: 0, scale: 1 }}
                        exit={{ opacity: 0, rotate: 30, scale: 0.5 }}
                        transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
                      >
                        {theme === "dark" ? (
                          <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-500" />
                        ) : (
                          <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-700 dark:text-gray-300" />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </Button>
                </motion.div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center gap-1.5 sm:gap-2 md:hidden">
              {/* Mobile theme toggle */}
              {mounted && (
                <motion.div
                  whileHover={{ rotate: 15 }}
                  whileTap={{ scale: 0.9, rotate: 30 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    aria-label="Toggle theme"
                    className="h-8 w-8 sm:h-9 sm:w-9"
                    type="button"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={theme}
                        initial={{ opacity: 0, rotate: -30, scale: 0.5 }}
                        animate={{ opacity: 1, rotate: 0, scale: 1 }}
                        exit={{ opacity: 0, rotate: 30, scale: 0.5 }}
                        transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
                      >
                        {theme === "dark" ? (
                          <Sun className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />
                        ) : (
                          <Moon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-700 dark:text-gray-300" />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </Button>
                </motion.div>
              )}

              {/* Hamburger Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 sm:h-9 sm:w-9 bg-amber-50 dark:bg-amber-900/20"
                onClick={toggleMobileMenu}
                aria-expanded={mobileMenuOpen}
                aria-label="Toggle menu"
                type="button"
              >
                <Menu className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600 dark:text-amber-400" />
              </Button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <MobileMenu isOpen={mobileMenuOpen} onClose={closeMobileMenu} />
    </>
  );
}

// --------------------------------------
// NavItem: botón individual de menú
// --------------------------------------
function NavItem({
  href,
  label,
  isActive,
  onHover,
  onLeave,
  isHovered,
}: {
  href: string;
  label: string;
  isActive: boolean;
  onHover: () => void;
  onLeave: () => void;
  isHovered: boolean;
}) {
  return (
    <li>
      <Link
        href={href}
        className={`relative px-2 sm:px-3 py-1.5 sm:py-2 rounded-md text-sm sm:text-base font-medium transition-colors flex items-center focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 ${
          isActive
            ? "text-amber-500 dark:text-amber-400"
            : "text-foreground hover:text-amber-500 hover:bg-amber-50/50 dark:hover:bg-amber-900/10"
        }`}
        onMouseEnter={onHover}
        onMouseLeave={onLeave}
      >
        <motion.span
          animate={isHovered && !isActive ? { y: -2, color: "#F59E0B" } : { y: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
          className="inline-block"
        >
          {label}
        </motion.span>
        {isActive && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500"
            layoutId="navbar-underline"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        )}
      </Link>
    </li>
  );
}
