const path = require("node:path");

module.exports = {
  webpack(config, { isServer }) {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@huggingface/transformers$": isServer
        ? path.join(__dirname, "lib/transformers-server-stub.js")
        : path.join(__dirname, "node_modules/@huggingface/transformers/dist/transformers.web.js"),
    };
    return config;
  },
};
