import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function runCoralQuery(sql: string) {
  const sanitized = sql.replace(/\s+/g, " ").trim();

  const { stdout, stderr } = await execAsync(
    `coral.exe sql --format json "${sanitized}"`
  );

  if (stderr) {
    console.error(stderr);
  }

  return JSON.parse(stdout);
}