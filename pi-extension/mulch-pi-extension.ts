/**
 * Mulch Domain Expertise Extension for Pi (Google ADK)
 *
 * Auto-installed by `bun install` in @os-eco/mulch-cli
 *
 * This extension integrates Mulch domain expertise with Pi,
 * providing semantic context, expertise tracking, and activity logging.
 *
 * Features:
 * - Activity tracking for Watchdog Tier 2 (prevents zombie classification)
 * - Domain expertise query with mulch_expertise tool
 * - Slash commands for Mulch operations
 * - Tool interception for file-based domain detection
 */

import type { ExtensionAPI, ExtensionContext } from "@mariozechner/pi-coding-agent";
import { existsSync, mkdirSync } from "node:fs";
import { join, dirname, parse } from "node:path";
import { homedir } from "node:os";

// Mulch state management
interface MulchState {
	expertiseLoaded: boolean;
	domainContext: Record<string, string>;
	lastScanTime: number;
}

const state: MulchState = {
	expertiseLoaded: false,
	domainContext: {},
	lastScanTime: 0,
};

const logger = {
	log: (msg: string) => console.log("[Mulch]", msg),
	debug: (msg: string, ...args: unknown[]) => console.debug("[Mulch]", msg, ...args),
	warn: (msg: string) => console.warn("[Mulch]", msg),
	error: (msg: string, err?: unknown) => console.error("[Mulch]", msg, err),
};

/**
 * Get the full path to mulch CLI.
 */
function getMlPath(): string {
	const home = homedir();
	const binName = process.platform === "win32" ? "ml.exe" : "ml";
	const bunBinPath = join(home, ".bun", "bin", binName);

	if (existsSync(bunBinPath)) return bunBinPath;
	return "ml";
}

/**
 * Find the project root by searching upwards for a .git directory.
 * Falls back to process.cwd() if no .git is found.
 */
function findProjectRoot(startDir: string = process.cwd()): string {
	let currentDir = startDir;
	const root = parse(currentDir).root;

	while (currentDir && currentDir !== root) {
		if (existsSync(join(currentDir, ".git"))) {
			return currentDir;
		}
		const parent = dirname(currentDir);
		if (parent === currentDir) break;
		currentDir = parent;
	}
	return startDir;
}

/**
 * Check if mulch CLI is available.
 */
async function isMulchAvailable(): Promise<boolean> {
	try {
		const { exec } = await import("child_process");
		const { promisify } = await import("util");
		const execAsync = promisify(exec);

		const mlPath = getMlPath();

		await execAsync(`"${mlPath}" --version`, {
			timeout: 5000,
		});
		return true;
	} catch {
		return false;
	}
}

/**
 * Execute Mulch command asynchronously.
 * Non-blocking - fires and forgets for background operations.
 */
async function runMlCommand(cmd: string, ctx?: ExtensionContext): Promise<void> {
	try {
		const { exec } = await import("child_process");
		const { promisify } = await import("util");
		const execAsync = promisify(exec);

		const mlPath = getMlPath();
		const fullCmd = cmd.replace(/^ml\b/, mlPath);
		const projectRoot = findProjectRoot();

		await execAsync(fullCmd, {
			timeout: 30000,
			cwd: projectRoot,
			env: {
				...process.env,
				PI_PROJECT_DIR: projectRoot,
			},
		});
	} catch (error) {
		// Silently ignore - don't disrupt Pi
		logger.debug("Mulch command failed", error);
	}
}

/**
 * Execute Mulch command and return output.
 * Blocking - returns stdout for tools that need responses.
 */
async function runMlCommandWithOutput(cmd: string, ctx?: ExtensionContext): Promise<string> {
	try {
		const { exec } = await import("child_process");
		const { promisify } = await import("util");
		const execAsync = promisify(exec);

		const mlPath = getMlPath();
		const fullCmd = cmd.replace(/^ml\b/, mlPath);
		const projectRoot = findProjectRoot();

		const result = await execAsync(fullCmd, {
			timeout: 30000,
			cwd: projectRoot,
			env: {
				...process.env,
				PI_PROJECT_DIR: projectRoot,
			},
		});

		return result.stdout?.trim() || "";
	} catch (error: any) {
		if (error.code === "ENOENT" || error.stderr?.includes("not recognized")) {
			logger.debug("Mulch CLI not found - command not available");
			throw new Error("Mulch CLI not found - run `bun install -g @os-eco/mulch-cli`");
		}
		logger.debug("Mulch command failed", error);
		throw error;
	}
}

