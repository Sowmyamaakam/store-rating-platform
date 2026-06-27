import test from "node:test";
import assert from "node:assert/strict";
import {
  passwordSchema,
  ratingSchema,
  registerSchema,
  validate,
} from "../src/lib/validation.js";

test("registration accepts valid user details and normalizes email", () => {
  const result = validate(registerSchema, {
    name: "A Valid Registered User",
    email: "USER@Example.COM",
    address: "12 Test Street",
    password: "Password@1",
  });
  assert.equal(result.error, undefined);
  assert.equal(result.data.email, "user@example.com");
});

test("name must contain at least 20 characters", () => {
  const result = validate(registerSchema, {
    name: "Short Name",
    email: "user@example.com",
    address: "",
    password: "Password@1",
  });
  assert.equal(result.error[0].field, "name");
});

test("password requires uppercase and special characters", () => {
  assert.equal(passwordSchema.safeParse("password1").success, false);
  assert.equal(passwordSchema.safeParse("Password1").success, false);
  assert.equal(passwordSchema.safeParse("Password@1").success, true);
});

test("rating is restricted to integer values from one to five", () => {
  assert.equal(ratingSchema.safeParse({ score: 1 }).success, true);
  assert.equal(ratingSchema.safeParse({ score: 5 }).success, true);
  assert.equal(ratingSchema.safeParse({ score: 0 }).success, false);
  assert.equal(ratingSchema.safeParse({ score: 6 }).success, false);
  assert.equal(ratingSchema.safeParse({ score: 3.5 }).success, false);
});
