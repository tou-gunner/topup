module.exports = {
  apps: [
    {
      name: "termthuek",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3013",
      interpreter: "/www/server/nvm/versions/node/v24.15.0/bin/node",
      cwd: "/www/wwwroot/topup.lntdev.com",
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3013,
      },
    },
  ],
};
