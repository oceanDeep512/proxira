import { expect, it } from "vitest";
import { parseBody, redactBodyView } from "../../dashboard/src/lib/body.js";
import { buildCurlCommand } from "../../dashboard/src/lib/format.js";
import { createTestApp } from "./helpers.js";

it("masks sensitive query values in copied cURL without changing the recorded request", async () => {
  const { app } = await createTestApp();
  const path = "/orders?token=firstSecret&page=2&token=secondSecret&%61pi_key=thirdSecret";
  await app.request("/proxira" + path, {
    method: "POST",
    headers: { authorization: "Bearer headerSecret", "content-type": "application/json" },
    body: JSON.stringify({ password: "bodySecret" }),
  });
  const { items } = await (await app.request("/_proxira/api/records")).json();
  const masked = buildCurlCommand(items[0]);
  expect(masked).not.toContain("Secret");
  expect(masked).toContain("page=2");
  expect(masked.match(/token=/g)).toHaveLength(2);
  const raw = buildCurlCommand(items[0], true);
  expect(raw).toContain(path);
  expect(raw).toContain("headerSecret");
  expect(raw).toContain("bodySecret");
});

it.each([
  ["application/json", '{"user":{"cookie" : "cookieSecret","password" : "passwordSecret","\\u0074oken":"tokenSecret"},"page":2}'],
  ["application/x-www-form-urlencoded", "token=firstSecret&page=2&%74oken=secondSecret"],
])("masks %s fields and lets cURL compute the transmitted length", async (contentType, body) => {
  const { app } = await createTestApp();
  await app.request("/proxira/orders", {
    method: "POST",
    headers: { "content-type": contentType, "content-length": String(body.length) },
    body,
  });
  const { items } = await (await app.request("/_proxira/api/records")).json();
  const view = redactBodyView(parseBody(items[0].requestBody, items[0].requestHeaders));
  expect(JSON.stringify(view)).not.toContain("Secret");
  const masked = buildCurlCommand(items[0]);
  expect(masked).not.toContain("Secret");
  expect(masked).toContain("page");
  expect(masked).not.toMatch(/content-length/i);
  expect(buildCurlCommand(items[0], true)).toContain(body);
});
