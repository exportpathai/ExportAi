import { runCypher } from "./neo4j";

/**
 * Seeds the connected Neo4j instance with baseline agricultural, regulatory,
 * equipment, and roadmap graphs.
 */
export async function seedNeo4jDatabase(): Promise<{ success: boolean; message: string }> {
  try {
    // 1. Clear old baseline metadata nodes to ensure a clean state
    await runCypher("MATCH (m:Market) DETACH DELETE m");
    await runCypher("MATCH (p:Product) DETACH DELETE p");
    await runCypher("MATCH (i:Ingredient) DETACH DELETE i");
    await runCypher("MATCH (r:Regulation) DETACH DELETE r");
    await runCypher("MATCH (s:Supplier) DETACH DELETE s");
    await runCypher("MATCH (e:Equipment) DETACH DELETE e");
    await runCypher("MATCH (rs:RoadmapStep) DETACH DELETE rs");

    // 2. Create Markets
    await runCypher(`
      CREATE (:Market {id: "EU", name: "European Union"})
      CREATE (:Market {id: "UK", name: "United Kingdom"})
      CREATE (:Market {id: "UAE", name: "United Arab Emirates"})
      CREATE (:Market {id: "KE", name: "Kenya Domestic"})
    `);

    // 3. Create Regulations
    await runCypher(`
      CREATE (:Regulation {id: "reg-1", title: "EU Pesticide Ban on Chlorpyrifos", description: "Banned for food crops in the EU since 2020.", severity: "high", market: "EU"})
      CREATE (:Regulation {id: "reg-2", title: "UK Organic Import Standard", description: "Requires zero synthetic pesticide residue for organic labeled produce.", severity: "medium", market: "UK"})
      CREATE (:Regulation {id: "reg-3", title: "UAE Food Safety Limit", description: "Enforces strict MRL checks for chemical contaminants.", severity: "high", market: "UAE"})
    `);

    // 4. Create Ingredients
    await runCypher(`
      CREATE (:Ingredient {id: "chlorpyrifos", name: "Chlorpyrifos"})
      CREATE (:Ingredient {id: "copper", name: "Copper Sulfate"})
      CREATE (:Ingredient {id: "nitrogen", name: "Nitrogen Compounds"})
    `);

    // 5. Create Products (Agricultural Inputs)
    await runCypher(`
      CREATE (:Product {id: "prod-1", name: "Chlorpyrifos-X Banned Pesticide", price: "KES 1,100 / L", type: "pesticide"})
      CREATE (:Product {id: "prod-2", name: "GrowFast NPK 17-17-17 Fertilizer", price: "KES 3,200 / bag", type: "fertilizer"})
      CREATE (:Product {id: "prod-3", name: "EcoGuard Safe Organic Pesticide", price: "KES 1,500 / L", type: "pesticide"})
      CREATE (:Product {id: "prod-4", name: "Pyrethrum Organic Spray", price: "KES 1,200 / L", type: "pesticide"})
      CREATE (:Product {id: "prod-5", name: "Neem Oil Extract", price: "KES 850 / L", type: "pesticide"})
    `);

    // 6. Establish Product relationships (CONTAINS, FLAGGED_BY, APPROVED_IN, HAS_ALTERNATIVE)
    await runCypher(`
      MATCH (p1:Product {id: "prod-1"}), (ing1:Ingredient {id: "chlorpyrifos"}) CREATE (p1)-[:CONTAINS]->(ing1)
    `);
    await runCypher(`
      MATCH (p2:Product {id: "prod-2"}), (ing3:Ingredient {id: "nitrogen"}) CREATE (p2)-[:CONTAINS]->(ing3)
    `);
    await runCypher(`
      MATCH (p3:Product {id: "prod-3"}), (ing2:Ingredient {id: "copper"}) CREATE (p3)-[:CONTAINS]->(ing2)
    `);
    await runCypher(`
      MATCH (p4:Product {id: "prod-4"}), (ing2:Ingredient {id: "copper"}) CREATE (p4)-[:CONTAINS]->(ing2)
    `);

    // Flagged relations
    await runCypher(`
      MATCH (p1:Product {id: "prod-1"}), (reg1:Regulation {id: "reg-1"}) CREATE (p1)-[:FLAGGED_BY]->(reg1)
    `);
    await runCypher(`
      MATCH (p1:Product {id: "prod-1"}), (reg3:Regulation {id: "reg-3"}) CREATE (p1)-[:FLAGGED_BY]->(reg3)
    `);

    // Approved relations
    await runCypher(`
      MATCH (p2:Product {id: "prod-2"}), (m:Market) CREATE (p2)-[:APPROVED_IN]->(m)
    `);
    await runCypher(`
      MATCH (p3:Product {id: "prod-3"}), (m:Market {id: "EU"}) CREATE (p3)-[:APPROVED_IN]->(m)
    `);
    await runCypher(`
      MATCH (p3:Product {id: "prod-3"}), (m:Market {id: "UK"}) CREATE (p3)-[:APPROVED_IN]->(m)
    `);
    await runCypher(`
      MATCH (p4:Product {id: "prod-4"}), (m:Market {id: "EU"}) CREATE (p4)-[:APPROVED_IN]->(m)
    `);
    await runCypher(`
      MATCH (p4:Product {id: "prod-4"}), (m:Market {id: "UK"}) CREATE (p4)-[:APPROVED_IN]->(m)
    `);
    await runCypher(`
      MATCH (p5:Product {id: "prod-5"}), (m:Market {id: "EU"}) CREATE (p5)-[:APPROVED_IN]->(m)
    `);

    // Alternatives mapping
    await runCypher(`
      MATCH (p1:Product {id: "prod-1"}), (p4:Product {id: "prod-4"}) CREATE (p1)-[:HAS_ALTERNATIVE]->(p4)
    `);
    await runCypher(`
      MATCH (p1:Product {id: "prod-1"}), (p5:Product {id: "prod-5"}) CREATE (p1)-[:HAS_ALTERNATIVE]->(p5)
    `);

    // 7. Create Suppliers & Equipment
    await runCypher(`
      CREATE (:Supplier {id: "sup-1", name: "Africhain Logistics Ltd", location: "Mombasa Route"})
      CREATE (:Supplier {id: "sup-2", name: "Eldoret Tractors & Hire", location: "Eldoret"})
      CREATE (:Supplier {id: "sup-3", name: "Rift Valley Storage", location: "Nairobi Hub"})
    `);

    await runCypher(`
      CREATE (:Equipment {id: "item-1", title: "John Deere 5050D Utility Tractor", price: "KES 2,800/day", category: "tractors"})
      CREATE (:Equipment {id: "item-3", title: "SafeMove Cold-Chain Transport 5T", price: "KES 14,500/trip", category: "refrigerated"})
      CREATE (:Equipment {id: "item-4", title: "AgriStore Solar Cold Storage", price: "KES 600/day", category: "storage"})
    `);

    await runCypher(`
      MATCH (s2:Supplier {id: "sup-2"}), (e1:Equipment {id: "item-1"}) CREATE (s2)-[:OFFERS]->(e1)
    `);
    await runCypher(`
      MATCH (s1:Supplier {id: "sup-1"}), (e2:Equipment {id: "item-3"}) CREATE (s1)-[:OFFERS]->(e2)
    `);
    await runCypher(`
      MATCH (s3:Supplier {id: "sup-3"}), (e3:Equipment {id: "item-4"}) CREATE (s3)-[:OFFERS]->(e3)
    `);

    // 8. Create sequential RoadmapStep nodes & DAG dependencies
    await runCypher(`
      CREATE (:RoadmapStep {id: "step-1", title: "Farm & Soil Registration", order: 1, description: "Register crop yields and test soil quality against chemical MRL thresholds."})
      CREATE (:RoadmapStep {id: "step-2", title: "Input Compliance Safety Check", order: 2, description: "Verify that all fertilizers and pesticides meet recipient market safety bans."})
      CREATE (:RoadmapStep {id: "step-3", title: "GlobalG.A.P. Certification", order: 3, description: "Complete formal application and pass physical inspection protocols."})
      CREATE (:RoadmapStep {id: "step-4", title: "Cold Chain Logistics Booking", order: 4, description: "Arrange refrigerated truck pickup and warehouse staging at port."})
      CREATE (:RoadmapStep {id: "step-5", title: "Phytosanitary Clearance", order: 5, description: "Obtain official export health certificate from KEPHIS inspection agency."})
    `);

    await runCypher(`
      MATCH (step1:RoadmapStep {id: "step-1"}), (step2:RoadmapStep {id: "step-2"}) CREATE (step2)-[:DEPENDS_ON]->(step1)
    `);
    await runCypher(`
      MATCH (step2:RoadmapStep {id: "step-2"}), (step3:RoadmapStep {id: "step-3"}) CREATE (step3)-[:DEPENDS_ON]->(step2)
    `);
    await runCypher(`
      MATCH (step3:RoadmapStep {id: "step-3"}), (step4:RoadmapStep {id: "step-4"}) CREATE (step4)-[:DEPENDS_ON]->(step3)
    `);
    await runCypher(`
      MATCH (step4:RoadmapStep {id: "step-4"}), (step5:RoadmapStep {id: "step-5"}) CREATE (step5)-[:DEPENDS_ON]->(step4)
    `);

    return {
      success: true,
      message:
        "Successfully seeded Neo4j with comprehensive agricultural, regulatory, equipment, and roadmap graphs.",
    };
  } catch (error: unknown) {
    console.error("Neo4j Seeding failed:", error);
    const errMsg = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      message: `Failed to seed Neo4j database: ${errMsg}`,
    };
  }
}
