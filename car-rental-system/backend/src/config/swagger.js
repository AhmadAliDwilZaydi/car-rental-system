const swaggerJsdoc = require("swagger-jsdoc");

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "Car Rental Management API",
    version: "1.0.0",
    description: "REST API for Car Rental Management System"
  },
  servers: [
    {
      url: "/api/v1",
      description: "Base API"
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
  },
  security: [{ bearerAuth: [] }]
};

const swaggerSpec = swaggerJsdoc({
  swaggerDefinition,
  apis: ["./src/routes/*.js", "./src/models/*.js"]
});

module.exports = swaggerSpec;
