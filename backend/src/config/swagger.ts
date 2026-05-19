import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "FarmDirect API",
      version: "1.0.0",
      description:
        "API documentation for FarmDirect - A marketplace connecting farmers and traders directly",
      contact: {
        name: "FarmDirect Team",
      },
    },
    servers: [
      {
        url: "http://localhost:3000",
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
      schemas: {
        User: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            role: { type: "string", enum: ["FARMER", "TRADER", "ADMIN"] },
            phone: { type: "string" },
            address: {
              type: "object",
              properties: {
                state: { type: "string" },
                district: { type: "string" },
                pin: { type: "string" },
              },
            },
            isVerified: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Product: {
          type: "object",
          properties: {
            _id: { type: "string" },
            farmerId: { type: "string" },
            name: { type: "string" },
            description: { type: "string" },
            category: { type: "string" },
            images: { type: "array", items: { type: "string" } },
            price: { type: "number" },
            priceUnit: {
              type: "string",
              enum: ["per kg", "per quintal", "per nos"],
            },
            quantity: { type: "number" },
            status: { type: "string", enum: ["PENDING", "APPROVED"] },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Order: {
          type: "object",
          properties: {
            _id: { type: "string" },
            productId: { type: "string" },
            farmerId: { type: "string" },
            traderId: { type: "string" },
            quantity: { type: "number" },
            totalAmount: { type: "number" },
            status: {
              type: "string",
              enum: ["PENDING", "CONFIRMED", "COMPLETED"],
            },
            orderDate: { type: "string", format: "date-time" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string" },
          },
        },
      },
    },
    tags: [
      { name: "Authentication", description: "User authentication endpoints" },
      { name: "Products", description: "Product management endpoints" },
      { name: "Orders", description: "Order management endpoints" },
      { name: "Admin", description: "Admin operations endpoints" },
    ],
  },
  apis: ["./src/routes/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
