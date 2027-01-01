import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { memorySkillFiles, SkillsExtension } from "@modelcontextprotocol/server/ext/skills";
import { skillMd } from "./skill.ts";

const skills = await SkillsExtension.load(
  memorySkillFiles({ "english-word-notes/SKILL.md": skillMd }),
  { strict: true },
);

const mcp = createMcpHandler(() =>
  new McpServer({ name: "english", version: "1.0.0" }, { extensions: [skills] })
);

Deno.serve((req) => mcp.fetch(req));
