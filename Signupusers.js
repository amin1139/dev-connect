// Usage: node signupUsers.js
// Requires Node 18+ (built-in fetch). Server pehle se chal raha hona chahiye.

const users = require("./user.json");

const URL = "http://localhost:3000/signup";

const run = async () => {
  let success = 0;
  let failed = 0;

  for (const user of users) {
    try {
      const res = await fetch(URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });

      const text = await res.text();

      console.log(text)

      if (res.ok) {
        success++;
        console.log(`✅ ${user.email} -> ${res.status}`);
      } else {
        failed++;
        console.log(`❌ ${user.email} -> ${res.status} ${text}`);
      }
    } catch (err) {
      failed++;
      console.log(`❌ ${user.email} -> ${err.message}`);
    }
  }

  console.log(`\nDone. Success: ${success}, Failed: ${failed}`);
};

run();