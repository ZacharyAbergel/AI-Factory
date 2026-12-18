/**
 * Base class for items that can be purchased, like a building or an upgrade.
 */
export default class Purchasable {
	/**
	 * @param {string} name Item name.
	 * @param {number} cost Item cost.
	 */
	constructor(name, cost) {
		this.name = name;
		this.cost = cost;
	}

	/**
	 * Checks if the player can afford the item.
	 *
	 * @param {number} tokens Current tokens.
	 * @returns {boolean}
	 */
	canAfford(tokens) {
		return tokens >= this.cost;
	}

	/**
	 * Purchases the item if the player has enough tokens.
	 *
	 * @param {number} tokens Current tokens to buy something building or upgrade.
	 * @returns {number | null} Remaining tokens, or null if unaffordable.
	 */
	purchase(tokens) {
		if (!this.canAfford(tokens)) {
			return null;
		}

		return tokens - this.cost;
	}
}