/**
 * Attempt to extract JSON from potentially corrupted output.
 */
function extractJson(output: string): any {
	if (!output || output.trim() === "") {
		return { success: true };
	}

	// Try direct parse first
	try {
		return JSON.parse(output);
	} catch {
		// Look for first { and last }
		const start = output.indexOf("{");
		const end = output.lastIndexOf("}");
		if (start !== -1 && end !== -1 && end > start) {
			const cleaned = output.substring(start, end + 1);
			try {
				return JSON.parse(cleaned);
			} catch {
				return { success: false, error: "Invalid JSON" };
			}
		}
		return { success: false, error: "Invalid JSON" };
	}
}

/**
 * Detect expertise domain from file path.
 */
function detectDomainFromFilePath(filePath: string): string | null {
	const domainMappings: Record<string, string> = {
		"src/database/": "database",
		"src/db/": "database",
		"src/api/": "api",
		"src/routes/": "api",
		"src/auth/": "security",
		"src/middleware/": "architecture",
		"src/utils/": "utilities",
		"src/config/": "configuration",
		"tests/": "testing",
		"__tests__/": "testing",
		"*.test.": "testing",
		"*.spec.": "testing",
		"docs/": "documentation",
		".github/": "ci-cd",
		".gitlab/": "ci-cd",
		"docker/": "devops",
		"kubernetes/": "devops",
		"infra/": "devops",
		"package.json": "configuration",
		"tsconfig.json": "configuration",
		"bun.lock": "dependencies",
	};

	const filePathLower = filePath.toLowerCase();

	for (const [pattern, domain] of Object.entries(domainMappings)) {
		if (pattern.includes("*")) {
			const regex = new RegExp(pattern.replace(/\./g, "\\.").replace(/\*/g, ".*"));
			if (regex.test(filePathLower)) return domain;
		} else if (filePathLower.includes(pattern)) {
			return domain;
		}
	}

	return null;
}

/**
 * Initialize Mulch extension.
 */
async function initializeMulch(ctx: ExtensionContext): Promise<void> {
	if (state.expertiseLoaded) return;

	try {
		const mulchAvailable = await isMulchAvailable();
		if (!mulchAvailable) {
			logger.debug("Mulch CLI not found - skipping initialization");
			return;
		}

		const projectDir = findProjectRoot();
		const gitDirExists = existsSync(join(projectDir, ".git"));
		const mulchDir = join(projectDir, ".mulch");
		const mulchDirExists = existsSync(mulchDir);

		logger.debug(
			`Initializing Mulch. Project Dir: ${projectDir}, Git Exists: ${gitDirExists}, Mulch Dir: ${mulchDir}, Mulch Exists: ${mulchDirExists}`,
		);

		if (!mulchDirExists) {
			if (!gitDirExists) {
				logger.debug("No .git/ directory found - Mulch requires a git repository");
				ctx.ui?.notify?.(
					"Mulch: No .git/ directory found. Please run `git init` first.",
					"warning",
				);
				return;
			}

			try {
				logger.debug(`Auto-creating missing directory: ${mulchDir}`);
				mkdirSync(mulchDir, { recursive: true });
				ctx.ui?.notify?.(
					`Mulch: Created missing .mulch/ directory at ${mulchDir}. Run \`ml init\` to complete setup.`,
					"info",
				);
			} catch (error) {
				logger.debug(`Failed to auto-create directory: ${mulchDir}`, error);
				ctx.ui?.notify?.(
					`Mulch: No .mulch/ directory found at ${mulchDir}. Run \`ml init\` to initialize.`,
					"info",
				);
			}
			return;
		}

		state.expertiseLoaded = true;
		ctx.ui?.notify?.("Mulch: Expertise tracking ready", "info");
		logger.log("Mulch initialized");
	} catch (error: any) {
		if (error.message?.includes("CLI not found")) {
			logger.debug("Mulch CLI not installed");
			return;
		}
		logger.debug("Failed to initialize Mulch", error);
		ctx.ui?.notify?.("Mulch: Initialization encountered issues", "warning");
	}
}

