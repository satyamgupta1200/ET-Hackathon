import swaggerJSDoc from "swagger-jsdoc";

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "SafeVision AI API Spec",
      version: "1.0.0",
      description: "Industrial HSE Surveillance, SCADA and AI analysis endpoints"
    },
    servers: [
      {
        url: "http://localhost:4000",
        description: "Development server"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    }
  },
  apis: ["./src/routes/*.ts", "./src/routes/*.js"]
};

export const swaggerSpec = swaggerJSDoc(options);
export default swaggerSpec;
