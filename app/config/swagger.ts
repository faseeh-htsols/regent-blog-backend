import swaggerJsDoc, { Options } from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { Express } from "express";
import logger from "./logger";
import app_conf from "./";
logger.info(`port ${app_conf.env.apiUrl}`);
export const setupSwagger = (app: Express): void => {
  const swaggerOptions: Options = {
    swaggerDefinition: {
      openapi: "3.0.0",
      info: {
        title: "Regent CMS",
        version: "1.0.0",
        description: "Regent CMS",
      },
      servers: [
        {
          url: app_conf.env.apiUrl,
          description: "Development server",
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
        schemas: {},
      },
      security: [
        {
          bearerAuth: [],
        },
      ],
    },
    apis: [
      "./app/routes/*.ts",
      "./app/models/*.ts",
      "./app/interfaces/*.ts",
      "./app/controllers/**/*.ts",
    ], // Path to your API routes
  };
  const swaggerDocs = swaggerJsDoc(swaggerOptions);
  logger.info(`API Docs: ${app_conf.env.apiUrl}/api/v1/docs`);
  app.use("/api/v1/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));
};