/**
 * Cleanup Mulch session.
 */
async function cleanupMulch(ctx: ExtensionContext): Promise<void> {
	try {
		if (!state.expertiseLoaded) return;

		logger.log("Cleaning up Mulch expertise...");

		// Auto-learn from session changes
		const hash = await getCurrentCommitHash();
		if (hash) {
			logger.debug("Learning from recent changes...");
			try {
				await runMlCommand("ml learn", ctx);
			} catch (e) {
				logger.debug("Mulch learn skipped - likely not initialized");
			}
		}
	} catch (err) {
		logger.debug("Mulch cleanup failed", err);
	} finally {
		state.expertiseLoaded = false;
		state.domainContext = {};
	}
}

/**
 * Get current git commit hash.
 */
async function getCurrentCommitHash(): Promise<string | null> {
	try {
		const { exec } = await import("child_process");
		const { promisify } = await import("util");
		const execAsync = promisify(exec);

		const result = await execAsync("git rev-parse HEAD", {
			timeout: 5000,
		});

		return result.stdout?.trim() || null;
	} catch {
		return null;
	}
}

/**
 * Main extension factory function.
 */
export default function (pi: ExtensionAPI) {
	// ========================================
	// SESSION LIFECYCLE
	// ========================================

	/**
	 * Session Start - Initialize Mulch
	 */
	pi.on("session_start", async (_event: any, ctx: ExtensionContext) => {
		logger.log("Session started - initializing Mulch");
		await initializeMulch(ctx);
	});

	/**
	 * Session Shutdown - Cleanup and log activity
	 */
	pi.on("session_shutdown", async (_event: any, ctx: ExtensionContext) => {
		logger.log("Session shutting down");

		// Activity tracking for Watchdog Tier 2
		try {
			await runMlCommand("ml learn", ctx);
			logger.debug("Activity logged: mulch learn");
		} catch (error: any) {
			logger.debug("Failed to run mulch learn", error);
		}

		await cleanupMulch(ctx);
	});

	// ========================================
	// ACTIVITY TRACKING (Watchdog Tier 2)
	// ========================================

	/**
	 * Tool Execution End - Log activity to prevent zombie classification
	 */
	pi.on("tool_execution_end", async (event: any, ctx: ExtensionContext) => {
		const toolName = event.toolName;
		const toolInput = event.input as Record<string, unknown>;

		// Track file operations for domain expertise
		if (toolName === "read_file" || toolName === "view_file") {
			const filePath = toolInput.path as string | undefined;
			if (filePath) {
				const domain = detectDomainFromFilePath(filePath);
				if (domain) {
					logger.debug(`Domain activity detected: ${domain}`);
				}
			}
		}
	});

	// ========================================
	// TOOL INTERCEPTION
	// ========================================

	/**
	 * Tool Call - Track for Mulch-related operations
	 */
	pi.on("tool_call", async (event: any, ctx: ExtensionContext) => {
		const toolName = event.toolName;
		const toolInput = event.input as Record<string, unknown>;

		// Intercept read_file to provide domain context
		if (toolName === "read_file" || toolName === "view_file") {
			const filePath = toolInput.path as string | undefined;
			if (filePath) {
				const domain = detectDomainFromFilePath(filePath);
				if (domain && !state.domainContext[domain]) {
					logger.debug(`Interested in domain: ${domain}`);
				}
			}
		}
	});

	/**
	 * Tool Result - Learn from successful operations
	 */
	pi.on("tool_result", async (event: any, ctx: ExtensionContext) => {
		// Auto-learn after file modifications
		const toolName = event.toolName;
		if (toolName === "write_file" || toolName === "edit_file") {
			logger.debug("File modified - expertise can be learned");
		}
	});

	// ========================================
	// CUSTOM TOOLS
	// ========================================

	/**
	 * mulch_expertise - Query domain expertise
	 */
	pi.registerTool({
		name: "mulch_expertise",
		label: "Query Domain Expertise",
		description: "Query Mulch for domain-specific expertise and patterns",
		parameters: {
			type: "object",
			properties: {
				domain: {
					type: "string",
					description: "Domain to query (e.g. 'database', 'security', 'api')",
				},
				query: {
					type: "string",
					description: "Search query for specific patterns",
				},
			},
			required: ["query"],
		} as any,
		async execute(
			_toolCallId: string,
			params: any,
			_signal: any,
			_onUpdate: any,
			ctx: ExtensionContext,
		) {
			if (!state.expertiseLoaded) {
				await initializeMulch(ctx);
			}

			try {
				let cmd = `ml query "${params.query.replace(/"/g, '\\"')}"`;
				if (params.domain) {
					cmd += ` --domain ${params.domain}`;
				}

				const output = await runMlCommandWithOutput(cmd, ctx);

				return {
					content: [
						{
							type: "text",
							text: output || "No specific expertise found for this query.",
						},
					],
					details: { query: params.query, domain: params.domain },
				};
			} catch (error: any) {
				return {
					content: [
						{
							type: "text",
							text: `Failed to query expertise: ${error.message}`,
						},
					],
					details: { error: String(error) },
					isError: true,
				};
			}
		},
	});

	/**
	 * mulch_status - Get Mulch status
	 */
	pi.registerTool({
		name: "mulch_status",
		label: "Get Mulch Status",
		description: "Check Mulch configuration and expertise status",
		parameters: {} as any,
		async execute(
			_toolCallId: string,
			_params: any,
			_signal: any,
			_onUpdate: any,
			ctx: ExtensionContext,
		) {
			try {
				const output = await runMlCommandWithOutput("ml status", ctx);
				return {
					content: [{ type: "text", text: output }],
					details: {},
				};
			} catch (error: any) {
				return {
					content: [{ type: "text", text: `Failed to get status: ${error.message}` }],
					details: { error: String(error) },
					isError: true,
				};
			}
		},
	});

	/**
	 * mulch_learn - Learn from recent changes
	 */
	pi.registerTool({
		name: "mulch_learn",
		label: "Learn from Git Changes",
		description: "Extract expertise from recent git commits",
		parameters: {} as any,
		async execute(
			_toolCallId: string,
			_params: any,
			_signal: any,
			_onUpdate: any,
			ctx: ExtensionContext,
		) {
			try {
				const output = await runMlCommandWithOutput("ml learn", ctx);
				return {
					content: [{ type: "text", text: output }],
					details: {},
				};
			} catch (error: any) {
				return {
					content: [{ type: "text", text: `Failed to learn: ${error.message}` }],
					details: { error: String(error) },
					isError: true,
				};
			}
		},
	});

	// ========================================
	// CUSTOM COMMANDS (UI Integration)
	// ========================================

	/**
	 * /ml - Mulch commands
	 */
	pi.registerCommand("ml", {
		description: "Mulch domain expertise tracking",
		getArgumentCompletions: (prefix: string) => {
			const subcommands = [
				"status", "query", "learn", "init", "sync", "doctor",
				"add", "record", "search", "prime", "validate", "upgrade",
				"onboard", "ready", "diff", "compact"
			];
			const filtered = subcommands.filter((s) => s.startsWith(prefix));
			return filtered.length > 0 ? filtered.map((s) => ({ value: s, label: s })) : null;
		},
		handler: async (args: string, ctx: ExtensionContext) => {
			const parts = args.trim().split(/\s+/);
			const subcommand = parts[0] || "";

			try {
				let output: string;

				switch (subcommand) {
					case "status":
						output = await runMlCommandWithOutput("ml status", ctx);
						ctx.ui?.notify?.(output || "Status displayed", "info");
						return;
					case "query":
						const query = parts.slice(1).join(" ");
						if (!query) {
							ctx.ui?.notify?.(
								"Usage: /ml query <terms> [--domain <name>] [--type <type>]\n\n" +
								"Examples:\n" +
								"  /ml query database connection pooling\n" +
								"  /ml query authentication --domain security\n" +
								"  /ml query testing best practices --type pattern",
								"info",
							);
							return;
						}
						output = await runMlCommandWithOutput(`ml query "${query.replace(/"/g, '\\"')}"`, ctx);
						ctx.ui?.notify?.(output || "Query completed", "info");
						return;
					case "learn":
						output = await runMlCommandWithOutput("ml learn", ctx);
						ctx.ui?.notify?.(output || "Learn completed", "info");
						return;
					case "init":
						output = await runMlCommandWithOutput("ml init", ctx);
						ctx.ui?.notify?.(output || "Mulch initialized successfully", "info");
						return;
					case "sync":
						output = await runMlCommandWithOutput("ml sync", ctx);
						ctx.ui?.notify?.(output || "Sync completed", "info");
						return;
					case "doctor":
						output = await runMlCommandWithOutput("ml doctor", ctx);
						ctx.ui?.notify?.(output || "Health checks completed", "info");
						return;
					case "add":
						const domain = parts.slice(1).join(" ");
						if (!domain) {
							ctx.ui?.notify?.("Usage: /ml add <domain>\n\nExamples:\n  /ml add database\n  /ml add security\n  /ml add api-design", "info");
							return;
						}
						output = await runMlCommandWithOutput(`ml add "${domain.replace(/"/g, '\\"')}"`, ctx);
						ctx.ui?.notify?.(output || `Domain '${domain}' added`, "info");
						return;
					case "record":
						const recordArgs = parts.slice(1).join(" ");
						if (!recordArgs) {
							ctx.ui?.notify?.(
								"Usage: /ml record <domain> [content] [--type <type>] [--tags <tags>]\n\n" +
								"Examples:\n" +
								"  /ml record database 'Use connection pooling with HikariCP'\n" +
								"  /ml record security 'Implement rate limiting for auth endpoints' --type convention\n" +
								"  /ml record api 'Use RESTful naming conventions' --tags api,rest",
								"info",
							);
							return;
						}
						output = await runMlCommandWithOutput(`ml record ${recordArgs}`, ctx);
						ctx.ui?.notify?.(output || "Record added", "info");
						return;
					case "search":
						const searchArgs = parts.slice(1).join(" ");
						if (!searchArgs) {
							ctx.ui?.notify?.("Usage: /ml search <query> [--domain <name>]\n\nExamples:\n  /ml search connection pooling\n  /ml search auth --domain security", "info");
							return;
						}
						output = await runMlCommandWithOutput(`ml search "${searchArgs.replace(/"/g, '\\"')}"`, ctx);
						ctx.ui?.notify?.(output || "Search completed", "info");
						return;
					case "prime":
						const primeDomains = parts.slice(1).join(" ");
						output = await runMlCommandWithOutput(primeDomains ? `ml prime ${primeDomains}` : "ml prime", ctx);
						ctx.ui?.notify?.(output || "Prime generated", "info");
						return;
					case "validate":
						output = await runMlCommandWithOutput("ml validate", ctx);
						ctx.ui?.notify?.(output || "Validation completed", "info");
						return;
					case "upgrade":
						ctx.ui?.notify?.("Checking for Mulch updates...", "info");
						output = await runMlCommandWithOutput("ml upgrade", ctx);
						ctx.ui?.notify?.(output || "Upgrade check completed", "info");
						return;
					case "onboard":
						output = await runMlCommandWithOutput("ml onboard", ctx);
						ctx.ui?.notify?.(output || "Onboard snippet generated", "info");
						return;
					case "ready":
						output = await runMlCommandWithOutput("ml ready", ctx);
						ctx.ui?.notify?.(output || "Recently added records displayed", "info");
						return;
					case "diff":
						const diffArgs = parts.slice(1).join(" ");
						output = await runMlCommandWithOutput(diffArgs ? `ml diff ${diffArgs}` : "ml diff", ctx);
						ctx.ui?.notify?.(output || "Diff completed", "info");
						return;
					case "compact":
						const compactArgs = parts.slice(1).join(" ");
						output = await runMlCommandWithOutput(compactArgs ? `ml compact ${compactArgs}` : "ml compact", ctx);
						ctx.ui?.notify?.(output || "Compact completed", "info");
						return;
					case "":
						// Show status by default
						output = await runMlCommandWithOutput("ml status", ctx);
						ctx.ui?.notify?.(output || "Status displayed", "info");
						return;
					default:
						ctx.ui?.notify?.(`Unknown subcommand: ${subcommand}`, "warning");
						ctx.ui?.notify?.(
							"Available: status, query, learn, init, sync, doctor, add, record, search, prime, validate, upgrade, onboard, ready, diff, compact",
							"info",
						);
						return;
				}
			} catch (error: any) {
				ctx.ui?.notify?.(`Mulch error: ${error.message}`, "error");
			}
		},
	});

	logger.log("Mulch extension loaded");
}
