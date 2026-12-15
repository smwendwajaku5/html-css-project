"use strict";

const express = require("express");
const path = require("node:path");
const { createContactRouter } = require("./api/contact");
const {
    createContactRepository,
    createDatabase,
    initializeDatabase
} = require("./database/database");

function createApp(database) {
    const app = express();

    app.use(express.json({ limit: "10kb" }));

    app.get("/", (request, response) => {
        response.sendFile(path.join(__dirname, "index.html"));
    });

    app.get("/style.css", (request, response) => {
        response.sendFile(path.join(__dirname, "style.css"));
    });

    app.get("/script.js", (request, response) => {
        response.sendFile(path.join(__dirname, "script.js"));
    });

    app.use("/api", createContactRouter(createContactRepository(database)));

    app.use((error, request, response, next) => {
        if (response.headersSent) {
            return next(error);
        }

        if (error.type === "entity.parse.failed") {
            return response.status(400).json({ error: "Please submit valid JSON." });
        }
        if (error.type === "entity.too.large") {
            return response.status(413).json({ error: "Your request is too large." });
        }

        console.error("Request failed:", error);
        return response.status(500).json({ error: "An unexpected server error occurred." });
    });

    return app;
}

function startServer() {
    const database = createDatabase();

    const port = Number(process.env.PORT) || 3000;
    const server = createApp(database).listen(port, () => {
        console.log(`NovaTech server listening at http://localhost:${port}`);
    });

    const closeServer = () => {
        server.close(() => {
            database.close();
            process.exit(0);
        });
    };

    process.on("SIGINT", closeServer);
    process.on("SIGTERM", closeServer);
}

if (require.main === module) {
    startServer();
}

module.exports = { createApp, initializeDatabase };
