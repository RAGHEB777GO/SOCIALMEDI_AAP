import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";
import { AppError } from "../utils/classError";

type ReqType = keyof Pick<Request, "body" | "params" | "query">;
type SchemaType = Partial<Record<ReqType, ZodType<any>>>;

export const Validation = (schema: SchemaType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const validationErrors: Record<string, any> = {};

    for (const key of Object.keys(schema) as ReqType[]) {
      const zodSchema = schema[key];
      if (!zodSchema) continue;

      const result = zodSchema.safeParse(req[key]);
      if (!result.success) {
        validationErrors[key] = result.error.flatten().fieldErrors;
      }
    }

    if (Object.keys(validationErrors).length) {
      throw new AppError(JSON.stringify(validationErrors), 400);
    }

    next();
  };
};
