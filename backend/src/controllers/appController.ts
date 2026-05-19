import type { NextFunction, Request, Response } from "express";

export const getHello = (req: Request, res: Response, next: NextFunction) => {
    res.send('Hello World!');
}