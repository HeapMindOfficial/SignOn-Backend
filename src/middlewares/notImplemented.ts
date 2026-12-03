import type { NextFunction, Request, Response } from 'express';

import { ApiError } from '../utils/ApiError.js';

export function notImplemented(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notImplemented(`Route ${req.method} ${req.originalUrl} not implemented`));
}
