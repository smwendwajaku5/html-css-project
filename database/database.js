"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

function initializeDatabase(database) {
    database.exec(`
        CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            product TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `);
}

function createDatabase() {
    const dataDirectory = path.join(__dirname, "..", ".data");
    fs.mkdirSync(dataDirectory, { recursive: true });

    const database = new DatabaseSync(path.join(dataDirectory, "novatech.sqlite"));
    initializeDatabase(database);
    return database;
}

function createContactRepository(database) {
    const insertMessage = database.prepare(`
        INSERT INTO contact_messages (name, email, product, message)
        VALUES (?, ?, ?, ?)
    `);

    return {
        create(name, email, product, message) {
            const result = insertMessage.run(name, email, product, message);
            return Number(result.lastInsertRowid);
        }
    };
}

module.exports = { createContactRepository, createDatabase, initializeDatabase };
