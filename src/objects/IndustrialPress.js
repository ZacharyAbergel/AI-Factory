import { Easing } from "@lib/Easing.js";
import { CANVAS_WIDTH } from "@src/config.js";
import { ImageName } from "@src/enums.js";

/** A fixed housing with a sliding two-piece arm and inward-facing head. */
export default class IndustrialPress {
	offset = 0;

	/** @type {TimerHandle | undefined} */
	task;

	/**
	 * @param {GameServices} game Shared images and delta-time timer.
	 * @param {"left" | "right"} side Edge supporting the press.
	 */
	constructor(game, side) {
		this.game = game;
		this.left = side === "left";
	}

	/** Start a fresh stroke from rest. */
	start() {
		this.stop();
		this.offset = 0;
		this.extend();
	}

	/** Cancel the current movement or delay when leaving the title. */
	stop() {
		this.task?.cancel();
	}

	/** Drive the head inward and hold it at full extension. */
	extend() {
		this.task = this.game.timer.tween(this, { offset: 96 }, 0.5, {
			easing: Easing.easeInOutQuad,
			callback: () => {
				this.task = this.game.timer.after(0.2, () => this.retract());
			},
		});
	}

	/** Return more slowly and pause before the next stroke. */
	retract() {
		this.task = this.game.timer.tween(this, { offset: 0 }, 0.7, {
			easing: Easing.easeInOutQuad,
			callback: () => {
				this.task = this.game.timer.after(0.5, () => this.extend());
			},
		});
	}

	/**
	 * Draw the arm behind the housing so its outer end stays concealed.
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {number} y Vertical centre of the press.
	 */
	render(context, y) {
		const { images } = this.game;
		const distance = 160 + Math.round(this.offset);
		const headX = this.left ? distance : CANVAS_WIDTH - distance - 128;
		const armX = this.left ? headX - 236 : headX + 108;
		const head = this.left ? ImageName.HeadLeft : ImageName.HeadRight;
		const housing = this.left ? ImageName.HousingRight : ImageName.HousingLeft;

		images.get(ImageName.ArmLeft).render(context, armX, y - 36, 128, 128);
		images
			.get(ImageName.ArmRight)
			.render(context, armX + 128, y - 36, 128, 128);
		images.get(head).render(context, headX, y - 128, 128, 256);
		images
			.get(housing)
			.render(context, this.left ? -12 : CANVAS_WIDTH - 180, y - 96, 192, 192);
	}
}
