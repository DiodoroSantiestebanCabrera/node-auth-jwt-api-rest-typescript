import { Request, Response } from "express";
import { comparePassword, hashPassword } from "../services/password.service.js";
// import prisma from "../models/user.js"
import prisma from "../lib/prisma.js";
import { generateToken } from "../services/auth.service.js";
import { Prisma } from "../generated/prisma/client.js";

//  Va a devolver la promesa pero cuando se cumpla pero va ser vacio, n ova a responder nada(void)
export const register = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  try {
    if (!email) {
      res.status(400).json({ message: "El email es obligatorio" });
      return;
    }
    if (!password) {
      res.status(400).json({ message: "El password es oblitatorio" });
      return;
    }
    const hashedPassword = await hashPassword(password);
    console.log(hashedPassword);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    const token = generateToken(user);
    // 201 fue creado correctamente
    res.status(201).json({ token });
  } catch (error: any) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.status(400).json({
        message: "El email ingresado ya existe",
      });
    }

    console.log(error);
    res.status(500).json({ message: "Hubo un error en el registro" });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  try {
    if (!email) {
      res.status(400).json({ message: "El email es obligatorio" });
      return;
    }
    if (!password) {
      res.status(400).json({ message: "El password es obligatorio" });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      res.status(404).json({ message: "Usuario no encontrado" });
      return;
    }

    const passwordMatch = await comparePassword(password, user.password);
    if (!passwordMatch) {
      res.status(401).json({ error: "Usuario y contraseñas no coinciden" });
    }

    const token = generateToken(user);
    res.status(200).json({ token });
  } catch (error: any) {
    console.log("Error", error);
  }
};
