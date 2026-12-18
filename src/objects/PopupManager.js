import Input from "@lib/Input.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@src/config.js";
import { FontName } from "@src/enums.js";
import ShopPanel from "@src/objects/ShopPanel.js";

const duration = 3.5;
const center = CANVAS_WIDTH / 4;
const dialog = {
	x: center - 192,
	y: CANVAS_HEIGHT / 4 - 144,
	width: 384,
	height: 288,
};
const buttons = [
	{ label: "CANCEL", x: dialog.x + 32, colour: "#c4d2fa" },
	{ label: "CONFIRM", x: dialog.x + 206, colour: "#6be5f5" },
];
const buttonY = dialog.y + 231;
const buttonWidth = 146;
const buttonHeight = 34;

/** @typedef {{heading:string, message:string, icon?:string}} Notice */
/** @typedef {{heading:string, lines:string[], preview:string[], question:string, confirm:()=>void}} Decision */

/** Display one timed notice at a time. A decision temporarily takes priority. */
export default class PopupManager {
	/** @type {Notice[]} */
	queue = [];
	elapsed = 0;
	/** @type {Decision | null} */
	confirmation = null;

	/** @param {GameServices} game Shared image and input services. */
	constructor(game) {
		this.game = game;
	}

	/**
	 * @param {Notice} notice Short message and optional registered image name.
	 * @returns {void}
	 */
	notify(notice) {
		this.queue.push(notice);
	}

	/**
	 * @param {Decision} decision Description, preview and action to confirm.
	 * @returns {void}
	 */
	ask(decision) {
		if (!this.confirmation) this.confirmation = decision;
	}

	/** @returns {number} Index of the hovered button, or -1 outside both. */
	hoveredButton() {
		const mouse = this.game.input.getMousePosition();
		const x = mouse.x / 2;
		const y = mouse.y / 2;
		if (y < buttonY || y >= buttonY + buttonHeight) return -1;
		return buttons.findIndex(
			(button) => x >= button.x && x < button.x + buttonWidth,
		);
	}

	/**
	 * @param {number} dt Elapsed seconds.
	 * @returns {boolean} Whether this frame belongs exclusively to the dialog.
	 */
	update(dt) {
		if (this.confirmation) {
			const { input } = this.game;
			// Consume keyboard presses so Enter cannot end the session on dismissal.
			input.isAnyKeyPressed();
			if (input.isMouseButtonPressed(Input.MOUSE.LEFT)) {
				const index = this.hoveredButton();
				if (index >= 0) {
					const decision = this.confirmation;
					this.confirmation = null;
					if (buttons[index].label === "CONFIRM") decision.confirm();
				}
			}
			return true;
		}

		if (this.queue.length) {
			this.elapsed += dt;
			if (this.elapsed >= duration) {
				this.queue.shift();
				this.elapsed = 0;
			}
		}
		return false;
	}

	/**
	 * Draw a tiled window with a recessed interior.
	 * @param {CanvasRenderingContext2D} context Gameplay context.
	 * @param {number} x Left edge.
	 * @param {number} y Top edge.
	 * @param {number} width Window width.
	 * @param {number} height Window height.
	 * @param {number} tile Tile size in gameplay pixels.
	 * @returns {void}
	 */
	frame(context, x, y, width, height, tile) {
		context.save();
		context.translate(x, y);
		context.scale(tile / 32, tile / 32);
		ShopPanel.renderFrame(
			context,
			this.game.images,
			width / tile,
			height / tile,
		);
		context.restore();
		const inset = tile / 4;
		context.fillStyle = "#11172f";
		context.fillRect(
			x + inset,
			y + inset,
			width - 2 * inset,
			height - 2 * inset,
		);
		context.fillStyle = "#74eafb";
		context.fillRect(x + inset, y + inset, width - 2 * inset, 2);
	}

	/**
	 * @param {CanvasRenderingContext2D} context Gameplay context.
	 * @param {Notice} notice First queued event.
	 * @returns {void}
	 */
	renderNotice(context, notice) {
		context.globalAlpha = Math.min(1, (duration - this.elapsed) / 0.35);
		this.frame(context, center - 120, 0, 240, 48, 16);
		const x = notice.icon ? center + 16 : center;
		if (notice.icon) this.game.images.render(notice.icon, center - 111, 8);
		context.font = `bold 13px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#ffcf58";
		context.fillText(notice.heading, x, 21, 190);
		context.font = `11px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#ecf7ff";
		context.fillText(notice.message, x, 36, 190);
	}

	/**
	 * @param {CanvasRenderingContext2D} context Gameplay context.
	 * @param {Decision} decision Active dialog.
	 * @returns {void}
	 */
	renderDecision(context, decision) {
		context.fillStyle = "#030616b8";
		context.fillRect(0, 0, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
		this.frame(context, dialog.x, dialog.y, dialog.width, dialog.height, 32);
		const y = dialog.y;
		context.font = `bold 20px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#a4faff";
		context.fillText(decision.heading, center, y + 37, 340);
		context.font = `12px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#e6ecff";
		for (const [i, line] of decision.lines.entries()) {
			context.fillText(line, center, y + 62 + i * 18, 342);
		}
		context.fillStyle = "#252d55";
		context.fillRect(dialog.x + 32, y + 129, 320, 52);
		context.fillStyle = "#83f6bf";
		context.font = `bold 13px ${FontName.Boldpixels}, monospace`;
		for (const [i, line] of decision.preview.entries()) {
			context.fillText(line, center, y + 150 + i * 19, 304);
		}
		context.fillStyle = "#ffcf58";
		context.fillText(decision.question, center, y + 211, 340);

		const hovered = this.hoveredButton();
		buttons.forEach((button, i) => {
			context.fillStyle = hovered === i ? "#ffffff" : button.colour;
			context.fillRect(button.x, buttonY, buttonWidth, buttonHeight);
			context.fillStyle = "#101732";
			context.fillText(button.label, button.x + buttonWidth / 2, buttonY + 22);
		});
	}

	/**
	 * @param {CanvasRenderingContext2D} context Scaled gameplay context.
	 * @returns {void}
	 */
	render(context) {
		context.save();
		context.textAlign = "center";
		if (this.confirmation) this.renderDecision(context, this.confirmation);
		else if (this.queue.length) this.renderNotice(context, this.queue[0]);
		context.restore();
	}
}
