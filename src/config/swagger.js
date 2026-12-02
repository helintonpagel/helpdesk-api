import fs from "node:fs";
import YAML from "yaml";
import { env } from "./env.js";

const fileUrl = new URL("../../docs/openapi.yaml", import.meta.url);
const fileContent = fs.readFileSync(fileUrl, "utf8");

export const openApiSpec = YAML.parse(fileContent);

openApiSpec.servers = [
  {
    url: `http://localhost:${env.port}`,
    description: "Servidor local",
  },
];
