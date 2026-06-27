import neo4j, { Driver, Session } from "neo4j-driver";

let driverInstance: Driver | null = null;
let sessionInstance: Session | null = null;

/**
 * Lazy-initializes and returns the Neo4j driver instance.
 * Throws a clear, descriptive error if credentials are not configured,
 * preventing application crashes on startup.
 */
export function getNeo4jDriver(): Driver {
  if (driverInstance) {
    return driverInstance;
  }

  // Look for standard Neo4j environment variables or typical AuraDB configurations
  const uri = process.env.NEO4J_URI || process.env.VITE_NEO4J_URI;
  const username = process.env.NEO4J_USERNAME || process.env.VITE_NEO4J_USERNAME;
  const password = process.env.NEO4J_PASSWORD || process.env.VITE_NEO4J_PASSWORD;

  if (!uri || !username || !password) {
    throw new Error(
      "Neo4j is not fully configured. Please define NEO4J_URI, NEO4J_USERNAME, and NEO4J_PASSWORD in your environment variables/secrets.",
    );
  }

  try {
    driverInstance = neo4j.driver(uri, neo4j.auth.basic(username, password));
    return driverInstance;
  } catch (error) {
    console.error("Failed to initialize Neo4j driver:", error);
    throw new Error(`Neo4j initialization failed: ${(error as Error).message}`);
  }
}

/**
 * Lazy-initializes and returns a reusable Neo4j session instance.
 */
export function getNeo4jSession(): Session {
  if (sessionInstance) {
    return sessionInstance;
  }
  const driver = getNeo4jDriver();
  sessionInstance = driver.session();
  return sessionInstance;
}

/**
 * Reusable Session Proxy. Intercepts method calls and redirects them
 * to the lazy-initialized session, allowing clean imports like:
 * import { session } from './neo4j';
 */
export const session = new Proxy({} as Session, {
  get(target, prop, receiver) {
    const s = getNeo4jSession();
    const value = Reflect.get(s, prop, receiver);
    if (typeof value === "function") {
      return value.bind(s);
    }
    return value;
  },
});

/**
 * Helper to execute a Cypher query in a transient session and return parsed objects.
 * Automatically handles opening and closing the session.
 */
export async function runCypher<T = unknown>(
  query: string,
  params?: Record<string, unknown>,
  database?: string,
): Promise<T[]> {
  const driver = getNeo4jDriver();
  const session = driver.session({ database: database });

  try {
    const result = await session.run(query, params);
    // Convert records to a standard array of plain JavaScript objects
    return result.records.map((record) => {
      const obj: Record<string, unknown> = {};
      record.keys.forEach((key) => {
        const val = record.get(key);
        // Handle conversion of Neo4j properties or Node/Relationship types
        if (val && typeof val === "object" && "properties" in val) {
          obj[key] = val.properties;
        } else {
          obj[key] = val;
        }
      });
      return obj as T;
    });
  } catch (error) {
    console.error("Cypher execution failed:", error);
    throw error;
  } finally {
    await session.close();
  }
}
