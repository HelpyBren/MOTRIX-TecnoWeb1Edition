/* ======================================================================
   MOTRIX — Crear (o restablecer) un administrador desde la terminal.
   Uso:  npm run admin:crear
   ====================================================================== */
"use strict";

const { PrismaClient } = require('@prisma/client');
const { hashPassword, passwordProblem } = require('./server/utils/security.cjs');

const prisma = new PrismaClient();

async function createAdmin() {
  const username = 'admin';
  const email = 'admin@motrix.com';
  const password = 'Cambiar123'; // Change this!
  const problema = passwordProblem(password);
  if (problema) throw new Error(problema);

  try {
    const existing = await prisma.usuario.findFirst({
      where: { OR: [{ usuario: username }, { correo: email }] }
    });

    const hashedPassword = await hashPassword(password);

    if (existing) {
      await prisma.usuario.update({
        where: { id: existing.id },
        data: {
          nombre: 'Administrador',
          usuario: username,
          correo: email,
          passwordHash: hashedPassword,
          rol: 'ADMIN',
          activo: true,
          intentosFallidos: 0,
          bloqueadoHasta: null,
        }
      });
      console.log('\n✔ Usuario "' + username + '" actualizado como administrador.');
    } else {
      const user = await prisma.usuario.create({
        data: {
          nombre: 'Administrador',
          usuario: username,
          correo: email,
          passwordHash: hashedPassword,
          rol: 'ADMIN',
          activo: true
        }
      });
      console.log('\n✔ Administrador "' + username + '" creado.');
    }

    console.log('   - Usuario: ' + username);
    console.log('   - Email: ' + email);
    console.log('   - Contraseña: ' + password);
    console.log('\nCambia la contraseña después de iniciar sesión.');

  } catch (error) {
    console.error('\n✖ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();