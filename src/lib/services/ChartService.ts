import type { GuildRaidResult } from "@/models/types";
import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import { shortenNumber } from "@/lib/utils/utils";
import { numericMedian } from "../utils/mathUtils";
import { standardDeviation } from "../utils/mathUtils";
import { getQuartileIndex, type SpreadStats } from "../utils/mathUtils";
import type { TeamDistribution } from "@/models/types/TeamDistribution";
import type { Highscore } from "@/models/types/Highscore";
import ChartDataLabels from "chartjs-plugin-datalabels";
import type { Context } from "chartjs-plugin-datalabels";
import { CHART_COLORS, namedColor } from "../utils/colorUtils";
import { GAME_EVENTS } from "../configs/constants";

const CHART_WIDTH = 1200;
const CHART_HEIGHT = 800;

const canvas = new ChartJSNodeCanvas({
    width: CHART_WIDTH,
    height: CHART_HEIGHT,
    backgroundColour: CHART_COLORS.discordbg,
    plugins: {
        modern: [ChartDataLabels, "chartjs-plugin-annotation"],
    },
});

export class ChartService {
    async createSeasonDamageChart(
        data: GuildRaidResult[],
        title: string,
        showBombs: boolean = false,
        average: "mean" | "median" = "median",
        averageValue: number,
    ) {
        const usernames = data.map((data) => data.username);
        const totalTokens = data.map((data) => data.totalTokens);
        const bombCount = data.map((data) => data.bombCount);

        // Split into boss damage and prime damage for stacked bars
        const primeDamage = data.map((data) => data.primeDamage ?? 0);
        const bossDamage = data.map(
            (data) => data.totalDamage - (data.primeDamage ?? 0),
        );
        const totalDamage = data.map((data) => data.totalDamage);

        // Build datasets array
        const datasets: any[] = [
            {
                type: "line",
                label: "Total Tokens",
                data: totalTokens,
                borderColor: CHART_COLORS.orange,
                borderWidth: 2,
                fill: false,
                tension: 0,
                pointRadius: 1.5,
                yAxisID: "y2",
            },
            {
                type: "line",
                label:
                    average === "mean"
                        ? "Guild average damage"
                        : "Guild median damage",
                data: Array(usernames.length).fill(averageValue),
                borderColor: CHART_COLORS.yellow,
                borderWidth: 2,
                fill: false,
                tension: 0,
                pointRadius: 0,
                yAxisID: "y",
                borderDash: [5, 5],
            },
            // Stacked bars: prime damage on top of boss damage
            {
                backgroundColor: CHART_COLORS.purple,
                label: "Prime Damage",
                data: primeDamage,
                borderWidth: 1,
                stack: "damage",
                datalabels: {
                    display: true,
                    color: "white",
                    anchor: function (context: { dataIndex: number }) {
                        // Position above bar if segment is too small (less than 10% of total)
                        const total = totalDamage[context.dataIndex] ?? 1;
                        const value = primeDamage[context.dataIndex] ?? 0;
                        return value / total < 0.1 ? "end" : "center";
                    },
                    align: function (context: { dataIndex: number }) {
                        const total = totalDamage[context.dataIndex] ?? 1;
                        const value = primeDamage[context.dataIndex] ?? 0;
                        return value / total < 0.1 ? "top" : "center";
                    },
                    rotation: -45,
                    font: {
                        size: 11,
                    },
                    formatter: function (value: number) {
                        return value > 0 ? shortenNumber(value) : null;
                    },
                },
            },
            {
                backgroundColor: CHART_COLORS.blue,
                label: "Boss Damage",
                data: bossDamage,
                borderWidth: 1,
                stack: "damage",
                datalabels: {
                    display: true,
                    color: "white",
                    anchor: "center",
                    rotation: -45,
                    font: {
                        size: 11,
                    },
                    formatter: function (value: number) {
                        return value > 0 ? shortenNumber(value) : null;
                    },
                },
            },
            // Transparent stacked bar to display total damage label on top
            {
                backgroundColor: "transparent",
                label: "Total Damage",
                data: totalDamage.map((total, i) => {
                    // Calculate what's left after boss and prime to position label at top
                    const boss = bossDamage[i] ?? 0;
                    const prime = primeDamage[i] ?? 0;
                    return total - boss - prime; // Should be 0, but keeps stack alignment
                }),
                borderWidth: 0,
                stack: "damage",
                // Hide from legend since this is just for labeling
                hidden: false,
                datalabels: {
                    display: true,
                    color: CHART_COLORS.green,
                    anchor: "end",
                    align: "top",
                    font: {
                        size: 11,
                        weight: "bold",
                    },
                    formatter: function (
                        _value: number,
                        context: { dataIndex: number },
                    ) {
                        return shortenNumber(totalDamage[context.dataIndex]!);
                    },
                },
            },
        ];

        // Filter out "Total Damage" from legend
        const legendFilter = (legendItem: { text: string }) =>
            legendItem.text !== "Total Damage";

        if (showBombs) {
            datasets.splice(1, 0, {
                type: "line",
                label: "Bomb Count",
                data: bombCount,
                borderColor: CHART_COLORS.red,
                borderWidth: 2,
                fill: false,
                tension: 0,
                pointRadius: 1.5,
                yAxisID: "y2",
            });
        }

        const chart = await canvas.renderToBuffer({
            type: "bar",
            data: {
                labels: usernames,
                datasets,
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: {
                            size: 18,
                        },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: {
                            color: "white",
                            filter: legendFilter,
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: "white",
                            font: {
                                size: 12,
                            },
                        },
                        grid: {
                            display: false,
                        },
                        border: {
                            display: false,
                        },
                        stacked: true,
                    },
                    y: {
                        ticks: {
                            color: CHART_COLORS.blue,
                            font: {
                                size: 12,
                            },
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.2)",
                        },
                        border: {
                            display: false,
                        },
                        stacked: true,
                    },
                    y2: {
                        type: "linear",
                        position: "right",
                        ticks: {
                            color: "white",
                            font: {
                                size: 12,
                            },
                        },
                        grid: {
                            drawOnChartArea: false,
                        },
                        border: {
                            display: false,
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        bottom: 10,
                        top: 10,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    async createSeasonDamageChartAvg(
        data: GuildRaidResult[],
        title: string,
        average: "Mean" | "Median" = "Median",
        averageValue: number,
        showMaxDamage: boolean = false,
    ) {
        const usernames: string[] = [];
        const damage: number[] = [];
        const primeDamage: number[] = [];
        const totalTokens: number[] = [];
        const avgDamagePerToken: number[] = [];
        const maxDamage: number[] = [];

        data.forEach((item) => {
            usernames.push(item.username);
            damage.push(item.totalDamage - (item.primeDamage ?? 0));
            primeDamage.push(item.primeDamage ?? 0);
            totalTokens.push(item.totalTokens);
            avgDamagePerToken.push(
                item.totalTokens > 0 ? item.totalDamage / item.totalTokens : 0,
            );
            maxDamage.push(item.maxDmg ?? 0);
        });

        const chart = await canvas.renderToBuffer({
            type: "bar",
            data: {
                labels: usernames,
                datasets: [
                    {
                        type: "line",
                        label: "Avg Damage per Token",
                        data: avgDamagePerToken,
                        borderColor: CHART_COLORS.grey,
                        borderWidth: 3,
                        fill: false,
                        tension: 0,
                        pointRadius: 3,
                        yAxisID: "y3",
                        borderDash: [5, 5],
                        datalabels: {
                            display: true,
                            color: "white",
                            anchor: "end",
                            align: 300,
                            font: {
                                size: 11,
                            },
                            formatter: function (value: number) {
                                return value > 0 ? shortenNumber(value) : null;
                            },
                        },
                    },
                    {
                        type: "line",
                        label: "Total Tokens",
                        data: totalTokens,
                        borderColor: CHART_COLORS.orange,
                        borderWidth: 3,
                        fill: false,
                        tension: 0,
                        pointRadius: 3,
                        yAxisID: "y2",
                    },
                    {
                        type: "line",
                        label:
                            average === "Mean"
                                ? `Guild mean damage (${averageValue.toLocaleString(
                                      undefined,
                                      {
                                          maximumFractionDigits: 0,
                                      },
                                  )})`
                                : `Guild median damage (${averageValue.toLocaleString(
                                      undefined,
                                      {
                                          maximumFractionDigits: 0,
                                      },
                                  )})`,
                        data: Array(usernames.length).fill(averageValue),
                        borderColor: CHART_COLORS.yellow,
                        borderWidth: 2,
                        fill: false,
                        tension: 0,
                        pointRadius: 0,
                        yAxisID: "y3",
                        borderDash: [5, 5],
                    },
                    ...(showMaxDamage
                        ? [
                              {
                                  type: "line" as const,
                                  label: "Max Damage per Token",
                                  data: maxDamage,
                                  borderColor: CHART_COLORS.red,
                                  borderWidth: 3,
                                  fill: false,
                                  tension: 0,
                                  pointRadius: 3,
                                  yAxisID: "y3",
                                  datalabels: {
                                      display: true,
                                      color: CHART_COLORS.red,
                                      anchor: "end" as const,
                                      align: 300,
                                      font: {
                                          size: 11,
                                      },
                                      formatter: function (value: number) {
                                          return value > 0
                                              ? shortenNumber(value)
                                              : null;
                                      },
                                  },
                              },
                          ]
                        : []),
                    {
                        backgroundColor: CHART_COLORS.purple,
                        label: "Prime damage",
                        data: primeDamage,
                        borderWidth: 1,
                        datalabels: {
                            display: true,
                            color: "white",
                            anchor: "center",
                            font: {
                                size: 11,
                            },
                            formatter: function (value: number) {
                                return value > 0 ? shortenNumber(value) : null;
                            },
                        },
                    },
                    {
                        backgroundColor: CHART_COLORS.blue,
                        label: "Total damage",
                        data: damage,
                        borderWidth: 1,
                        datalabels: {
                            display: true,
                            color: CHART_COLORS.blue,
                            anchor: "end",
                            align: "top",
                            offset: 2,
                            font: {
                                size: 11,
                            },
                            formatter: function (value: number) {
                                return value > 0 ? shortenNumber(value) : null;
                            },
                        },
                    },
                ],
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: {
                            size: 20,
                        },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: {
                            color: "white",
                            font: {
                                size: 14,
                            },
                            padding: 20,
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: "white",
                            font: {
                                size: 14,
                            },
                            padding: 10,
                        },
                        grid: {
                            display: false,
                        },
                        stacked: true,
                    },
                    y: {
                        ticks: {
                            color: CHART_COLORS.blue,
                            font: {
                                size: 14,
                            },
                        },
                        grid: {
                            display: false,
                        },
                        border: {
                            display: false,
                        },
                        stacked: true,
                    },
                    y2: {
                        type: "linear",
                        position: "right",
                        ticks: {
                            color: CHART_COLORS.orange,
                            font: {
                                size: 14,
                            },
                            stepSize: 1,
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.4)",
                        },
                        border: {
                            display: false,
                        },
                    },
                    y3: {
                        type: "linear",
                        position: "left",
                        ticks: {
                            color: CHART_COLORS.grey,
                            font: {
                                size: 12,
                            },
                        },
                        grid: {
                            display: false,
                        },
                        border: {
                            display: false,
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        bottom: 20,
                        top: 20,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    async createMetaTeamDistributionChart(
        data: TeamDistribution,
        title: string,
        showDamage: boolean = false,
    ) {
        if (showDamage) {
            data.mech = data.mechDamage ?? 0;
            data.multihit = data.multihitDamage ?? 0;
            data.neuro = data.neuroDamage ?? 0;
            data.custodes = data.custodesDamage ?? 0;
            data.battlesuit = data.battlesuitDamage ?? 0;
            data.lavstodes = data.lavstodesDamage ?? 0;
            data.other = data.otherDamage ?? 0;
        }

        const total =
            data.mech +
            data.multihit +
            data.neuro +
            data.custodes +
            data.lavstodes +
            data.battlesuit +
            data.other;
        if (total === 0) {
            throw new Error("No data to display in the chart.");
        }

        const mechPercentage = ((data.mech / total) * 100).toFixed(1);
        const multihitPercentage = ((data.multihit / total) * 100).toFixed(1);
        const psykerPercentage = ((data.neuro / total) * 100).toFixed(1);
        const custodesPercentage = ((data.custodes / total) * 100).toFixed(1);
        const battlesuitPercentage = ((data.battlesuit / total) * 100).toFixed(
            1,
        );
        const lavstodesPercentage = ((data.lavstodes / total) * 100).toFixed(1);
        const otherPercentage = ((data.other / total) * 100).toFixed(1);

        const chart = await canvas.renderToBuffer({
            type: "doughnut",
            data: {
                labels: [
                    `Multi-hit (${multihitPercentage}%)`,
                    `Mech (${mechPercentage}%)`,
                    `Psyker (${psykerPercentage}%)`,
                    `Custodes (${custodesPercentage}%)`,
                    `Battlesuit (${battlesuitPercentage}%)`,
                    `Lavstodes (${lavstodesPercentage}%)`,
                    `Other (${otherPercentage}%)`,
                ],
                datasets: [
                    {
                        label: title,
                        data: [
                            data.multihit,
                            data.mech,
                            data.neuro,
                            data.custodes,
                            data.battlesuit,
                            data.lavstodes,
                            data.other,
                        ],
                        backgroundColor: [
                            CHART_COLORS.blue,
                            CHART_COLORS.red,
                            CHART_COLORS.purple,
                            CHART_COLORS.orange,
                            CHART_COLORS.green,
                            CHART_COLORS.yellow,
                            CHART_COLORS.grey,
                        ],
                    },
                ],
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: {
                            size: 20,
                        },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: {
                            color: "white",
                            font: {
                                size: 14,
                            },
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        bottom: 10,
                        top: 10,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    async createNumberUsedChart(
        data: Record<string, number>,
        title: string,
        guildAvg: number,
        avgLabel: string,
        maxValue: number,
    ) {
        const entries = Object.entries(data);
        entries.sort((a, b) => b[1] - a[1]);

        const usernames = entries.map(([username]) => username);
        const uses = entries.map(([, n]) => n);
        const stdev = standardDeviation(uses);

        if (usernames.length === 0) {
            throw new Error("No data to display in the chart.");
        }

        const chart = await canvas.renderToBuffer({
            type: "bar",
            data: {
                labels: usernames,
                datasets: [
                    {
                        type: "line",
                        label: `${avgLabel} (${guildAvg.toLocaleString(
                            undefined,
                            {
                                maximumFractionDigits: 1,
                            },
                        )})`,
                        data: Array(usernames.length).fill(guildAvg),
                        borderColor: CHART_COLORS.yellow,
                        borderWidth: 2,
                        fill: false,
                        tension: 0,
                        pointRadius: 0,
                        yAxisID: "y",
                        borderDash: [5, 5],
                    },
                    {
                        label: title,
                        data: uses,
                        backgroundColor: (context: any) => {
                            const value =
                                context.dataset.data[context.dataIndex];
                            if (value > guildAvg + stdev) {
                                return CHART_COLORS.purple;
                            } else if (value > guildAvg - stdev) {
                                // This covers (guildAvg - stdev, guildAvg + stdev]
                                return CHART_COLORS.blue;
                            } else if (value > guildAvg - 2 * stdev) {
                                // This covers (guildAvg - 2*stdev, guildAvg - stdev]
                                return CHART_COLORS.yellow;
                            } else {
                                // value <= guildAvg - 2*stdev
                                return CHART_COLORS.red;
                            }
                        },
                        borderWidth: 1,
                        datalabels: {
                            display: true,
                            color: "white",
                            anchor: "end",
                            align: "top",
                            font: {
                                size: 11,
                            },
                            formatter: function (value: number) {
                                return shortenNumber(value);
                            },
                        },
                    },
                ],
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: [
                            title,
                            "Green: >1σ above avg   |   Blue: ±1σ of avg   |   Yellow: -1σ to -2σ   |   Red: ≤-2σ",
                        ],
                        font: {
                            size: 18,
                        },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: {
                            color: "white",
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: "white",
                            font: {
                                size: 12,
                            },
                        },
                        grid: {
                            display: false,
                        },
                    },
                    y: {
                        ticks: {
                            color: "white",
                            font: {
                                size: 14,
                            },
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.4)",
                        },
                        max: maxValue,
                        min: 0,
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        bottom: 10,
                        top: 10,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    async createTokensUsedWithAvailabilityChart(
        tokensUsed: Record<string, number>,
        availableTokens: Record<string, number>,
        title: string,
        guildAvg: number,
        avgLabel: string,
        maxValue: number,
    ) {
        const entries = Object.entries(tokensUsed);
        entries.sort((a, b) => b[1] - a[1]);

        const usernames = entries.map(([username]) => username);
        const uses = entries.map(([, n]) => n);
        const available = usernames.map((name) => availableTokens[name] ?? 0);
        const stdev = standardDeviation(uses);

        if (usernames.length === 0) {
            throw new Error("No data to display in the chart.");
        }

        const chart = await canvas.renderToBuffer({
            type: "bar",
            data: {
                labels: usernames,
                datasets: [
                    {
                        type: "line",
                        label: `${avgLabel} (${guildAvg.toLocaleString(
                            undefined,
                            {
                                maximumFractionDigits: 1,
                            },
                        )})`,
                        data: Array(usernames.length).fill(guildAvg),
                        borderColor: CHART_COLORS.yellow,
                        borderWidth: 2,
                        fill: false,
                        tension: 0,
                        pointRadius: 0,
                        yAxisID: "y",
                        borderDash: [5, 5],
                    },
                    {
                        label: "Tokens Used",
                        data: uses,
                        backgroundColor: (context: any) => {
                            const value =
                                context.dataset.data[context.dataIndex];
                            if (value > guildAvg + stdev) {
                                return CHART_COLORS.purple;
                            } else if (value > guildAvg - stdev) {
                                return CHART_COLORS.blue;
                            } else if (value > guildAvg - 2 * stdev) {
                                return CHART_COLORS.yellow;
                            } else {
                                return CHART_COLORS.red;
                            }
                        },
                        borderWidth: 1,
                        stack: "tokens",
                        datalabels: {
                            display: true,
                            color: "white",
                            anchor: "end",
                            align: "bottom",
                            offset: 2,
                            font: {
                                size: 11,
                            },
                            formatter: function (value: number) {
                                return shortenNumber(value);
                            },
                        },
                    },
                    {
                        label: "Available",
                        data: available,
                        backgroundColor: "rgba(75, 192, 192, 0.15)",
                        borderColor: CHART_COLORS.green,
                        borderWidth: { top: 2, left: 1, right: 1, bottom: 0 },
                        borderSkipped: false,
                        stack: "tokens",
                        datalabels: {
                            display: (context: any) =>
                                context.dataset.data[context.dataIndex] > 0,
                            color: CHART_COLORS.green,
                            anchor: "center",
                            align: "center",
                            font: {
                                size: 10,
                            },
                            formatter: function (value: number) {
                                return `+${value}`;
                            },
                        },
                    },
                ],
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: [
                            title,
                            "Green: >1σ above avg   |   Blue: ±1σ of avg   |   Yellow: -1σ to -2σ   |   Red: ≤-2σ",
                        ],
                        font: {
                            size: 18,
                        },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: {
                            color: "white",
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: "white",
                            font: {
                                size: 12,
                            },
                        },
                        grid: {
                            display: false,
                        },
                        stacked: true,
                    },
                    y: {
                        ticks: {
                            color: "white",
                            font: {
                                size: 14,
                            },
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.4)",
                        },
                        max: maxValue,
                        min: 0,
                        stacked: true,
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        bottom: 10,
                        top: 10,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    async createTimelineChart(data: Record<number, number>, title: string) {
        const hours = Object.keys(data).map((key) => parseInt(key));
        const values = Object.values(data);
        if (hours.length === 0 || values.length === 0) {
            throw new Error("No data to display in the chart.");
        }
        const median = numericMedian(values);
        const stdev = standardDeviation(values);
        const now = new Date().getUTCHours();

        const chart = await canvas.renderToBuffer({
            type: "bar",
            data: {
                labels: hours.map((hour) => `${hour}:00-${hour}:59`),
                datasets: [
                    {
                        label: "Total activity per hour",
                        data: values,
                        backgroundColor: (context: any) => {
                            const value =
                                context.dataset.data[context.dataIndex];
                            if (value > median + stdev) {
                                return CHART_COLORS.green;
                            } else if (value > median - stdev) {
                                return CHART_COLORS.blue;
                            } else if (value > median - 1.5 * stdev) {
                                return CHART_COLORS.yellow;
                            } else {
                                return CHART_COLORS.red;
                            }
                        },
                        // yellow border if the hour is the current hour
                        borderColor: (context: any) => {
                            const hour = parseInt(
                                context.chart.data.labels[
                                    context.dataIndex
                                ].split(":")[0],
                            );
                            if (hour === now) {
                                return CHART_COLORS.yellow;
                            }
                            return "rgba(255, 255, 255, 0.0)";
                        },
                        borderWidth: 2,
                        tension: 1,
                        pointRadius: 1.5,
                    },
                ],
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: {
                            size: 20,
                        },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: {
                            color: "white",
                            font: {
                                size: 14,
                            },
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: (context: any) => {
                                const hour = context.tick.label;
                                if (parseInt(hour.split(":")[0]) === now) {
                                    return CHART_COLORS.yellow; // Highlight current hour
                                }
                                return "white";
                            },
                            font: {
                                size: 14,
                            },
                        },
                        grid: {
                            display: false,
                        },
                    },
                    y: {
                        ticks: {
                            callback: function (value: number | string) {
                                return value + "%";
                            },
                            color: "white",
                            font: {
                                size: 14,
                            },
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.4)",
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        bottom: 10,
                        top: 10,
                    },
                },
            },
        });

        return chart;
    }

    async createTokenHistoryChart(
        data: number[],
        seasonLabels: string[],
        title: string,
        average?: number,
    ) {
        const datasets: any[] = [
            {
                label: "Tokens used",
                data: data,
                borderColor: CHART_COLORS.blue,
                borderWidth: 2,
                fill: false,
                stepped: true,
                pointRadius: 14,
                pointBackgroundColor: CHART_COLORS.discordbg,
                pointBorderColor: CHART_COLORS.blue,
                pointBorderWidth: 2,
                datalabels: {
                    display: true,
                    color: "white",
                    font: { size: 11, weight: "bold" },
                    anchor: "center" as const,
                    align: "center" as const,
                },
            },
        ];

        if (average !== undefined) {
            datasets.push({
                label: `Average (${average.toFixed(1)})`,
                data: Array(seasonLabels.length).fill(average),
                borderColor: CHART_COLORS.yellow,
                borderWidth: 2,
                borderDash: [5, 5],
                fill: false,
                pointRadius: 0,
                datalabels: { display: false },
            });
        }

        const chart = await canvas.renderToBuffer({
            type: "line",
            data: {
                labels: seasonLabels,
                datasets,
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: { size: 18 },
                        color: "white",
                    },
                    legend: {
                        display: average !== undefined,
                        labels: {
                            color: "white",
                            font: { size: 12 },
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: "white",
                            font: { size: 14 },
                        },
                        grid: { display: false },
                    },
                    y: {
                        ticks: {
                            color: "white",
                            font: { size: 12 },
                            stepSize: 1,
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.2)",
                        },
                        beginAtZero: true,
                        max: 30,
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        bottom: 10,
                        top: 10,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    async createCreditsBySeasonChart(
        data: number[],
        seasonLabels: string[],
        title: string,
        trendline?: number[],
        secondaryData?: { values: number[]; label: string },
    ) {
        return this.createSeasonalTrendChart(data, seasonLabels, title, {
            seriesLabel: "Credits earned",
            yAxisLabel: "Credits earned",
            trendline,
            secondaryData,
        });
    }

    async createSeasonalTrendChart(
        data: number[],
        seasonLabels: string[],
        title: string,
        options: {
            seriesLabel: string;
            yAxisLabel: string;
            trendline?: number[];
            integerTicks?: boolean;
            secondaryData?: { values: number[]; label: string };
        },
    ) {
        const {
            seriesLabel,
            yAxisLabel,
            trendline,
            integerTicks,
            secondaryData,
        } = options;

        const formatValue = (value: number) =>
            integerTicks ? `${value}` : shortenNumber(value);

        // Build event annotations for seasons that fall within the visible
        // range of the chart. Uses category-axis indices for compatibility
        // with chartjs-plugin-annotation v3.
        const seasonIndexByLabel = new Map<string, number>();
        seasonLabels.forEach((label, idx) =>
            seasonIndexByLabel.set(label, idx),
        );
        const eventAnnotations: Record<string, any> = {};
        for (const event of GAME_EVENTS) {
            const label = `S${event.season}`;
            const idx = seasonIndexByLabel.get(label);
            if (idx === undefined) continue;
            eventAnnotations[`event-${event.season}`] = {
                type: "line",
                xMin: idx,
                xMax: idx,
                borderColor: "rgba(255, 99, 132, 0.85)",
                borderWidth: 2,
                borderDash: [6, 6],
                label: {
                    display: true,
                    content: event.label,
                    position: "start",
                    backgroundColor: "rgba(255, 99, 132, 0.85)",
                    color: "white",
                    font: {
                        size: 11,
                        weight: "bold",
                        family: "sans-serif",
                        style: "normal",
                        lineHeight: 1.2,
                    },
                    padding: 4,
                    yAdjust: 4,
                },
            };
        }

        const datasets: any[] = [
            {
                label: seriesLabel,
                data: data,
                borderColor: CHART_COLORS.blue,
                backgroundColor: "rgba(54, 162, 235, 0.25)",
                borderWidth: 2,
                fill: "origin",
                stepped: false,
                tension: 0,
                pointRadius: 18,
                pointBackgroundColor: CHART_COLORS.discordbg,
                pointBorderColor: CHART_COLORS.blue,
                pointBorderWidth: 2,
                datalabels: {
                    display: true,
                    color: "white",
                    font: { size: 11, weight: "bold" },
                    anchor: "center" as const,
                    align: "center" as const,
                    formatter: (value: number) => formatValue(value),
                },
            },
        ];

        if (trendline !== undefined && trendline.length > 0) {
            datasets.push({
                label: "Trend (linear regression)",
                data: trendline,
                borderColor: CHART_COLORS.yellow,
                borderWidth: 2,
                borderDash: [5, 5],
                fill: false,
                pointRadius: 0,
                datalabels: { display: false },
            });
        }

        if (secondaryData !== undefined && secondaryData.values.length > 0) {
            datasets.push({
                label: secondaryData.label,
                data: secondaryData.values,
                borderColor: CHART_COLORS.red,
                backgroundColor: "rgba(255, 99, 132, 0.15)",
                borderWidth: 2,
                fill: false,
                stepped: false,
                tension: 0,
                pointRadius: 18,
                pointBackgroundColor: CHART_COLORS.discordbg,
                pointBorderColor: CHART_COLORS.red,
                pointBorderWidth: 2,
                datalabels: {
                    display: true,
                    color: "white",
                    font: { size: 11, weight: "bold" },
                    anchor: "center" as const,
                    align: "center" as const,
                    formatter: (value: number) => formatValue(value),
                },
            });
        }

        const chart = await canvas.renderToBuffer({
            type: "line",
            data: {
                labels: seasonLabels,
                datasets,
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: { size: 18 },
                        color: "white",
                    },
                    legend: {
                        display:
                            trendline !== undefined ||
                            secondaryData !== undefined,
                        labels: {
                            color: "white",
                            font: { size: 12 },
                        },
                    },
                    annotation: {
                        annotations: eventAnnotations,
                    },
                } as any,
                scales: {
                    x: {
                        ticks: {
                            color: "white",
                            font: { size: 14 },
                        },
                        grid: { display: false },
                        title: {
                            display: true,
                            text: "Season",
                            color: "white",
                            font: { size: 14 },
                        },
                    },
                    y: {
                        ticks: {
                            color: "white",
                            font: { size: 12 },
                            stepSize: integerTicks ? 1 : undefined,
                            callback: (value: any) => formatValue(value),
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.2)",
                        },
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: yAxisLabel,
                            color: "white",
                            font: { size: 14 },
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        bottom: 10,
                        top: 10,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    async createHighscoreChart(
        data: Record<string, Highscore[]>,
        title: string,
    ) {
        const allUsernames = new Set<string>();

        // Collect all unique usernames across all bosses
        for (const highscores of Object.values(data)) {
            highscores.forEach((highscore) =>
                allUsernames.add(highscore.username),
            );
        }

        const usernames = Array.from(allUsernames);

        const datasets = Object.entries(data).map(
            ([boss, highscores], colorIndex) => {
                const scores = usernames.map((username) => {
                    const userScore = highscores.find(
                        (highscore) => highscore.username === username,
                    );
                    return userScore ? userScore.value : 0;
                });
                return {
                    type: "line" as const,
                    label: boss,
                    data: scores,
                    borderColor: namedColor(colorIndex),
                    borderWidth: 2,
                    fill: false,
                    tension: 0,
                    pointRadius: 1.5,
                };
            },
        );

        const chart = await canvas.renderToBuffer({
            type: "line",
            data: {
                labels: usernames,
                datasets,
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: {
                            size: 18,
                        },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: {
                            color: "white",
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: "white",
                            font: {
                                size: 12,
                            },
                        },
                        grid: {
                            display: false,
                        },
                    },
                    y: {
                        ticks: {
                            color: "white",
                            font: {
                                size: 12,
                            },
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.2)",
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        bottom: 10,
                        top: 10,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    /**
     * Creates a multi-line chart where each series represents a boss,
     * plotted over loop numbers on the x-axis.
     *
     * @param data Record of boss label → array of values (one per loop).
     * @param loopLabels X-axis labels (e.g. "Loop 1", "Loop 2", ...).
     * @param title The chart title.
     * @returns A Buffer containing the rendered chart PNG.
     */
    async createMultiLineLoopChart(
        data: Record<string, number[]>,
        loopLabels: string[],
        title: string,
    ): Promise<Buffer> {
        const datasets = Object.entries(data).map(
            ([boss, values], colorIndex) => ({
                type: "line" as const,
                label: boss,
                data: values,
                borderColor: namedColor(colorIndex),
                borderWidth: 3,
                fill: false,
                tension: 0.25,
                pointRadius: 14,
                pointBackgroundColor: CHART_COLORS.discordbg,
                pointBorderColor: namedColor(colorIndex),
                pointBorderWidth: 2,
                datalabels: {
                    display: true,
                    color: "white",
                    font: { size: 9, weight: "bold" as const },
                    anchor: "center" as const,
                    align: "center" as const,
                    formatter: (value: number) => (value > 0 ? value : ""),
                },
            }),
        );

        const chart = await canvas.renderToBuffer({
            type: "line",
            data: {
                labels: loopLabels,
                datasets,
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: { size: 18 },
                        color: "white",
                        padding: { bottom: 16 },
                    },
                    legend: {
                        display: true,
                        position: "bottom",
                        labels: {
                            color: "white",
                            font: { size: 12 },
                            padding: 16,
                            usePointStyle: true,
                            pointStyle: "circle",
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: "white",
                            font: { size: 13 },
                        },
                        grid: { display: false },
                        title: {
                            display: true,
                            text: "Loop",
                            color: "white",
                            font: { size: 14 },
                        },
                    },
                    y: {
                        type: "logarithmic",
                        ticks: {
                            color: "white",
                            font: { size: 12 },
                            callback: (value: any) => {
                                const nice = [
                                    3, 5, 7, 10, 15, 20, 30, 40, 50, 70, 100,
                                ];
                                return nice.includes(value) ? `${value}` : "";
                            },
                            autoSkip: false,
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.1)",
                        },
                        min: 3,
                        title: {
                            display: true,
                            text: "Tokens used",
                            color: "white",
                            font: { size: 14 },
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 30,
                        bottom: 10,
                        top: 20,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    /**
     * Creates a horizontal bar chart showing relative performance per player.
     * Bars are color-coded by performance tier and a dashed line marks 100% (guild average).
     *
     * @param data Record of player names to their relative performance percentage.
     * @param title The chart title.
     * @returns A Buffer containing the rendered chart PNG.
     */
    async createRelativePerformanceChart(
        data: Record<string, number>,
        title: string,
    ) {
        const sorted = Object.entries(data).sort(([, a], [, b]) => b - a);
        const usernames = sorted.map(([name]) => name);
        const values = sorted.map(([, value]) => value - 100);

        // Padding
        const maxVal = Math.max(...values);
        const minVal = Math.min(...values);
        const padding = 10;
        const axisMax = Math.ceil((maxVal + padding) / 10) * 10;
        const axisMin = Math.floor((minVal - padding) / 10) * 10;

        const backgroundColors = values.map((value) => {
            if (value >= 10) return CHART_COLORS.purple;
            if (value >= 5) return CHART_COLORS.green;
            if (value >= -5) return CHART_COLORS.blue;
            if (value >= -10) return CHART_COLORS.yellow;
            if (value >= -20) return CHART_COLORS.orange;
            return CHART_COLORS.red;
        });

        const chart = await canvas.renderToBuffer({
            type: "bar",
            data: {
                labels: usernames,
                datasets: [
                    {
                        label: "Relative Performance",
                        data: values,
                        backgroundColor: backgroundColors,
                        borderWidth: 1,
                        datalabels: {
                            display: true,
                            color: "white",
                            anchor: function (context: Context) {
                                const rawValue =
                                    context.dataset.data[context.dataIndex];
                                const value =
                                    typeof rawValue === "number" ? rawValue : 0;
                                return value >= 0 ? "end" : "start";
                            },
                            align: function (context: Context) {
                                const rawValue =
                                    context.dataset.data[context.dataIndex];
                                const value =
                                    typeof rawValue === "number" ? rawValue : 0;
                                return value >= 0 ? "right" : "left";
                            },
                            font: {
                                size: 12,
                                weight: "bold",
                            },
                            formatter: function (value: number) {
                                const sign = value >= 0 ? "+" : "";
                                return sign + value.toFixed(1) + "%";
                            },
                        },
                    },
                    {
                        type: "line",
                        label: "Guild Average",
                        data: Array(usernames.length).fill(0),
                        borderColor: CHART_COLORS.yellow,
                        borderWidth: 2,
                        borderDash: [5, 5],
                        pointRadius: 0,
                        fill: false,
                        datalabels: {
                            display: false,
                        },
                    },
                ],
            },
            options: {
                indexAxis: "y",
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: {
                            size: 18,
                        },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: {
                            color: "white",
                            font: {
                                size: 12,
                            },
                        },
                    },
                },
                scales: {
                    x: {
                        min: axisMin,
                        max: axisMax,
                        ticks: {
                            color: "white",
                            font: {
                                size: 12,
                            },
                            callback: function (value: string | number) {
                                const num =
                                    typeof value === "string"
                                        ? parseFloat(value)
                                        : value;
                                const sign = num >= 0 ? "+" : "";
                                return sign + num + "%";
                            },
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.1)",
                        },
                        border: {
                            display: false,
                        },
                    },
                    y: {
                        ticks: {
                            color: "white",
                            font: {
                                size: 14,
                            },
                        },
                        grid: {
                            display: false,
                        },
                        border: {
                            display: false,
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 60,
                        bottom: 10,
                        top: 10,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    /**
     * Creates a horizontal bar chart of relative performance where bars are
     * shaded by quarter of the guild instead of by fixed performance tiers.
     * Draws the guild average (dashed), the guild median (solid) and a shaded
     * box over the middle half of the guild (P25–P75).
     *
     * @param data Record of player names to their relative performance percentage (100 = average).
     * @param stats Quartiles of the same data, from `getSpreadStats`.
     * @param title The chart title.
     * @returns A Buffer containing the rendered chart PNG.
     */
    async createRelativePerformanceSpreadChart(
        data: Record<string, number>,
        stats: SpreadStats,
        title: string,
    ) {
        const sorted = Object.entries(data).sort(([, a], [, b]) => b - a);
        const usernames = sorted.map(([name]) => name);
        const values = sorted.map(([, value]) => value - 100);
        const total = values.length;

        const maxVal = Math.max(...values);
        const minVal = Math.min(...values);
        const padding = 15;
        const axisMax = Math.ceil((maxVal + padding) / 10) * 10;
        const axisMin = Math.floor((minVal - padding) / 10) * 10;

        const quarterNames = [
            "Top quarter",
            "Upper middle",
            "Lower middle",
            "Bottom quarter",
        ];
        const quarterColors = [
            CHART_COLORS.purple,
            "rgb(173, 133, 255)",
            "rgb(196, 168, 255)",
            "rgb(221, 208, 255)",
        ];

        const valueLabels = {
            display: (context: Context) =>
                context.dataset.data[context.dataIndex] !== null,
            color: "white",
            anchor: (context: Context) => {
                const raw = context.dataset.data[context.dataIndex];
                return typeof raw === "number" && raw < 0 ? "start" : "end";
            },
            align: (context: Context) => {
                const raw = context.dataset.data[context.dataIndex];
                return typeof raw === "number" && raw < 0 ? "left" : "right";
            },
            font: { size: 12, weight: "bold" as const },
            formatter: (value: number) =>
                (value >= 0 ? "+" : "") + value.toFixed(1) + "%",
        };

        // One bar dataset per quarter (null for players outside it) so the
        // legend names each quarter. `grouped: false` keeps bars centred.
        const quarterDatasets = quarterNames.map((label, quarter) => ({
            type: "bar" as const,
            label,
            data: values.map((value, rank) =>
                getQuartileIndex(rank, total) === quarter ? value : null,
            ),
            backgroundColor: quarterColors[quarter],
            grouped: false,
            datalabels: valueLabels,
        }));

        const formatPct = (value: number) =>
            (value >= 0 ? "+" : "") + value.toFixed(1) + "%";
        const middleHalfColor = "rgba(153, 102, 255, 0.12)";
        const medianColor = "rgba(255, 255, 255, 0.7)";
        const quarterSeparators: Record<string, any> = {};
        for (let rank = 1; rank < total; rank++) {
            if (
                getQuartileIndex(rank, total) !==
                getQuartileIndex(rank - 1, total)
            ) {
                quarterSeparators[`quarter-${rank}`] = {
                    type: "line",
                    yMin: rank - 0.5,
                    yMax: rank - 0.5,
                    borderColor: "rgba(255, 255, 255, 0.25)",
                    borderWidth: 1,
                    borderDash: [4, 4],
                };
            }
        }

        const chart = await canvas.renderToBuffer({
            type: "bar",
            data: {
                labels: usernames,
                datasets: [
                    ...quarterDatasets,
                    {
                        type: "bar",
                        label: "Middle 50% of members",
                        data: [],
                        backgroundColor: middleHalfColor,
                        datalabels: { display: false },
                    },
                    {
                        type: "line",
                        label: "Guild average",
                        // Legend entry only; the line itself is an annotation
                        // so it spans the full chart height.
                        data: [],
                        borderColor: CHART_COLORS.yellow,
                        borderWidth: 2,
                        borderDash: [5, 5],
                        pointRadius: 0,
                        fill: false,
                        datalabels: { display: false },
                    },
                    {
                        type: "line",
                        label: "Guild median",
                        data: [],
                        borderColor: medianColor,
                        borderWidth: 2,
                        pointRadius: 0,
                        fill: false,
                        datalabels: { display: false },
                    },
                ],
            },
            options: {
                indexAxis: "y",
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: { size: 18 },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: { color: "white", font: { size: 12 } },
                    },
                    annotation: {
                        annotations: {
                            middleHalf: {
                                type: "box",
                                xMin: stats.p25 - 100,
                                xMax: stats.p75 - 100,
                                backgroundColor: middleHalfColor,
                                borderColor: "rgba(153, 102, 255, 0.45)",
                                borderWidth: 1,
                                borderDash: [3, 3],
                                drawTime: "beforeDatasetsDraw",
                            },
                            average: {
                                type: "line",
                                xMin: 0,
                                xMax: 0,
                                borderColor: CHART_COLORS.yellow,
                                borderWidth: 2,
                                borderDash: [5, 5],
                            },
                            median: {
                                type: "line",
                                xMin: stats.median - 100,
                                xMax: stats.median - 100,
                                borderColor: medianColor,
                                borderWidth: 2,
                            },
                            ...quarterSeparators,
                        },
                    },
                } as any,
                scales: {
                    x: {
                        min: axisMin,
                        max: axisMax,
                        ticks: {
                            color: "white",
                            font: { size: 12 },
                            callback: function (value: string | number) {
                                const num =
                                    typeof value === "string"
                                        ? parseFloat(value)
                                        : value;
                                // Only label round steps, not the padded edges.
                                if (num % 50 !== 0) return "";
                                return (num >= 0 ? "+" : "") + num + "%";
                            },
                        },
                        grid: { color: "rgba(255, 255, 255, 0.1)" },
                        border: { display: false },
                        title: {
                            display: true,
                            text: `Shaded band = the middle 50% of members, from ${formatPct(stats.p25 - 100)} to ${formatPct(stats.p75 - 100)}. A quarter of the guild is above it and a quarter below.`,
                            color: "rgba(255, 255, 255, 0.8)",
                            font: { size: 13 },
                            padding: { top: 10 },
                        },
                    },
                    y: {
                        ticks: { color: "white", font: { size: 14 } },
                        grid: { display: false },
                        border: { display: false },
                    },
                },
                layout: {
                    padding: { left: 20, right: 60, bottom: 10, top: 10 },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    /**
     * Creates a line chart showing daily command usage over time.
     * Each command gets its own colored line.
     *
     * @param data - Object mapping command names to arrays of { date, count }.
     * @param title - Chart title.
     * @returns A Buffer containing the PNG chart image, or `null` if there is no data.
     */
    async createCommandUsageChart(
        data: Record<string, { date: string; count: number }[]>,
        title: string,
    ): Promise<Buffer | null> {
        const commandNames = Object.keys(data);
        if (commandNames.length === 0) {
            return null;
        }

        const allDates = new Set<string>();
        for (const entries of Object.values(data)) {
            for (const entry of entries) {
                allDates.add(
                    typeof entry.date === "string"
                        ? entry.date
                        : new Date(entry.date).toISOString().split("T")[0]!,
                );
            }
        }
        const sortedDates = Array.from(allDates).sort();

        const labels = sortedDates.map((d) => {
            const parts = d.split("-");
            return `${parts[1]}/${parts[2]}`;
        });

        const datasets = commandNames.map((name, index) => {
            const dateMap = new Map<string, number>();
            for (const entry of data[name]!) {
                const dateKey =
                    typeof entry.date === "string"
                        ? entry.date
                        : new Date(entry.date).toISOString().split("T")[0]!;
                dateMap.set(dateKey, entry.count);
            }

            const values = sortedDates.map((d) => dateMap.get(d) ?? 0);
            const color = namedColor(index) ?? CHART_COLORS.blue;

            return {
                label: `/${name}`,
                data: values,
                borderColor: color,
                backgroundColor: color,
                borderWidth: 2,
                fill: false,
                tension: 0.3,
                pointRadius: sortedDates.length > 30 ? 0 : 3,
                pointHoverRadius: 5,
            };
        });

        const chart = await canvas.renderToBuffer({
            type: "line",
            data: {
                labels,
                datasets,
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: {
                            size: 18,
                        },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: {
                            color: "white",
                            font: {
                                size: 12,
                            },
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: "white",
                            font: {
                                size: 11,
                            },
                            maxRotation: 45,
                            autoSkip: true,
                            maxTicksLimit: 20,
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.1)",
                        },
                        border: {
                            display: false,
                        },
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: "white",
                            font: {
                                size: 12,
                            },
                            precision: 0,
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.2)",
                        },
                        border: {
                            display: false,
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        bottom: 10,
                        top: 10,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    /**
     * Creates a line chart showing total guild damage across seasons.
     *
     * @param data - Array of total damage values per season.
     * @param seasonLabels - Labels for each season (e.g. "S80", "S81").
     * @param title - Chart title.
     * @param trendLine - Optional array of regression-predicted values for the trend line.
     * @returns A Buffer containing the PNG chart image.
     */
    async createGuildDamageHistoryChart(
        data: number[],
        seasonLabels: string[],
        title: string,
        trendLine?: number[],
    ) {
        const datasets: any[] = [
            {
                label: "Total damage",
                data: data,
                borderColor: CHART_COLORS.blue,
                backgroundColor: "rgba(54, 162, 235, 0.15)",
                borderWidth: 2,
                fill: true,
                tension: 0.3,
                pointRadius: 6,
                pointBackgroundColor: CHART_COLORS.blue,
                pointBorderColor: "white",
                pointBorderWidth: 2,
                datalabels: {
                    display: true,
                    color: "white",
                    font: { size: 11, weight: "bold" as const },
                    anchor: "end" as const,
                    align: "top" as const,
                    formatter: (value: number) => shortenNumber(value),
                },
            },
        ];

        if (trendLine && trendLine.length > 0) {
            datasets.push({
                label: "Trend",
                data: trendLine,
                borderColor: CHART_COLORS.yellow,
                borderWidth: 2,
                borderDash: [6, 4],
                fill: false,
                pointRadius: 0,
                datalabels: { display: false },
            });
        }

        const chart = await canvas.renderToBuffer({
            type: "line",
            data: {
                labels: seasonLabels,
                datasets,
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: { size: 18 },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: {
                            color: "white",
                            font: { size: 12 },
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: "white",
                            font: { size: 14 },
                        },
                        grid: { display: false },
                    },
                    y: {
                        beginAtZero: false,
                        ticks: {
                            color: "white",
                            font: { size: 12 },
                            callback: (value: any) =>
                                shortenNumber(Number(value)),
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.2)",
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 30,
                        bottom: 10,
                        top: 20,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }

    async createStackedClusteredBarChart(
        labels: string[],
        segments: { kind: string; loopIndex: number; data: number[] }[],
        maxLoops: number,
        title: string,
    ) {
        // Colors for segment kinds (Boss, Prime1, Prime2, ...)
        const kindColors: Record<string, string> = {};
        const palette = [
            CHART_COLORS.blue,
            CHART_COLORS.orange,
            CHART_COLORS.green,
            CHART_COLORS.purple,
            CHART_COLORS.red,
            CHART_COLORS.yellow,
            CHART_COLORS.grey,
        ];
        let colorIdx = 0;

        // Assign a consistent color per unique kind
        for (const seg of segments) {
            if (!(seg.kind in kindColors)) {
                kindColors[seg.kind] = palette[colorIdx % palette.length]!;
                colorIdx++;
            }
        }

        // Track which kinds have already appeared in the legend
        const legendShown = new Set<string>();

        const chartDatasets = segments.map((seg) => {
            const showLegend = !legendShown.has(seg.kind);
            legendShown.add(seg.kind);

            return {
                label: showLegend ? seg.kind : `${seg.kind} `,
                data: seg.data,
                backgroundColor: kindColors[seg.kind],
                borderWidth: 1,
                stack: `loop-${seg.loopIndex}`,
                datalabels: {
                    display: true,
                    color: "white",
                    anchor: "center" as const,
                    align: "center" as const,
                    font: { size: 11, weight: "bold" as const },
                    formatter: (value: number) =>
                        value > 0 ? `${value}` : null,
                },
            };
        });

        const chart = await canvas.renderToBuffer({
            type: "bar",
            data: {
                labels,
                datasets: chartDatasets,
            },
            options: {
                plugins: {
                    datalabels: { display: false },
                    title: {
                        display: true,
                        text: title,
                        font: { size: 18 },
                        color: "white",
                    },
                    legend: {
                        display: true,
                        labels: {
                            color: "white",
                            font: { size: 12 },
                            filter: (item: { text?: string }) =>
                                !item.text?.endsWith(" "),
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: "white",
                            font: { size: 12 },
                        },
                        grid: { display: false },
                        stacked: true,
                    },
                    y: {
                        ticks: {
                            color: "white",
                            font: { size: 12 },
                            stepSize: 5,
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.2)",
                        },
                        beginAtZero: true,
                        stacked: true,
                        title: {
                            display: true,
                            text: "Tokens",
                            color: "white",
                            font: { size: 14 },
                        },
                    },
                },
                layout: {
                    padding: {
                        left: 20,
                        right: 20,
                        bottom: 10,
                        top: 20,
                    },
                },
                responsive: true,
                maintainAspectRatio: false,
            },
        });

        return chart;
    }
}
