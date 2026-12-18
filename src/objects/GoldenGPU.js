import { FontName, ImageName } from "@src/enums.js";

const MIN_DELAY = 45;
const MAX_DELAY = 90;
const VISIBLE_TIME = 10;
const EFFECT_TIME = 20;
const MULTIPLIER = 2;
const WINDFALL_SECONDS = 5;
const SIZE = 48;
const icon = { iconFamily: "gpu", iconTier: 5 };

/** @typedef {import("./Building.js").default} Building */
/** @typedef {import("./ShopIcons.js").default} ShopIcons */
/** @typedef {import("./PopupManager.js").default} PopupManager */

/** One countdown shared by the waiting, clickable and boosted phases. */
export default class GoldenGPU {
	remaining = 0;
	/** @type {{x:number, y:number} | null} */
	position = null;
	/** @type {{name:string, building:Building | null} | null} */
	effect = null;

	/** Start a new wait after loading, Rebirth or a finished event. */
	reset() {
		this.position = null;
		this.effect = null;
		this.remaining = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY);
	}

	/** @param {number} dt Active gameplay seconds. */
	update(dt) {
		this.remaining -= dt;
		if (this.remaining > 0) return;
		if (this.position || this.effect) {
			this.reset();
			return;
		}

		// Keep the entire chip between the shops, below the rates and above AI CORE.
		this.position = {
			x: 216 + Math.floor(Math.random() * (424 - 216 - SIZE + 1)),
			y: 96 + Math.floor(Math.random() * (252 - 96 - SIZE + 1)),
		};
		this.remaining = VISIBLE_TIME;
	}

	/**
	 * @param {number} x Logical pointer x.
	 * @param {number} y Logical pointer y.
	 * @returns {boolean} Whether the pointer is over the visible chip.
	 */
	contains(x, y) {
		const p = this.position;
		return (
			p !== null && x >= p.x && x < p.x + SIZE && y >= p.y && y < p.y + SIZE
		);
	}

	/**
	 * @param {string} [buildingId] Omit for manual clicks.
	 * @returns {number} Temporary factor for this source.
	 */
	multiplier(buildingId) {
		if (!this.effect) return 1;
		const target = this.effect.building;
		return !target || target.id === buildingId ? MULTIPLIER : 1;
	}

	/**
	 * Consume a visible chip and queue its notice before any earned milestones.
	 * @param {Building[]} buildings Factory buildings.
	 * @param {number} rate Current tokens per second.
	 * @param {PopupManager} popups Gameplay notification queue.
	 * @returns {number} Instant tokens to credit through the normal earnings path.
	 */
	collect(buildings, rate, popups) {
		if (!this.position) return 0;
		this.position = null;
		const roll = Math.floor(Math.random() * 3);
		let tokens = 0;
		let message;
		if (roll === 1) {
			tokens = rate > 0 ? rate * WINDFALL_SECONDS : 100;
			message = `Investor Funding: +${tokens.toLocaleString("en-US")} tokens!`;
			this.reset();
		} else {
			const owned = buildings.filter((building) => building.quantity > 0);
			const building =
				roll === 2 && owned.length
					? owned[Math.floor(Math.random() * owned.length)]
					: null;
			const name = building ? "Building Overclock" : "Production Frenzy";
			this.effect = { name, building };
			this.remaining = EFFECT_TIME;
			message = `${building?.name ?? name}: x${MULTIPLIER} for ${EFFECT_TIME}s!`;
		}
		popups.notify({
			heading: "GOLDEN GPU!",
			message,
			icon: ImageName.AtomIcon,
		});
		return tokens;
	}

	/**
	 * Draw a glowing chip around the cached gold GPU upgrade sprite.
	 * @param {CanvasRenderingContext2D} context Gameplay context.
	 * @param {ShopIcons} icons Shared tinted sprites.
	 */
	render(context, icons) {
		if (!this.position) return;
		const { x, y } = this.position;
		context.save();
		context.translate(x, y);
		context.fillStyle = "#ffcf4e";
		context.shadowColor = "#ffae00";
		context.shadowBlur = 18 + 6 * Math.sin(this.remaining * 5);
		context.fillRect(4, 4, 40, 40);
		context.shadowBlur = 0;
		for (let pin = 9; pin < 40; pin += 7) {
			context.fillRect(pin, 0, 3, SIZE);
			context.fillRect(0, pin, SIZE, 3);
		}
		context.fillStyle = "#291833";
		context.fillRect(6, 6, 36, 36);
		icons.render(context, icon, 0, 0, SIZE);
		context.restore();
	}

	/**
	 * Draw the active bonus above the upgrade shop.
	 * @param {CanvasRenderingContext2D} context Gameplay context.
	 * @param {PopupManager} popups Shared CraftPix frame renderer.
	 */
	renderBonus(context, popups) {
		if (!this.effect) return;
		const { name, building } = this.effect;
		context.save();
		popups.frame(context, 12, 8, 176, 64, 16);
		context.fillStyle = "#ffcf4e";
		context.fillRect(16, 12, 168, 2);
		context.font = `bold 12px ${FontName.Boldpixels}, monospace`;
		context.fillText(
			`${name.toUpperCase()} x${MULTIPLIER}`,
			100,
			building ? 29 : 35,
			158,
		);
		context.font = `11px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#ecf7ff";
		if (building) context.fillText(building.name, 100, 44, 158);
		context.fillStyle = "#83f6bf";
		context.fillText(
			`${Math.ceil(this.remaining)}s remaining`,
			100,
			building ? 59 : 53,
		);
		context.restore();
	}
}
