import { signUp, login, anonymousLogin, logout } from "./authHelpers";


async function testAuth() {
  console.log("---- Mentor Signup/Login Test ----");
  // 1. Sign up a mentor
  await signUp("mentor1@example.com", "password123");

  // 2. Login with mentor credentials
  await login("mentor1@example.com", "password123");

  // 3. Logout mentor
  await logout();

  console.log("---- Anonymous Login Test ----");
  // 4. Anonymous login
  await anonymousLogin();

  // 5. Logout anonymous user
  await logout();
}

testAuth().catch(console.error);
