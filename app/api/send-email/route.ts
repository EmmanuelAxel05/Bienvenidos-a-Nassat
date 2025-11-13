import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(request: Request) {
  try {
    const data = await request.json();
    console.log("Datos recibidos:", data);

    // CONFIGURA TU TRANSPORTER DE GMAIL CON APP PASSWORD
    let transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "axeltorrijos039@gmail.com",
        pass: "sjco qnjr uzbh muty", // <--- Pega aquí tu App Password generado, NO tu contraseña real
      },
    });

    let mailOptions = {
      from: "axeltorrijos039@gmail.com",
      to: "axeltorrijos039@gmail.com", // O el correo de admin
      subject: `TIENE UN NUEVO MENSAJE DE LA PAGINA: ${data.asunto}`,
      text: `
¡Tienes un nuevo mensaje desde el formulario de contacto!
---------------------------------------------------------
Nombre: ${data.nombre}
Correo: ${data.correo}
Teléfono: ${data.telefono}
Mensaje: ${data.mensaje}
      `,
    };

    let info = await transporter.sendMail(mailOptions);
    console.log("Respuesta nodemailer:", info);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Error en send-email API:", err);
    return NextResponse.json(
      { error: "No se pudo enviar el correo", detail: String(err) },
      { status: 500 }
    );
  }
}
