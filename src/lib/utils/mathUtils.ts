import type { GuildRaidResult } from "@/models/types";
import type { TokensUsed } from "@/models/types/TokensUsed";
import { SortBy } from "@/models/enums";
import { bombDamageByGuildLevel } from "../configs/constants";
import type { BombEstimate } from "@/models/types/BombEstimate";

// Nb! Relies on the user providing sorted data

/**
 * Returns a formatted list of the top N damage dealers from a sorted array of guild raid results.
 * Each entry includes a medal emoji (🥇 for first, 🥈 for second, 🥉 for third), the player's username, and their total damage formatted with thousands separators.
 *
 * @param sortedData - An array of `GuildRaidResult` objects, sorted in descending order by total damage.
 * @param n - The number of top damage dealers to include in the result.
 * @returns An array of strings, each representing a top damage dealer with their medal, username, and formatted damage.
 */
export function getTopNDamageDealers(sortedData: GuildRaidResult[], n: number) {
    return sortedData.slice(0, n).map((player, index) => {
        const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉";
        const formattedDamage = player.totalDamage.toLocaleString();
        return `${medal} ${player.username}: ${formattedDamage}`;
    });
}

/**
 * Sorts an array of `GuildRaidResult` objects in descending order based on their `totalDamage` property.
 *
 * @param data - The array of `GuildRaidResult` objects to sort.
 * @returns The sorted array with highest `totalDamage` first.
 */
export function sortGuildRaidResultDesc(data: GuildRaidResult[]) {
    return data.sort((a, b) => b.totalDamage - a.totalDamage);
}

export function sortGuildRaidResults(
    data: GuildRaidResult[],
    sortBy: SortBy,
): GuildRaidResult[] {
    return [...data].sort((a, b) => {
        switch (sortBy) {
            case SortBy.AVG_DAMAGE:
                return (
                    (b.totalTokens > 0 ? b.totalDamage / b.totalTokens : 0) -
                    (a.totalTokens > 0 ? a.totalDamage / a.totalTokens : 0)
                );
            case SortBy.TOKENS_USED:
                return b.totalTokens - a.totalTokens;
            case SortBy.MAX_DAMAGE:
                return (b.maxDmg ?? 0) - (a.maxDmg ?? 0);
            default:
                return b.totalDamage - a.totalDamage;
        }
    });
}

/**
 * Sorts an array of `TokensUsed` objects in descending order based on the `tokens` property.
 *
 * @param data - The array of `TokensUsed` objects to be sorted.
 * @returns The sorted array with objects ordered from highest to lowest `tokens` value.
 */
export function sortTokensUsed(data: TokensUsed[]) {
    return data.sort((a, b) => b.tokens - a.tokens);
}

/**
 * Checks if a given string is a valid UUID version 4.
 *
 * A valid UUID v4 has the format: xxxxxxxx-xxxx-4xxx-[8|9|a|b]xxx-xxxxxxxxxxxx,
 * where each 'x' is a hexadecimal digit.
 *
 * @param uuid - The string to validate as a UUID v4.
 * @returns `true` if the string is a valid UUID v4, otherwise `false`.
 */
export function isValidUUIDv4(uuid: string): boolean {
    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
}

/**
 * Calculates the standard deviation of an array of numbers.
 *
 * The standard deviation is a measure of the amount of variation or dispersion in a set of values.
 * Returns 0 if the input array is empty.
 *
 * @param arr - The array of numbers to calculate the standard deviation for.
 * @returns The standard deviation of the input array.
 */
export function standardDeviation(arr: number[]): number {
    if (arr.length === 0) return 0;

    const mean = numericAverage(arr);
    const squaredDiffs = arr.map((value) => Math.pow(value - mean, 2));
    const variance = numericAverage(squaredDiffs);
    return Math.sqrt(variance);
}

/**
 * Calculates the average (arithmetic mean) of an array of numbers.
 *
 * @param arr - The array of numbers to average.
 * @returns The average value of the numbers in the array. Returns `0` if the array is empty.
 */
export function numericAverage(arr: number[]): number {
    if (arr.length === 0) return 0;

    const sum = arr.reduce((acc, val) => acc + val, 0);
    return sum / arr.length;
}

/**
 * Calculates the median value of a numeric array.
 *
 * The median is the middle number in a sorted, ascending or descending, list of numbers.
 * If the array has an even number of elements, the median is the average of the two middle numbers.
 * Returns `0` if the input array is empty.
 *
 * @param arr - The array of numbers to find the median of.
 * @returns The median value of the array, or `0` if the array is empty.
 */
