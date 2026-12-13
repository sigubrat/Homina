import {
    estimateBombDamage,
    estimateBombKillProbability,
    formatDelta,
    getQuartileIndex,
    getSpreadStats,
    getTopClimbers,
    getTopNDamageDealers,
    isValidUUIDv4,
    linearRegression,
    numericAverage,
    numericMedian,
    quantile,
    sortGuildRaidResultDesc,
    sortGuildRaidResults,
    sortTokensUsed,
    standardDeviation,
} from "@/lib/utils/mathUtils";
import { shortenNumber } from "@/lib/utils/utils";
import type { GuildRaidResult } from "@/models/types";
import { SortBy } from "@/models/enums";
import { describe, expect, test } from "bun:test";

describe("mathUtilsSuite - Algebra", () => {
    test("getTopNDamageDealers - Should return the top N damage dealers", () => {
        const sortedData: GuildRaidResult[] = [
            {
                username: "Player1",
                totalDamage: 1000,
                totalTokens: 0,
                boss: "",
                set: 0,
                tier: 0,
                startedOn: 0,
                bombCount: 0,
            },
            {
                username: "Player2",
                totalDamage: 800,
                totalTokens: 0,
                boss: "",
                set: 0,
                tier: 0,
                startedOn: 0,
                bombCount: 0,
            },
            {
                username: "Player3",
                totalDamage: 600,
                totalTokens: 0,
                boss: "",
                set: 0,
                tier: 0,
                bombCount: 0,
                startedOn: 0,
            },
        ];
        const n = 2;
        const result = getTopNDamageDealers(sortedData, n);
        expect(result).toEqual([
            `🥇 Player1: ${Number(1000).toLocaleString()}`,
            "🥈 Player2: 800",
        ]);
    });

    test("sortGuildRaidResultDesc - Should sort the guild raid result in descending order", () => {
        const data: GuildRaidResult[] = [
            {
                username: "Player2",
                totalDamage: 800,
                totalTokens: 0,
                boss: "",
                set: 0,
                tier: 0,
                startedOn: 0,
                bombCount: 0,
            },
            {
                username: "Player1",
                totalDamage: 1000,
                totalTokens: 0,
                boss: "",
                set: 0,
                tier: 0,
                startedOn: 0,
                bombCount: 0,
            },
            {
                username: "Player3",
                totalDamage: 600,
                totalTokens: 0,
                boss: "",
                set: 0,
                tier: 0,
                startedOn: 0,
                bombCount: 0,
            },
        ];
        const result = sortGuildRaidResultDesc(data);
        expect(result[0]!.username).toBe("Player1");
        expect(result[1]!.username).toBe("Player2");
        expect(result[2]!.username).toBe("Player3");
    });

    test("sortTokensUsed - Should sort the tokens used in descending order", () => {
        const data = [
            { username: "Test1", boss: "Boss1", tokens: 5 },
            { username: "Test2", boss: "Boss2", tokens: 10 },
            { username: "Test3", boss: "Boss3", tokens: 7 },
        ];
        const result = sortTokensUsed(data);
        expect(result[0]!.tokens).toBe(10);
        expect(result[1]!.tokens).toBe(7);
        expect(result[2]!.tokens).toBe(5);
        expect(result[0]!.username).toBe("Test2");
        expect(result[1]!.username).toBe("Test3");
        expect(result[2]!.username).toBe("Test1");
    });

    test("isValidUUIDv4 - validates correct and incorrect UUIDs", () => {
        expect(isValidUUIDv4("123e4567-e89b-12d3-a456-426614174000")).toBe(
            false,
        ); // not v4
        expect(isValidUUIDv4("123e4567-e89b-42d3-a456-426614174000")).toBe(
            true,
        ); // valid v4
        expect(isValidUUIDv4("invalid-uuid")).toBe(false);
    });

    test("numericAverage - returns correct average for non-empty array", () => {
        expect(numericAverage([1, 2, 3, 4, 5])).toBe(3);
        expect(numericAverage([10, 20])).toBe(15);
    });
    test("numericAverage - returns 0 for empty array", () => {
        expect(numericAverage([])).toBe(0);
    });

    test("standardDeviation - returns correct stddev for array", () => {
        expect(standardDeviation([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2, 5);
        expect(standardDeviation([1, 1, 1, 1])).toBe(0);
    });
    test("standardDeviation - returns 0 for empty array", () => {
        expect(standardDeviation([])).toBe(0);
    });

    test("numericMedian - returns correct median for odd/even arrays", () => {
        expect(numericMedian([1, 2, 3, 4, 5])).toBe(3);
        expect(numericMedian([1, 2, 3, 4])).toBe(2.5);
    });

    test("numericMedian - returns 0 for empty array", () => {
        expect(numericMedian([])).toBe(0);
    });

    test("shortenNumber - Should shorten numbers correctly", () => {
        expect(shortenNumber(999)).toBe("999");
        expect(shortenNumber(1000)).toBe("1.0K");
        expect(shortenNumber(1500)).toBe("1.5K");
        expect(shortenNumber(1000000)).toBe("1.0M");
        expect(shortenNumber(2500000)).toBe("2.5M");
        expect(shortenNumber(1000000000)).toBe("1.0B");
        expect(shortenNumber(15000000000)).toBe("15.0B");
    });

    test("formatDelta - Should format values above 100 with + prefix", () => {
        expect(formatDelta(102.3)).toBe("+2.3%");
        expect(formatDelta(120)).toBe("+20.0%");
        expect(formatDelta(150.55)).toBe("+50.6%");
    });

    test("formatDelta - Should format values below 100 with - prefix", () => {
        expect(formatDelta(95)).toBe("-5.0%");
        expect(formatDelta(80.4)).toBe("-19.6%");
        expect(formatDelta(0)).toBe("-100.0%");
    });

    test("formatDelta - Should format exactly 100 as +0.0%", () => {
        expect(formatDelta(100)).toBe("+0.0%");
    });
});

describe("mathUtilsSuite - sortGuildRaidResults", () => {
    const baseData: GuildRaidResult[] = [
        {
            username: "Alice",
            totalDamage: 500,
            totalTokens: 5,
            maxDmg: 200,
            boss: "",
            set: 0,
            tier: 0,
            startedOn: 0,
            bombCount: 0,
        },
        {
            username: "Bob",
            totalDamage: 1000,
            totalTokens: 2,
            maxDmg: 800,
            boss: "",
            set: 0,
            tier: 0,
            startedOn: 0,
            bombCount: 0,
        },
        {
            username: "Charlie",
            totalDamage: 750,
            totalTokens: 10,
            maxDmg: 150,
            boss: "",
            set: 0,
            tier: 0,
            startedOn: 0,
            bombCount: 0,
        },
    ];

    test("should sort by total damage descending by default", () => {
        const result = sortGuildRaidResults(baseData, SortBy.TOTAL_DAMAGE);
        expect(result[0]!.username).toBe("Bob");
        expect(result[1]!.username).toBe("Charlie");
        expect(result[2]!.username).toBe("Alice");
    });

    test("should sort by avg damage per token descending", () => {
        // Bob: 1000/2 = 500, Alice: 500/5 = 100, Charlie: 750/10 = 75
        const result = sortGuildRaidResults(baseData, SortBy.AVG_DAMAGE);
        expect(result[0]!.username).toBe("Bob");
        expect(result[1]!.username).toBe("Alice");
        expect(result[2]!.username).toBe("Charlie");
    });

    test("should sort by tokens used descending", () => {
        const result = sortGuildRaidResults(baseData, SortBy.TOKENS_USED);
        expect(result[0]!.username).toBe("Charlie");
        expect(result[1]!.username).toBe("Alice");
        expect(result[2]!.username).toBe("Bob");
    });

    test("should sort by max damage descending", () => {
        const result = sortGuildRaidResults(baseData, SortBy.MAX_DAMAGE);
        expect(result[0]!.username).toBe("Bob");
        expect(result[1]!.username).toBe("Alice");
        expect(result[2]!.username).toBe("Charlie");
    });

    test("should not mutate the original array", () => {
        const original = [...baseData];
        sortGuildRaidResults(baseData, SortBy.TOKENS_USED);
        expect(baseData.map((d) => d.username)).toEqual(
            original.map((d) => d.username),
        );
    });

    test("should treat zero tokens as zero avg damage", () => {
        const data: GuildRaidResult[] = [
            {
                username: "Zero",
                totalDamage: 999,
                totalTokens: 0,
                boss: "",
                set: 0,
                tier: 0,
                startedOn: 0,
                bombCount: 0,
            },
            {
                username: "One",
                totalDamage: 100,
                totalTokens: 1,
                boss: "",
                set: 0,
                tier: 0,
                startedOn: 0,
                bombCount: 0,
            },
        ];
        const result = sortGuildRaidResults(data, SortBy.AVG_DAMAGE);
        expect(result[0]!.username).toBe("One");
        expect(result[1]!.username).toBe("Zero");
    });

    test("should treat undefined maxDmg as zero", () => {
        const data: GuildRaidResult[] = [
            {
                username: "NoMax",
                totalDamage: 1000,
                totalTokens: 5,
                boss: "",
                set: 0,
                tier: 0,
                startedOn: 0,
                bombCount: 0,
            },
            {
                username: "HasMax",
                totalDamage: 100,
                totalTokens: 1,
                maxDmg: 50,
                boss: "",
                set: 0,
                tier: 0,
                startedOn: 0,
                bombCount: 0,
            },
        ];
        const result = sortGuildRaidResults(data, SortBy.MAX_DAMAGE);
        expect(result[0]!.username).toBe("HasMax");
        expect(result[1]!.username).toBe("NoMax");
    });
});

describe("mathUtilsSuite - linearRegression", () => {
    test("should return a perfect fit for a linear dataset", () => {
        // y = 100 + 50*x  =>  [100, 150, 200, 250, 300]
        const values = [100, 150, 200, 250, 300];
        const result = linearRegression(values, 5);
        for (let i = 0; i < 5; i++) {
            expect(result[i]).toBeCloseTo(values[i]!, 5);
        }
    });

    test("should extrapolate beyond input length", () => {
        // y = 100 + 50*x, fit on 4 points, predict 5th
        const values = [100, 150, 200, 250];
        const result = linearRegression(values, 5);
        expect(result[4]).toBeCloseTo(300, 5);
    });

    test("should handle a constant dataset", () => {
        const values = [500, 500, 500];
        const result = linearRegression(values, 4);
        for (const v of result) {
            expect(v).toBeCloseTo(500, 5);
        }
    });

    test("should handle a single value", () => {
        const result = linearRegression([42], 3);
        expect(result).toEqual([42, 42, 42]);
    });

    test("should return zeros for empty input", () => {
        const result = linearRegression([], 3);
        expect(result).toEqual([0, 0, 0]);
    });

    test("should compute correct slope for a decreasing trend", () => {
        // y = 1000 - 100*x  =>  [1000, 900, 800]
        const values = [1000, 900, 800];
        const result = linearRegression(values, 4);
        expect(result[0]).toBeCloseTo(1000, 5);
        expect(result[1]).toBeCloseTo(900, 5);
        expect(result[2]).toBeCloseTo(800, 5);
        expect(result[3]).toBeCloseTo(700, 5); // extrapolated
    });

    test("should produce a best-fit line for noisy data", () => {
        // Points around y = 10 + 2*x with noise
        const values = [11, 13, 14, 17, 19];
        const result = linearRegression(values, 5);
        // Slope should be roughly 2, intercept roughly 10
        // Check that the trend is increasing and values are reasonable
        for (let i = 1; i < result.length; i++) {
            expect(result[i]!).toBeGreaterThan(result[i - 1]!);
        }
        // The fitted line at index 0 should be near 10-11
        expect(result[0]).toBeCloseTo(10.6, 0);
    });
});

describe("mathUtilsSuite - estimateBombDamage", () => {
    test("returns correct min/max/avg for level 1", () => {
        // min=80, max=100, avg=90; 5 bombs
        const result = estimateBombDamage(5, 1);
        expect(result.minDamage).toBe(400);
        expect(result.maxDamage).toBe(500);
        expect(result.avgDamage).toBe(450);
    });

    test("returns correct min/max/avg for level 10", () => {
        // min=280, max=370, avg=325; 3 bombs
        const result = estimateBombDamage(3, 10);
        expect(result.minDamage).toBe(840);
        expect(result.maxDamage).toBe(1110);
        expect(result.avgDamage).toBe(975);
    });

    test("returns correct min/max/avg for level 60 (boundary)", () => {
        // min=26210, max=34640, avg=30425; 2 bombs
        const result = estimateBombDamage(2, 60);
        expect(result.minDamage).toBe(52420);
        expect(result.maxDamage).toBe(69280);
        expect(result.avgDamage).toBe(60850);
    });

    test("throws when available is zero", () => {
        expect(() => estimateBombDamage(0, 1)).toThrow(
            "Available bombs must be greater than zero",
        );
    });

    test("throws when available is negative", () => {
        expect(() => estimateBombDamage(-3, 1)).toThrow(
            "Available bombs must be greater than zero",
        );
    });

    test("throws for an unknown guild level", () => {
        expect(() => estimateBombDamage(5, 0)).toThrow(
            "No bomb damage data available for guild level 0",
        );
        expect(() => estimateBombDamage(5, 61)).toThrow(
            "No bomb damage data available for guild level 61",
        );
    });
});

describe("mathUtilsSuite - estimateBombKillProbability", () => {
    // Level 1: min=80, max=100 per bomb
    // 5 bombs: minTotal=400, maxTotal=500, mean=450

    test("returns 1 when hp is 0 (already dead)", () => {
        expect(estimateBombKillProbability(0, 5, 1)).toBe(1);
    });

    test("returns 1 when hp is negative", () => {
        expect(estimateBombKillProbability(-1, 5, 1)).toBe(1);
    });

    test("returns 0 when no bombs are available", () => {
        expect(estimateBombKillProbability(100, 0, 1)).toBe(0);
    });

    test("returns 0 for an unknown guild level", () => {
        expect(estimateBombKillProbability(100, 5, 0)).toBe(0);
    });

    test("returns 1 when hp equals minTotal (guaranteed)", () => {
        expect(estimateBombKillProbability(400, 5, 1)).toBe(1);
    });

    test("returns 1 when hp is below minTotal", () => {
        expect(estimateBombKillProbability(300, 5, 1)).toBe(1);
    });

    test("returns 0 when hp exceeds maxTotal (impossible)", () => {
        expect(estimateBombKillProbability(501, 5, 1)).toBe(0);
    });

    test("returns ~0.5 when hp equals the mean", () => {
        // mean = 5 * (80+100)/2 = 450
        const result = estimateBombKillProbability(450, 5, 1);
        expect(result).toBeCloseTo(0.5, 1);
    });

    test("returns > 0.5 when hp is below the mean", () => {
        const result = estimateBombKillProbability(430, 5, 1);
        expect(result).toBeGreaterThan(0.5);
        expect(result).toBeLessThan(1);
    });

    test("returns < 0.5 when hp is above the mean", () => {
        const result = estimateBombKillProbability(470, 5, 1);
        expect(result).toBeLessThan(0.5);
        expect(result).toBeGreaterThan(0);
    });

    test("higher hp yields lower probability", () => {
        const low = estimateBombKillProbability(420, 5, 1);
        const high = estimateBombKillProbability(480, 5, 1);
        expect(low).toBeGreaterThan(high);
    });

    test("more bombs yields higher probability for the same hp", () => {
        const fewer = estimateBombKillProbability(450, 5, 1);
        const more = estimateBombKillProbability(450, 8, 1);
        expect(more).toBeGreaterThan(fewer);
    });
});

describe("mathUtilsSuite - spread", () => {
    test("quantile interpolates between ranks regardless of order", () => {
        expect(quantile([40, 10, 30, 20], 0.5)).toBe(25);
        expect(quantile([10, 20, 30, 40, 50], 0.25)).toBe(20);
        expect(quantile([10, 20, 30, 40], 0.75)).toBe(32.5);
        expect(quantile([], 0.5)).toBe(0);
    });

    test("getSpreadStats returns quartiles and P75 ÷ P25", () => {
        const stats = getSpreadStats([50, 100, 150, 200, 250]);
        expect(stats.p25).toBe(100);
        expect(stats.median).toBe(150);
        expect(stats.p75).toBe(200);
        expect(stats.ratio).toBe(2);
    });

    test("getSpreadStats has no ratio with fewer than 4 players or a zero P25", () => {
        expect(getSpreadStats([50, 100, 150]).ratio).toBeNull();
        expect(getSpreadStats([0, 0, 0, 0, 100]).ratio).toBeNull();
    });

    test("getQuartileIndex splits ranks into four groups", () => {
        const groups = Array.from({ length: 8 }, (_, i) =>
            getQuartileIndex(i, 8),
        );
        expect(groups).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
        expect(getQuartileIndex(0, 1)).toBe(0);
        expect(getQuartileIndex(2, 3)).toBe(2);
    });

    test("getTopClimbers keeps only positive changes for players in both periods", () => {
        const current = { a: 120, b: 80, c: 60, d: 200 };
        const previous = { a: 100, b: 50, c: 70 };
        expect(getTopClimbers(current, previous, 3)).toEqual([
            { name: "b", change: 30 },
            { name: "a", change: 20 },
        ]);
        expect(getTopClimbers(current, previous, 1)).toHaveLength(1);
    });
});
