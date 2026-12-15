"use strict";

const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { DatabaseSync } = require("node:sqlite");
const { createApp, initializeDatabase } = require("../server");

const database = new DatabaseSync(":memory:");
initializeDatabase(database);
const server = createApp(database).listen(0, "127.0.0.1");
let baseUrl;

before(async () => {
    await new Promise((resolve) => server.once("listening", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
    database.close();
});

test("valid contact details are stored and return a confirmation", async () => {
    const response = await fetch(`${baseUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: "Ada Lovelace",
            email: "ada@example.com",
            product: "Laptop",
            message: "I'd like to know more about this laptop."
        })
    });

    assert.equal(response.status, 201);
    const result = await response.json();
    assert.equal(result.message, "Your message has been received.");
    assert.equal(typeof result.id, "number");

    const savedMessage = database.prepare(
        "SELECT name, email, product, message FROM contact_messages WHERE id = ?"
    ).get(result.id);
    assert.deepEqual({ ...savedMessage }, {
        name: "Ada Lovelace",
        email: "ada@example.com",
        product: "Laptop",
        message: "I'd like to know more about this laptop."
    });
});

test("invalid product choices are rejected without saving a message", async () => {
    const response = await fetch(`${baseUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: "Ada Lovelace",
            email: "ada@example.com",
            product: "Unlisted product",
            message: "Please send product details."
        })
    });

    assert.equal(response.status, 422);
    const result = await response.json();
    assert.equal(result.fields.product, "Choose one of the listed products.");
    assert.equal(database.prepare("SELECT COUNT(*) AS count FROM contact_messages").get().count, 1);
});