export function numericMedian(arr: number[]): number {
    if (arr.length === 0) return 0;

    const sorted = [...arr].sort((a, b) => a - b);
    const middleIndex = Math.floor(sorted.length / 2);

    if (sorted.length % 2 === 0) {
        return (sorted[middleIndex - 1]! + sorted[middleIndex]!) / 2;
    } else {
        return sorted[middleIndex]!;
    }
}

/**
 * Formats an absolute percentage (where 100% = average) as a signed delta string.
 * For example, 102.3 becomes "+2.3%" and 95.0 becomes "-5.0%".
 *
 * @param value - The absolute percentage value (100 = guild average).
 * @returns A formatted string with a sign prefix and one decimal place.
 */
export function formatDelta(value: number): string {
    const delta = value - 100;
    const sign = delta >= 0 ? "+" : "";
    return `${sign}${delta.toFixed(1)}%`;
}

/**
 * Computes simple linear regression (least squares) over indexed data points.
 * Returns the predicted y-value for each index in 0..totalLength-1.
 *
 * @param values - The y-values to fit (used for regression calculation).
 * @param totalLength - The total number of points to generate predictions for
 *                      (may be larger than values.length to extrapolate).
 * @returns An array of predicted y-values for indices 0 through totalLength-1.
 */
export function linearRegression(
    values: number[],
    totalLength: number,
): number[] {
    const n = values.length;
    if (n === 0) return Array(totalLength).fill(0);
    if (n === 1) return Array(totalLength).fill(values[0]!);

    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;

    for (let i = 0; i < n; i++) {
        sumX += i;
        sumY += values[i]!;
        sumXY += i * values[i]!;
        sumX2 += i * i;
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return Array.from({ length: totalLength }, (_, i) => intercept + slope * i);
}

/**
 * Estimates the total bomb damage for a given number of available bombs at a specific guild level.
 *
 * Looks up the min/max damage range for the guild level and returns the scaled
 * minimum, maximum, and average (midpoint) total damage across all available bombs.
 *
 * @param available - The number of bombs available. Must be greater than zero.
 * @param guildLevel - The current guild level. Must have a corresponding entry in `bombDamageByGuildLevel`.
 * @returns A `BombEstimate` containing `minDamage`, `maxDamage`, and `avgDamage`.
 * @throws If `available` is zero or negative.
 * @throws If no damage data exists for the given `guildLevel`.
 */
export function estimateBombDamage(
    available: number,
    guildLevel: number,
): BombEstimate {
    if (available <= 0) {
        throw new Error("Available bombs must be greater than zero");
    }

    const damageRange = bombDamageByGuildLevel[guildLevel];
    if (!damageRange) {
        throw new Error(
            `No bomb damage data available for guild level ${guildLevel}`,
        );
    }

    // Use the average of the min and max bomb damage for estimation
    const averageDamage = (damageRange.min + damageRange.max) / 2;
    return {
        minDamage: damageRange.min * available,
        maxDamage: damageRange.max * available,
        avgDamage: averageDamage * available,
    };
}

// Abramowitz & Stegun approximation, max error ~1.5e-7
function erf(x: number): number {
    const sign = x >= 0 ? 1 : -1;
    const t = 1 / (1 + 0.3275911 * Math.abs(x));
    const poly =
        t *
        (0.254829592 +
            t *
                (-0.284496736 +
                    t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    return sign * (1 - poly * Math.exp(-(x * x)));
}

function normalCdf(x: number): number {
    return 0.5 * (1 + erf(x / Math.SQRT2));
}

/**
 * Estimates the probability (0–1) that `available` bombs deal enough total
 * damage to kill a unit with `remainingHp` HP, for a guild at `guildLevel`.
 *
 * Each bomb's damage is modelled as uniform in [min, max]. The sum of N
 * independent uniform variables is approximated with a normal distribution
 * (CLT), which is accurate for any realistic number of bombs.
 *
 * @returns 1 if the kill is certain, 0 if it is impossible, otherwise a value in (0, 1).
 */
export function estimateBombKillProbability(
    hp: number,
    available: number,
    guildLevel: number,
): number {
    if (hp <= 0) return 1;
    if (available <= 0) return 0;

    const damageRange = bombDamageByGuildLevel[guildLevel];
    if (!damageRange) return 0;

    const minTotal = damageRange.min * available;
    const maxTotal = damageRange.max * available;

    if (hp <= minTotal) return 1;
    if (hp > maxTotal) return 0;

    // Sum of N uniform[a, b]: mean = N*(a+b)/2, variance = N*(b-a)²/12
    const mean = (available * (damageRange.min + damageRange.max)) / 2;
    const variance =
        (available * Math.pow(damageRange.max - damageRange.min, 2)) / 12;
    const std = Math.sqrt(variance);

    return 1 - normalCdf((hp - mean) / std);
}

/**
 * Determines an "activity weight" (0, 0.5, or 1) for each player based on their
 * historical activity at the current UTC hour.
 *
 * - 1.0: player has been active at this hour before (active)
 * - 0.0: player has zero activity at this hour AND both adjacent hours (inactive)
 * - 0.5: player has zero activity at this hour but one adjacent hour has activity (possibly active)
 *
 * Players not present in the activity profile default to weight 1.0 (assume active).
 */
export function getPlayerAwakeWeights(
    activityByHourPerPlayer: Record<string, Record<number, number>>,
    currentHour: number,
): Record<string, number> {
    const weights: Record<string, number> = {};
    const prevHour = (currentHour + 23) % 24;
    const nextHour = (currentHour + 1) % 24;

    for (const [userId, hours] of Object.entries(activityByHourPerPlayer)) {
        const activityAtCurrent = hours[currentHour] ?? 0;

        if (activityAtCurrent > 0) {
            weights[userId] = 1.0;
        } else {
            const activityAtPrev = hours[prevHour] ?? 0;
            const activityAtNext = hours[nextHour] ?? 0;

            if (activityAtPrev === 0 && activityAtNext === 0) {
                weights[userId] = 0.0;
            } else {
                weights[userId] = 0.5;
            }
        }
    }

    return weights;
}

export interface SpreadStats {
    p25: number;
    median: number;
    p75: number;
    /** P75 ÷ P25, or null when there are too few players or P25 is 0. */
    ratio: number | null;
}

/**
 * Returns the value at quantile `p` (0–1) using linear interpolation
 * between the closest ranks.
 *
 * @param values - The values to read from, in any order.
 * @param p - The quantile, from 0 to 1.
 * @returns The interpolated value, or 0 for an empty array.
 */
export function quantile(values: number[], p: number): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const index = (sorted.length - 1) * p;
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    return (
        sorted[lower]! + (sorted[upper]! - sorted[lower]!) * (index - lower)
    );
}

/**
 * Computes the quartiles of a guild's relative performance values and the
 * quartile spread ratio (P75 ÷ P25). Values are percentages of the guild
 * average, where 100 means exactly average.
 *
 * @param values - Relative performance per player (100 = guild average).
 * @returns The 25th, 50th and 75th percentiles and their ratio.
 */
export function getSpreadStats(values: number[]): SpreadStats {
    const p25 = quantile(values, 0.25);
    const median = quantile(values, 0.5);
    const p75 = quantile(values, 0.75);
    const ratio = values.length >= 4 && p25 > 0 ? p75 / p25 : null;
    return { p25, median, p75, ratio };
}

/**
 * Returns which quarter of the guild a player falls in, based on their rank.
 *
 * @param rank - Zero-based position in the list sorted from best to worst.
 * @param total - The number of players in the list.
 * @returns 0 for the top quarter through 3 for the bottom quarter.
 */
export function getQuartileIndex(rank: number, total: number): number {
    if (total <= 0) return 0;
    return Math.min(3, Math.floor((rank * 4) / total));
}

/**
 * Finds the players whose relative performance rose the most between two
 * periods. Only players present in both periods with a positive change count.
 *
 * @param current - Relative performance per player for the current period.
 * @param previous - Relative performance per player for the previous period.
 * @param n - The most players to return.
 * @returns Players and their change in percentage points, largest first.
 */
export function getTopClimbers(
    current: Record<string, number>,
    previous: Record<string, number>,
    n: number,
): { name: string; change: number }[] {
    return Object.entries(current)
        .filter(([name]) => previous[name] !== undefined)
        .map(([name, value]) => ({ name, change: value - previous[name]! }))
        .filter(({ change }) => change > 0)
        .sort((a, b) => b.change - a.change)
        .slice(0, n);
}
