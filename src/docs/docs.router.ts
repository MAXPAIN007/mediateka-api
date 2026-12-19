import { resolve } from "node:path";
import { Router } from "express";
import swaggerUi from "swagger-ui-express";

const OPENAPI_PATH = "/openapi.yaml";
const OPENAPI_FILE = resolve(import.meta.dirname, "../../docs/openapi.yaml");

// Login happens through "Try it out" on POST /auth/login, so the Authorize
// button and the lock icons are hidden.
const hideAuthorizeCss = `
  .swagger-ui .authorization__btn,
  .swagger-ui .auth-wrapper { display: none; }
`;

export const docsRouter = Router();

docsRouter.get(OPENAPI_PATH, (_req, res) => {
  res.sendFile(OPENAPI_FILE);
});

docsRouter.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(undefined, {
    customCss: hideAuthorizeCss,
    swaggerOptions: { url: OPENAPI_PATH },
  }),
);
