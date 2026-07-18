const app = require("./app");
const env = require("./config/env");
const connectDatabase = require("./config/db");
const { ensureBucket } = require("./config/minio");
const Admin = require("./models/Admin");
const bcrypt = require("bcryptjs");

async function bootstrap() {
  await connectDatabase();

  // MinIO opsional saat development lokal: server tetap berjalan tanpa object storage
  try {
    await ensureBucket();
    console.log("MinIO bucket ready");
  } catch (error) {
    console.warn("MinIO not available, image upload disabled:", error.message);
  }

  const existing = await Admin.findOne({ email: env.adminEmail.toLowerCase() });
  if (!existing) {
    const hashedPassword = await bcrypt.hash(env.adminPassword, 10);
    await Admin.create({
      name: "Administrator",
      email: env.adminEmail.toLowerCase(),
      password: hashedPassword,
      role: "Admin"
    });
    console.log("Default admin created");
  }

  app.listen(env.port, () => {
    console.log(`API running at http://localhost:${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});
