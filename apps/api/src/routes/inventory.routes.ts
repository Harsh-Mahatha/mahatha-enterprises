import { Router } from "express";
import { listStockMovementsQuerySchema, stockAdjustmentSchema, stockEntrySchema } from "@mahatha/validation";
import * as stockController from "../controllers/stock.controller";
import { requireAuth, requirePermission } from "../middleware/auth";
import { validateBody, validateQuery } from "../middleware/validate";

export const inventoryRouter = Router();

inventoryRouter.use(requireAuth);

inventoryRouter.get("/movements", validateQuery(listStockMovementsQuerySchema), stockController.listStockMovements);
inventoryRouter.post("/entries", validateBody(stockEntrySchema), stockController.createStockEntry);
inventoryRouter.post("/adjustments", requirePermission("stock:adjust"), validateBody(stockAdjustmentSchema), stockController.createStockAdjustment);
