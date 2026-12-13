import { ChartService } from "@/lib/services/ChartService";
import { GuildRaidResultFixture } from "../testFixtures";
import { describe, expect, test } from "bun:test";
import { getSpreadStats } from "@/lib/utils/mathUtils";

const chartService = new ChartService();
const testData = GuildRaidResultFixture;

describe("ChartServiceSuite - Algebra", () => {
    test("CreateSeasonDamageChart - Should create a chart", async () => {
        const result = await chartService.createSeasonDamageChart(
            testData,
            "Test",
            true,
            "mean",
            12,
        );

        expect(result).toBeDefined();
        expect(result.byteLength).toBeGreaterThan(0);
    });
});

describe("ChartServiceSuite - createCommandUsageChart", () => {
    test("Should return null when data is empty", async () => {
        const result = await chartService.createCommandUsageChart({}, "Empty");
        expect(result).toBeNull();
    });

    test("Should return a non-empty buffer for valid multi-command data", async () => {
        const data = {
            "season-bosses": [
                { date: "2026-02-27", count: 5 },
                { date: "2026-02-28", count: 8 },
                { date: "2026-03-01", count: 3 },
            ],
            register: [
                { date: "2026-02-27", count: 2 },
                { date: "2026-03-01", count: 1 },
            ],
        };

        const result = await chartService.createCommandUsageChart(
            data,
            "Command Usage Test",
        );

        expect(result).not.toBeNull();
        expect(result!.byteLength).toBeGreaterThan(0);
    });
});

describe("ChartServiceSuite - createRelativePerformanceSpreadChart", () => {
    test("Should render a chart for a guild", async () => {
        const data = { A: 260, B: 180, C: 120, D: 95, E: 70, F: 40, G: 15 };
        const result = await chartService.createRelativePerformanceSpreadChart(
            data,
            getSpreadStats(Object.values(data)),
            "Test",
        );
        expect(result.byteLength).toBeGreaterThan(0);
    });

    test("Should render a chart for a single player", async () => {
        const data = { A: 100 };
        const result = await chartService.createRelativePerformanceSpreadChart(
            data,
            getSpreadStats(Object.values(data)),
            "Test",
        );
        expect(result.byteLength).toBeGreaterThan(0);
    });
});
