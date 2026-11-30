const crypto = require("crypto");
const SecurityUser = require("../models/SecurityUser");
const { isDBConnected } = require("../config/db");

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be configured in production.");
  }
  return "help-at-2am-security-secret-2026";
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash).split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload) {
  const data = {
    ...payload,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(data)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    );
    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

// In-memory fallback user when MongoDB is unavailable
const fallbackUsers = [
  {
    username: "security",
    name: "Campus Security Officer",
    role: "Security Officer",
    passwordHash: hashPassword("security123"),
  },
];

async function seedDefaultSecurityUser() {
  if (!isDBConnected()) return;

  try {
    const username = process.env.SECURITY_USERNAME || "security";
    const password = process.env.SECURITY_PASSWORD || "security123";
    const existing = await SecurityUser.findOne({ username });
    if (!existing) {
      await SecurityUser.create({
        username,
        name: "Campus Security Officer",
        role: "Security Officer",
        passwordHash: hashPassword(password),
      });
      console.log(`Seeded default security user (username: ${username})`);
    } else if (!verifyPassword(password, existing.passwordHash)) {
      existing.passwordHash = hashPassword(password);
      await existing.save();
      console.log(
        `Updated configured security user password (username: ${username})`
      );
    }
  } catch (error) {
    console.error("Failed to seed security user:", error.message);
    if (process.env.NODE_ENV === "production") {
      throw error;
    }
  }
}

async function login(req, res) {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: "Username and password are required.",
    });
  }

  if (process.env.NODE_ENV === "production" && !isDBConnected()) {
    return res.status(503).json({
      success: false,
      message: "Database unavailable. Please try again later.",
    });
  }

  const normalizedUsername = String(username).trim().toLowerCase();

  try {
    let user = null;

    if (isDBConnected()) {
      user = await SecurityUser.findOne({ username: normalizedUsername });
    } else {
      user = fallbackUsers.find((u) => u.username === normalizedUsername);
    }

    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const userPayload = {
      username: user.username,
      name: user.name,
      role: user.role,
    };

    const token = signToken(userPayload);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: userPayload,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to process login.",
    });
  }
}

function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
}

module.exports = {
  login,
  getMe,
  verifyToken,
  seedDefaultSecurityUser,
};
