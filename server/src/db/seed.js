import bcrypt from "bcryptjs";
import { pool } from "./pool.js";

const passwordHash = await bcrypt.hash("Password@1", 12);

const client = await pool.connect();
try {
  await client.query("BEGIN");
  const users = await client.query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES
       ('Platform System Administrator', 'admin@ratehub.dev', $1, '12 Administration Avenue, Bengaluru', 'ADMIN'),
       ('Meadow Market Store Owner', 'owner@ratehub.dev', $1, '44 Market Road, Bengaluru', 'OWNER'),
       ('Sample Registered Customer', 'user@ratehub.dev', $1, '8 Residency Road, Bengaluru', 'USER'),
       ('Another Registered Customer', 'maya@ratehub.dev', $1, '19 Church Street, Bengaluru', 'USER')
     ON CONFLICT (email) DO NOTHING
     RETURNING id, email`,
    [passwordHash],
  );

  const owner = users.rows.find((user) => user.email === "owner@ratehub.dev");
  const normalUsers = users.rows.filter((user) =>
    ["user@ratehub.dev", "maya@ratehub.dev"].includes(user.email),
  );

  if (owner) {
    const store = await client.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ('Meadow Market Grocery Store', 'hello@meadowmarket.dev', '44 Market Road, Bengaluru', $1)
       ON CONFLICT (email) DO UPDATE SET owner_id = EXCLUDED.owner_id
       RETURNING id`,
      [owner.id],
    );

    for (const [index, user] of normalUsers.entries()) {
      await client.query(
        `INSERT INTO ratings (user_id, store_id, score)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, store_id) DO UPDATE SET score = EXCLUDED.score`,
        [user.id, store.rows[0].id, index === 0 ? 5 : 4],
      );
    }
  }

  await client.query(
    `INSERT INTO stores (name, email, address)
     VALUES
       ('Northstar Books and Stationery', 'contact@northstar.dev', '21 Library Lane, Bengaluru'),
       ('Everyday Home Essentials Store', 'team@everydayhome.dev', '77 Indiranagar Main Road, Bengaluru')
     ON CONFLICT (email) DO NOTHING`,
  );
  await client.query("COMMIT");
  console.log("Seed data inserted. All demo passwords: Password@1");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
