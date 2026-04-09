import { Router, type IRouter } from "express";
import healthRouter from "./health";
import riskProfilesRouter from "./riskProfiles";
import portfoliosRouter from "./portfolios";
import recommendationsRouter from "./recommendations";
import marketDataRouter from "./marketData";
import dashboardRouter from "./dashboard";
import openaiRouter from "./openai/index";

const router: IRouter = Router();

router.use(healthRouter);
router.use(riskProfilesRouter);
router.use(portfoliosRouter);
router.use(recommendationsRouter);
router.use(marketDataRouter);
router.use(dashboardRouter);
router.use(openaiRouter);

export default router;
