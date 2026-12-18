import Purchasable from "./Purchasable.js";

/** One-time upgrade for clicking or building production. */
export default class Upgrade extends Purchasable {
	/** @param {UpgradeDefinition} definition Validated shop entry. */
	constructor(definition) {
		super(definition.name, definition.cost);
		this.id = definition.id;
		this.iconFamily = definition.iconFamily;
		this.iconTier = definition.iconTier;
		this.displayName = definition.displayName;
		this.category = definition.category;
		this.effect = definition.effect;
		this.amount = definition.amount;
		this.buildingName = definition.buildingName;
		this.purchased = false;
	}

	/**
	 * Buys an upgrade only once.
	 * @param {number} tokens Current token balance.
	 * @returns {number | null} Tokens remaining, or null if the purchase fails.
	 */
	purchase(tokens) {
		if (this.purchased) return null;
		const remaining = super.purchase(tokens);
		if (remaining !== null) this.purchased = true;
		return remaining;
	}

	/**
	 * Text shown when hovering over an upgrade.
	 * @returns {string} Upgrade effect description.
	 */
	getDescription() {
		if (this.effect === "clickAdd") return `+${this.amount} tokens per click`;
		if (this.effect === "clickMultiply")
			return `Click earnings x${this.amount}`;
		if (this.effect === "buildingMultiply")
			return `${this.buildingName} production x${this.amount}`;
		return `All building production x${this.amount}`;
	}
}
