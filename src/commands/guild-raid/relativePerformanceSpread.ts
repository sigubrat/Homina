import { logger } from "@/lib";
import { handleCommandError } from "@/lib/utils/errorUtils";
import {
    getCurrentSeason,
    MINIMUM_SEASON_THRESHOLD,
    STANDARD_FOOTER_TEXT,
} from "@/lib/configs/constants";
import { ChartService } from "@/lib/services/ChartService";
import { RaidAnalyticsService } from "@/lib/services/RaidAnalyticsService";
import {
    formatDelta,
    getTopClimbers,
    type SpreadStats,
} from "@/lib/utils/mathUtils";
import { isInvalidSeason } from "@/lib/utils/timeUtils";
import { Rarity } from "@/models/enums";
import {
    AttachmentBuilder,
    ChatInputCommandInteraction,
    EmbedBuilder,
    SlashCommandBuilder,
} from "discord.js";

export const cooldown = 5;

export const data = new SlashCommandBuilder()
    .setName("relative-performance-spread")
    .setDescription(
        "Relative performance by quarter of the guild, with the guild's spread and change since last season",
    )
    .addStringOption((option) =>
        option
            .setName("rarity")
            .setDescription("The rarity of the bosses to compare against")
            .setRequired(false)
            .addChoices(
                { name: "Legendary+", value: Rarity.LEGENDARY_PLUS },
                { name: "Mythic", value: Rarity.MYTHIC },
                { name: "Legendary", value: Rarity.LEGENDARY },
                { name: "Epic", value: Rarity.EPIC },
                { name: "Rare", value: Rarity.RARE },
                { name: "Uncommon", value: Rarity.UNCOMMON },
                { name: "Common", value: Rarity.COMMON },
            ),
    )
    .addNumberOption((option) =>
        option
            .setName("season")
            .setDescription("The season number (defaults to current season)")
            .setRequired(false)
            .setMinValue(MINIMUM_SEASON_THRESHOLD),
    )
    .addStringOption((option) =>
        option
            .setName("seasons")
            .setDescription(
                "Number of seasons to include (looks back from selected season, default 1)",
            )
            .setRequired(false)
            .addChoices(
                { name: "1", value: "1" },
                { name: "2", value: "2" },
                { name: "3", value: "3" },
                { name: "4", value: "4" },
                { name: "5", value: "5" },
            ),
    );

export interface RelativePerformanceSpreadOptions {
    rarity?: string;
}

function formatSpreadField(
    stats: SpreadStats,
    previousStats: SpreadStats | null,
    previousLabel: string,
): string {
    if (stats.ratio === null) {
        return "Not enough players to measure the spread";
    }

    let line = `**${stats.ratio.toFixed(1)}×**`;
    if (previousStats?.ratio != null) {
        const change = stats.ratio - previousStats.ratio;
        if (Math.abs(change) < 0.05) {
            line += ` ● unchanged vs ${previousLabel}`;
        } else if (change < 0) {
            line += ` ▼ ${Math.abs(change).toFixed(1)} vs ${previousLabel} (gap closing)`;
        } else {
            line += ` ▲ ${change.toFixed(1)} vs ${previousLabel} (gap widening)`;
        }
    }
    return `${line}\nMedian member: ${formatDelta(stats.median)}`;
}

type SpreadMessage = { embeds: EmbedBuilder[]; files: AttachmentBuilder[] };

/**
 * Builds the chart and embed for a season window, or returns null when the
 * guild has no data for it. Shared by the slash command and the scheduler.
 */
