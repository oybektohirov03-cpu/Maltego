const { ensureDb, mutateDb } = require("./db");
const { hashPassword, now, id } = require("./utils");

ensureDb();

mutateDb((db) => {
  const email = "admin@bmi.local";
  if (db.users.some((user) => user.email === email)) {
    console.log("Seed user already exists:", email);
    return;
  }

  const user = {
    id: id("usr"),
    firstName: "Admin",
    lastName: "User",
    email,
    passwordHash: hashPassword("Admin#2026"),
    role: "admin",
    status: "active",
    emailVerifiedAt: now(),
    lastLoginAt: null,
    createdAt: now(),
    updatedAt: now(),
  };

  db.users.push(user);
  db.projects.push({
    id: id("prj"),
    userId: user.id,
    name: "Demo investigation",
    description: "Seed qilingan demo project",
    status: "active",
    createdAt: now(),
    updatedAt: now(),
  });
  db.auditLogs.push({ id: id("audit"), userId: user.id, action: "seed_user_created", details: { email }, createdAt: now() });
  console.log("Seed user created:", email, "password: Admin#2026");
});
