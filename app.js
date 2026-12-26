"use strict";

// Passenger starts this file from the application root.
process.env.NODE_ENV = "production";
process.env.HOSTNAME = "0.0.0.0";
// Passenger requires a CommonJS startup file.
// eslint-disable-next-line @typescript-eslint/no-require-imports
require("./release/server.js");
