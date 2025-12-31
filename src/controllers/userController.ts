import { Request, Response } from "express";
import { hashPassword } from "../services/password.service.js";
import prisma from "../lib/prisma.js";
import { Prisma } from "../generated/prisma/client.js";

export const createUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email) {
      res.status(400).json({ message: "El email es obligatorio" });
      return;
    }
    if (!password) {
      res.status(400).json({ message: "El password es oblitatorio" });
      return;
    }
    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });
    res.status(201).json(user);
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
    res.status(500).json({ error: "Hubo un error, pruebe mas tarde" });
  }
};

export const getAllUsers = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const users = await prisma.user.findMany();
    res.status(200).json(users);
  } catch (error: any) {
    console.log(error);
    res.status(500).json({ error: "Hubo un error, pruebe mas tarde" });
  }
};

export const getUserById = async (
  req: Request,
  res: Response
): Promise<void> => {
  const userId = parseInt(req.params.id!);
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });
    if (!user) {
      res.status(404).json({ error: "El usuario no fue encontrado" });
      return;
    }
    res.status(200).json(user);
  } catch (error: any) {
    console.log(error);
    res.status(500).json({ error: "Hubo un error, pruebe mas tarde" });
  }
};

export const updatedUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  const userId = parseInt(req.params.id!);
  const { email, password } = req.body;
  try {
    let dateToUpdate: any = { ...req.body };

    if (password) {
      const hashedPassword = await hashPassword(password);
      dateToUpdate.password = hashedPassword;
    }
    if (email) {
      dateToUpdate.email = email;
    }

    const user = await prisma.user.update({
      where: {
        id: userId,
      },
      data: dateToUpdate,
    });

    res.status(200).json(user);
  } catch (error: any) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.status(400).json({
        message: "El email ingresado ya existe",
      });
    } else if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).json("Usuario no encontrado");
    } else {
      console.log(error);
      res.status(500).json({ error: "Hubo un error, pruebe mas tarde" });
    }
  }
};

export const deleteUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  const userId = parseInt(req.params.id!);
  try {
    await prisma.user.delete({
      where: {
        id: userId,
      },
    });
    res
      .status(200)
      .json({
        message: `El usuario ${userId} ha sido eliminado`,
      })
      .end();
  } catch (error: any) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).json("Usuario no encontrado");
    } else {
      console.log(error);
      res.status(500).json({ error: "Hubo un error, pruebe mas tarde" });
    }
  }
};
