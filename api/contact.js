"use strict";

const express = require("express");

const PRODUCTS = new Set([
    "Smartphone",
    "Laptop",
    "Wireless Headphones",
    "Smartwatch",
    "Tablet"
]);

function createContactRouter(contactMessages) {
    const router = express.Router();

    router.post("/contact", (request, response) => {
        const body = request.body;
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return response.status(400).json({ error: "Please submit valid contact details." });
        }

        const name = typeof body.name === "string" ? body.name.trim() : "";
        const email = typeof body.email === "string" ? body.email.trim() : "";
        const product = typeof body.product === "string" ? body.product.trim() : "";
        const message = typeof body.message === "string" ? body.message.trim() : "";

        const errors = {};
        if (name.length < 2 || name.length > 100) {
            errors.name = "Name must be between 2 and 100 characters.";
        }
        if (
            email.length > 254
            || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            errors.email = "Enter a valid email address.";
        }
        if (!PRODUCTS.has(product)) {
            errors.product = "Choose one of the listed products.";
        }
        if (message.length < 5 || message.length > 5000) {
            errors.message = "Message must be between 5 and 5000 characters.";
        }

        if (Object.keys(errors).length > 0) {
            return response.status(422).json({
                error: "Please check the highlighted contact details.",
                fields: errors
            });
        }

        const id = contactMessages.create(name, email, product, message);
        return response.status(201).json({
            message: "Your message has been received.",
            id
        });
    });

    return router;
}

module.exports = { createContactRouter };
