import { ImageName } from "@src/enums.js";

export const iconFamilies = {
	gpu: ImageName.AtomIcon,
	clicks: ImageName.ClicksIcon,
	engineer: ImageName.ToolsIcon,
	server: ImageName.ServerIcon,
	research: ImageName.EyeIcon,
	global: ImageName.PowerIcon,
};

// JSON icon tiers start at one. Keep the original five colours first.
export const colours = [
	"#d3dceb",
	"#60a6ff",
	"#c387ff",
	"#45f5f8",
	"#ffcf4e",
	"#ff849e",
	"#78f0a3",
	"#ff9d52",
	"#f67bff",
	"#a4b3ff",
	"#c8fd65",
	"#fff5c2",
];

/** Reuse the same tinted skill artwork for upgrades and their buildings. */
export default class ShopIcons {
	/** @type {Map<string, HTMLCanvasElement>} */
	sprites = new Map();

	/** @param {GameServices["images"]} images Game image service. */
	constructor(images) {
		for (const [family, name] of Object.entries(iconFamilies)) {
			const image = images.get(name).image;
			void image.decode().then(() => {
				this.sprites.set(family, this.tint(image, "#8791a8"));
				colours.forEach((colour, index) => {
					this.sprites.set(`${family}-${index + 1}`, this.tint(image, colour));
				});
			});
		}
	}

	/**
	 * Keep the original sprite's transparency and replace its white pixels.
	 * @param {HTMLImageElement} image Skill sprite.
	 * @param {string} colour Tier colour.
	 * @returns {HTMLCanvasElement} Cached icon.
	 */
	tint(image, colour) {
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = 32;
		const context = canvas.getContext("2d");
		if (context) {
			context.drawImage(image, 0, 0);
			context.globalCompositeOperation = "source-in";
			context.fillStyle = colour;
			context.fillRect(0, 0, 32, 32);
		}
		return canvas;
	}

	/**
	 * @param {CanvasRenderingContext2D} context Gameplay context.
	 * @param {ShopIcon} item Icon family and tier from JSON.
	 * @param {number} x Left edge.
	 * @param {number} y Top edge.
	 * @param {number} size Icon size.
	 * @param {boolean} [owned] Show a purchased icon.
	 */
	render(context, item, x, y, size, owned = false) {
		const key = owned ? item.iconFamily : `${item.iconFamily}-${item.iconTier}`;
		const sprite = this.sprites.get(key);
		if (sprite) context.drawImage(sprite, x, y, size, size);
	}
}