async function buildRelativePerformanceSpreadMessage(
    ownerUserId: string,
    season: number,
    seasonCount: number,
    rarity: Rarity | undefined,
    isCurrentSeason: boolean,
): Promise<SpreadMessage | null> {
    const service = new RaidAnalyticsService();
    const { current, currentStats, previous, previousStats } =
        await service.getRelativePerformanceSpread(
            ownerUserId,
            season,
            rarity,
            seasonCount,
        );

    if (Object.keys(current).length === 0) return null;

    const earliestSeason = season - seasonCount + 1;
    const rarityDisplay = rarity ?? "All Rarities";
    const rarityFileSafe = rarityDisplay.replace(/\s+/g, "-");
    const seasonDisplay =
        seasonCount > 1
            ? `Seasons ${earliestSeason}–${season}`
            : isCurrentSeason
              ? `Season ${season} (current season)`
              : `Season ${season}`;
    const previousLabel =
        seasonCount > 1
            ? `S${earliestSeason - seasonCount}–${earliestSeason - 1}`
            : `S${season - 1}`;
    const fileSeasonLabel =
        seasonCount > 1 ? `${earliestSeason}-${season}` : `${season}`;
    const fileName = `relative-performance-spread-${fileSeasonLabel}-${rarityFileSafe}.png`;

    const chartBuffer =
        await new ChartService().createRelativePerformanceSpreadChart(
            current,
            currentStats,
            `Relative Performance - ${seasonDisplay} (${rarityDisplay})`,
        );
    const attachment = new AttachmentBuilder(chartBuffer, { name: fileName });

    const top3 = Object.entries(current)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(
            ([name, value], i) =>
                `${["🥇", "🥈", "🥉"][i]} **${name}**: ${formatDelta(value)}`,
        )
        .join("\n");

    const climbers = previous
        ? getTopClimbers(current, previous, 3)
              .map(
                  ({ name, change }) =>
                      `📈 **${name}**: +${change.toFixed(1)} pts`,
              )
              .join("\n") || "No one climbed this time"
        : `No data for ${previousLabel}`;

    const embed = new EmbedBuilder()
        .setColor("#0099ff")
        .setTitle(`Relative Performance — ${seasonDisplay} (${rarityDisplay})`)
        .setDescription(
            "Each member's damage per token vs the guild average for each boss, weighted by tokens used. " +
                "Bars are coloured by quarter of the guild, and the purple band behind them marks the middle 50% of members." +
                (seasonCount > 1
                    ? ` Data is pooled across ${seasonCount} seasons.`
                    : "") +
                "\n\n" +
                "**Guild spread** is how many times harder the top quarter hits than the bottom quarter " +
                "(75th ÷ 25th percentile). Lower means a more even guild.",
        )
        .setFields(
            { name: "Top performers", value: top3, inline: true },
            { name: "Biggest climbers", value: climbers, inline: true },
            {
                name: "Guild spread",
                value: formatSpreadField(
                    currentStats,
                    previousStats,
                    previousLabel,
                ),
                inline: true,
            },
        )
        .setImage(`attachment://${fileName}`)
        .setTimestamp()
        .setFooter({
            text: `Inspired by TheTimmyMan's TacticusAnalytics\n${STANDARD_FOOTER_TEXT}`,
        });

    return { embeds: [embed], files: [attachment] };
}

export async function renderRelativePerformanceSpreadMessage(
    ownerUserId: string,
    options: RelativePerformanceSpreadOptions = {},
): Promise<{ embeds: EmbedBuilder[]; files?: AttachmentBuilder[] }> {
    const message = await buildRelativePerformanceSpreadMessage(
        ownerUserId,
        getCurrentSeason(),
        1,
        (options.rarity as Rarity) ?? undefined,
        true,
    );

    return (
        message ?? {
            embeds: [
                new EmbedBuilder()
                    .setColor(0xff0000)
                    .setDescription(
                        "No data found for the current season and rarity.",
                    ),
            ],
        }
    );
}

export async function execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();

    const rarity = interaction.options.getString("rarity", false);
    const providedSeason = interaction.options.getNumber("season");
    const season = providedSeason ?? getCurrentSeason();
    const seasonCount = Number(interaction.options.getString("seasons") ?? "1");

    logger.info(
        `${interaction.user.username} attempting to use /relative-performance-spread ${season} ${rarity} seasons=${seasonCount}`,
    );

    if (providedSeason !== null && isInvalidSeason(providedSeason)) {
        await interaction.editReply({
            content: `Please provide a valid season number greater than or equal to ${MINIMUM_SEASON_THRESHOLD}. The current season is ${getCurrentSeason()}`,
        });
        return;
    }

    const earliestSeason = season - seasonCount + 1;
    if (isInvalidSeason(earliestSeason)) {
        await interaction.editReply({
            content: `The selected range would include season ${earliestSeason}, which is below the minimum (${MINIMUM_SEASON_THRESHOLD}). Please reduce the number of seasons or pick a later season.`,
        });
        return;
    }

    try {
        const message = await buildRelativePerformanceSpreadMessage(
            interaction.user.id,
            season,
            seasonCount,
            (rarity as Rarity) ?? undefined,
            providedSeason === null,
        );

        if (!message) {
            await interaction.editReply({
                content:
                    "No data found for the specified season and rarity. Ensure you are registered and have the correct permissions.",
            });
            return;
        }

        await interaction.editReply(message);

        logger.info(
            `${interaction.user.username} successfully used /relative-performance-spread ${season} ${rarity}`,
        );
    } catch (error) {
        await handleCommandError(interaction, error);
    }
}
