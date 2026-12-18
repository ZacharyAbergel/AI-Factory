import { colours, iconFamilies } from "@src/objects/ShopIcons.js";
import buildings from "./buildings.json" with { type: "json" };
import upgrades from "./upgrades.json" with { type: "json" };

// The order here is the order of sections in the shop.
export const categories = [
	{ id: "clicking", title: "Clicking power", effect: "clickAdd" },
	{ id: "multipliers", title: "Click multipliers", effect: "clickMultiply" },
	{ id: "engineers", title: "Engineers", effect: "buildingMultiply" },
	{ id: "infrastructure", title: "Infrastructure", effect: "buildingMultiply" },
	{ id: "cloud", title: "Cloud & data centers", effect: "buildingMultiply" },
	{ id: "research", title: "Research & quantum", effect: "buildingMultiply" },
	{ id: "global", title: "Global production", effect: "allBuildingsMultiply" },
];

/**
 * Validate common fields before sorting or constructing any shop items.
 * Unique names keep the lookup for older saves unambiguous.
 * @param {ShopDefinition[]} items JSON rows.
 * @param {string} file Source filename.
 * @returns {void}
 */
function validateItems(items, file) {
	if (!Array.isArray(items) || !items.length)
		throw new Error(`${file}: expected a non-empty array`);
	const ids = new Set();
	const names = new Set();
	for (const [index, item] of items.entries()) {
		const label = `${file} row ${index + 1} (${item?.id ?? "missing id"})`;
		if (
			typeof item?.id !== "string" ||
			!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.id) ||
			ids.has(item.id)
		)
			throw new Error(`${label}: invalid or duplicate id`);
		if (
			typeof item.name !== "string" ||
			!item.name.trim() ||
			names.has(item.name)
		)
			throw new Error(`${label}: missing or duplicate name`);
		ids.add(item.id);
		names.add(item.name);
		if (!Number.isSafeInteger(item.cost) || item.cost <= 0)
			throw new Error(`${label}: invalid cost`);
		if (!Number.isSafeInteger(item.tier) || item.tier < 1)
			throw new Error(`${label}: invalid tier`);
		if (
			typeof item.iconFamily !== "string" ||
			!Object.hasOwn(iconFamilies, item.iconFamily) ||
			!Number.isInteger(item.iconTier) ||
			item.iconTier < 1 ||
			item.iconTier > colours.length
		)
			throw new Error(`${label}: invalid iconFamily or iconTier`);
	}
}

validateItems(buildings, "buildings.json");
validateItems(upgrades, "upgrades.json");

for (const building of buildings) {
	if (
		!Number.isFinite(building.productionRate) ||
		building.productionRate <= 0 ||
		!Number.isFinite(building.costMultiplier) ||
		building.costMultiplier <= 1
	)
		throw new Error(
			`buildings.json (${building.id}): invalid productionRate or costMultiplier`,
		);
}

for (const upgrade of upgrades) {
	const label = `upgrades.json (${upgrade.id})`;
	const category = categories.find((group) => group.id === upgrade.category);
	if (!category)
		throw new Error(`${label}: unknown category ${upgrade.category}`);
	if (category.effect !== upgrade.effect)
		throw new Error(
			`${label}: invalid effect ${upgrade.effect} for ${category.id}`,
		);
	if (typeof upgrade.displayName !== "string" || !upgrade.displayName.trim())
		throw new Error(`${label}: missing displayName`);
	if (
		!Number.isFinite(upgrade.amount) ||
		upgrade.amount <= (upgrade.effect === "clickAdd" ? 0 : 1)
	)
		throw new Error(`${label}: invalid amount`);
	if (upgrade.effect === "buildingMultiply") {
		if (!buildings.some((building) => building.name === upgrade.buildingName))
			throw new Error(`${label}: unknown buildingName ${upgrade.buildingName}`);
	} else if (upgrade.buildingName != null)
		throw new Error(`${label}: unexpected buildingName`);
}

export const buildingDefinitions = [...buildings].sort(
	(a, b) => a.tier - b.tier || a.cost - b.cost,
);
export const upgradeDefinitions = categories.flatMap((group) =>
	upgrades
		.filter((item) => item.category === group.id)
		.sort((a, b) => a.tier - b.tier || a.cost - b.cost),
);
