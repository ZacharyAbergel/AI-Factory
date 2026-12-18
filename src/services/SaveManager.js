/**
 * Handles saving and loading player progress
 */
export default class SaveManager {
	constructor() {
		this.saveKey = "ai-factory-save";
	}

	/**
	 * Saves the current game progress
	 * @param {GameSave} data Game progress to save
	 * @returns {boolean} If the save was a success
	 */
	save(data) {
		try {
			localStorage.setItem(this.saveKey, JSON.stringify(data));

			return true;
		} catch (error) {
			console.warn("Could not save game progress:", error);
			return false;
		}
	}

	/**
	 * Load a previous games progress
	 * @returns {GameSave | null} Saved data, or null.
	 */
	load() {
		try {
			const saved = localStorage.getItem(this.saveKey);

			//Couldn't find an existing save
			if (saved === null) {
				return null;
			}

			/** @type {unknown} */
			const data = JSON.parse(saved);

			if (
				typeof data !== "object" ||
				data === null ||
				!("version" in data) ||
				data.version !== 1 ||
				!("tokens" in data) ||
				typeof data.tokens !== "number" ||
				!Number.isFinite(data.tokens) ||
				data.tokens < 0 ||
				!("upgrades" in data) ||
				!Array.isArray(data.upgrades) ||
				!("buildings" in data) ||
				!Array.isArray(data.buildings)
			) {
				console.warn("Invalid or unsupported save data.");
				return null;
			}

			return /** @type {GameSave} */ (data);
		} catch (error) {
			console.warn("Could not save game progress:", error);
			return null;
		}
	}

	clear() {
		try {
			localStorage.removeItem(this.saveKey);
		} catch (error) {
			console.warn("Could not delete save:", error);
		}
	}
}
