import type { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { ApiError, zodDetails } from "../lib/http";

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} ${req.originalUrl} not found`,
      code: "NOT_FOUND",
    },
  });
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        message: "Validation failed",
        code: "VALIDATION_ERROR",
        details: zodDetails(error),
      },
    });
    return;
  }

  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      success: false,
      error: {
        message: error.message,
        code: error.code,
        ...(error.details ? { details: error.details } : {}),
      },
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      res.status(404).json({
        success: false,
        error: { message: "The requested record does not exist", code: "NOT_FOUND" },
      });
      return;
    }
    if (error.code === "P2002") {
      res.status(409).json({
        success: false,
        error: { message: "A record with those details already exists", code: "CONFLICT" },
      });
      return;
    }
  }

  if (error instanceof Prisma.PrismaClientInitializationError) {
    console.error("[api] Database connection failed:", error.message);
    res.status(503).json({
      success: false,
      error: {
        message: "The database is not reachable. Check DATABASE_URL and that PostgreSQL is running.",
        code: "DATABASE_UNAVAILABLE",
      },
    });
    return;
  }

  console.error("[api] Unhandled error:", error);
  res.status(500).json({
    success: false,
    error: { message: "Something went wrong on our side", code: "INTERNAL_ERROR" },
  });
}
