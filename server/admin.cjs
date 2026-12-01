/* ======================================================================
   MOTRIX — Crear admin automáticamente en el arranque
   Si no hay usuarios, crea el admin con credenciales de entorno.
   Credenciales por defecto (overrideables via env):
     ADMIN_NOMBRE="Administrador"
     ADMIN_USUARIO=admin
     ADMIN_CORREO=admin@motrix.com
     ADMIN_PASSWORD=admin123
   ====================================================================== */
"use strict";

const path = require("path");
const crypto = require("crypto");
const { PrismaClientKnownRequestError, prisma } = require("./db.cjs");

async function createAdminIfNeeded() {
  // Solo intentamos si no hay variables de entorno forzando el bypass
  const adminNombre = process.env.ADMIN_NOMBRE || "Administrador";
  const adminUsuario = process.env.ADMIN_USUARIO || "admin";
  const adminCorreo = process.env.ADMIN_CORREO || "admin@motrix.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  const usuarios = await prisma.usuario.count();

  if (usuarios > 0) {
    // Ya hay usuarios, no hacemos nada
    return;
  }

  console.log(`[MOTRIX] No hay usuarios en la base de datos. Creando admin "${adminUsuario}"...`);

  // Hashear la contraseña con scrypt (mismo algoritmo que usaríamos en el script)
  const salt = crypto.randomBytes(16);
  const derivedKey = crypto.scryptSync(adminPassword, salt, 64);
  const passwordHash = Buffer.concat([salt, derivedKey]).toString("base64");

  try {
    await prisma.usuario.create({
      data: {
        nombre: adminNombre,
        usuario: adminUsuario,
        correo: adminCorreo,
        password: passwordHash,
        rol: "ADMIN",
      },
    });

    console.log(`[MOTRIX] Admin "${adminUsuario}" creado exitosamente con rol: ADMIN`);
    console.log(`[MOTRIX] Credenciales: usuario="${adminUsuario}", password="${adminPassword}"`);
  } catch (error) {
    if (error instanceof PrismaClientKnownRequestError && error.code === "P2003") {
      console.warn("[MOTRIX] No se pudo crear al admin: referencia externa fallida (tabla dependiente no existe).");
    } else {
      console.error("[MOTRIX] Error al crear admin:", error.message);
    }
  }
}

module.exports = { createAdminIfNeeded };