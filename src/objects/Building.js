import Purchasable from "./Purchasable.js";

/**
 * A building that generates tokens automatically.
 *
 * @extends Purchasable
 */
export default class Building extends Purchasable {
	/** @param {BuildingDefinition} definition Validated shop entry. */
	constructor(definition) {
		super(definition.name, definition.cost);
		this.id = definition.id;
		this.iconFamily = definition.iconFamily;
		this.iconTier = definition.iconTier;
		this.initialCost = definition.cost;
		this.productionRate = definition.productionRate;
		this.quantity = 0;
		this.cost = this.initialCost;
		this.costMultiplier = definition.costMultiplier;
	}

	/**
	 * Purchases another building.
	 *
	 * @param {number} tokens Current token balance.
	 * @returns {number | null} Remaining tokens, or null if unaffordable.
	 */
	purchase(tokens) {
		const remainingTokens = super.purchase(tokens);

		if (remainingTokens === null) {
			return null;
		}

		this.quantity++;

		this.cost = Math.ceil(this.cost * this.costMultiplier);

		return remainingTokens;
	}

	/**
	 * Calculates the total production of this building.
	 *
	 * @returns {number}
	 */
	getProduction() {
		return this.quantity * this.productionRate;
	}

	/** Restore the initial price and quantity on Rebirth. */
	reset() {
		this.quantity = 0;
		this.cost = this.initialCost;
	}
}
