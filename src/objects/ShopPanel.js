import { FontName, ImageName } from "@src/enums.js";

const top = [ImageName.Panel46, ImageName.Panel47, ImageName.Panel48];
const middle = [ImageName.Panel55, ImageName.Panel56, ImageName.Panel55];
const bottom = [ImageName.Panel64, ImageName.Panel65, ImageName.Panel66];

/** A stationary six-by-eight tiled window around a scrollable shop. */
export default class ShopPanel {
	y = 125;
	width = 175;
	height = 200;

	/**
	 * @param {number} x Left edge of the content.
	 * @param {string} title Shop heading.
	 */
	constructor(x, title) {
		this.x = x;
		this.title = title;
	}

	/**
	 * @param {number} x Pointer x.
	 * @param {number} y Pointer y.
	 * @returns {boolean} Whether a visible shop item can receive input.
	 */
	contains(x, y) {
		return (
			x >= this.x &&
			x < this.x + this.width &&
			y >= this.y &&
			y < this.y + this.height
		);
	}

	/**
	 * @param {CanvasRenderingContext2D} context Gameplay context.
	 * @param {GameServices["images"]} images Loaded frame tiles.
	 * @param {number} scroll Current scroll offset.
	 * @param {number} maxScroll Maximum scroll offset.
	 */
	render(context, images, scroll, maxScroll) {
		context.save();
		context.translate(this.x - 8, 78);
		ShopPanel.renderFrame(context, images, 6, 8);
		context.fillStyle = "#11172f";
		context.fillRect(8, 47, this.width, this.height);
		context.fillStyle = "#74eafb";
		context.fillRect(8, 45, this.width, 2);
		context.textAlign = "center";
		context.font = `bold 16px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#10132a";
		context.fillText(this.title, 96, 37);
		context.fillStyle = "#d1faff";
		context.fillText(this.title, 96, 35);
		if (maxScroll > 0) {
			const thumb = Math.round(
				(this.height * this.height) / (this.height + maxScroll),
			);
			context.fillStyle = "#79dcff";
			context.fillRect(
				185,
				47 + Math.round(((this.height - thumb) * scroll) / maxScroll),
				2,
				thumb,
			);
		}
		context.restore();
	}

	/**
	 * Tile a CraftPix frame at the current origin, keeping the corners intact.
	 * @param {CanvasRenderingContext2D} context Translated drawing context.
	 * @param {GameServices["images"]} images Loaded frame tiles.
	 * @param {number} columns Width in tiles.
	 * @param {number} rows Height in tiles.
	 * @returns {void}
	 */
	static renderFrame(context, images, columns, rows) {
		for (let row = 0; row < rows; row++) {
			const tiles = row === 0 ? top : row === rows - 1 ? bottom : middle;
			for (let col = 0; col < columns; col++) {
				// Mirror the left rail on the right edge.
				if (tiles === middle && col === columns - 1) {
					context.save();
					context.translate(columns * 32, 0);
					context.scale(-1, 1);
					images.render(ImageName.Panel55, 0, row * 32);
					context.restore();
				} else {
					images.render(
						tiles[col === 0 ? 0 : col === columns - 1 ? 2 : 1],
						col * 32,
						row * 32,
					);
				}
			}
		}
	}

	/** @param {CanvasRenderingContext2D} context Saved context for the item list. */
	clip(context) {
		context.beginPath();
		context.rect(this.x, this.y, this.width, this.height);
		context.clip();
	}
}
