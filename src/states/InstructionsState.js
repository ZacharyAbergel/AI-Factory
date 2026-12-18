import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@src/config.js";
import { FontName, StateName } from "@src/enums.js";
import { instructions } from "@src/instructions.js";
import ShopPanel from "@src/objects/ShopPanel.js";

const panel = { width: 1152, height: 640 };
const left = (CANVAS_WIDTH - panel.width) / 2;
const top = (CANVAS_HEIGHT - panel.height) / 2;
const content = {
	x: left + 52,
	y: top + 104,
	width: panel.width - 120,
	height: 432,
};
const back = {
	x: CANVAS_WIDTH / 2 - 112,
	y: top + 556,
	width: 224,
	height: 54,
};
const bodyFont = `22px ${FontName.Boldpixels}, monospace`;
const headingFont = `bold 28px ${FontName.Boldpixels}, monospace`;

/**
 * Scrollable factory manual with a fixed heading and Back button.
 * @extends {State<unknown>}
 */
export default class InstructionsState extends State {
	scroll = 0;
	maxScroll = 0;
	fontLoaded = false;

	/** @type {{text:string, x:number, y:number, font:string, colour:string}[]} */
	lines = [];

	/**
	 * @param {unknown} props State transition data.
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);
		this.scroll = 0;
		this.game.input.canvas.addEventListener("wheel", this.onWheel, {
			passive: false,
		});
	}

	/** Remove the manual's wheel listener before returning to the title. */
	exit() {
		this.game.input.canvas.removeEventListener("wheel", this.onWheel);
		super.exit();
	}

	/**
	 * @param {WheelEvent} event Wheel input in browser coordinates.
	 * @returns {void}
	 */
	onWheel = (event) => {
		const rect = this.game.input.canvas.getBoundingClientRect();
		const x = ((event.clientX - rect.left) * CANVAS_WIDTH) / rect.width;
		const y = ((event.clientY - rect.top) * CANVAS_HEIGHT) / rect.height;
		if (
			x < left ||
			x >= left + panel.width ||
			y < top ||
			y >= top + panel.height
		)
			return;
		event.preventDefault();
		const unit =
			event.deltaMode === 1 ? 30 : event.deltaMode === 2 ? content.height : 1;
		this.scroll = Math.max(
			0,
			Math.min(this.maxScroll, this.scroll + event.deltaY * unit),
		);
	};

	/** @returns {boolean} Whether the pointer is over Back. */
	overBack() {
		const { x, y } = this.game.input.getMousePosition();
		return (
			x >= back.x &&
			x < back.x + back.width &&
			y >= back.y &&
			y < back.y + back.height
		);
	}

	/**
	 * @param {number} _dt Elapsed seconds.
	 * @returns {void}
	 */
	update(_dt) {
		const { input, stateMachine } = this.game;
		const clicked = input.isMouseButtonPressed(Input.MOUSE.LEFT);
		if (input.isKeyPressed(Input.KEYS.ESCAPE) || (clicked && this.overBack())) {
			stateMachine.change(StateName.TitleScreen);
		}
	}

	/**
	 * Measure once per font, keeping wrapped lines aligned under the point text.
	 * @param {CanvasRenderingContext2D} context Text measurement context.
	 * @returns {void}
	 */
	layout(context) {
		this.lines = [];
		let y = 26;
		for (const section of instructions) {
			this.lines.push({
				text: `• ${section.title}`,
				x: 0,
				y,
				font: headingFont,
				colour: "#82f4ff",
			});
			y += 36;
			context.font = bodyFont;
			for (const point of section.points) {
				this.lines.push({
					text: "-",
					x: 32,
					y,
					font: bodyFont,
					colour: "#84aafa",
				});
				const split = point.indexOf(":");
				let x = 58;
				if (split >= 0) {
					const key = point.slice(0, split + 1);
					this.lines.push({
						text: key,
						x,
						y,
						font: bodyFont,
						colour: "#ffcf58",
					});
					x += context.measureText(`${key} `).width;
				}
				let line = "";
				for (const word of point
					.slice(split + 1)
					.trim()
					.split(" ")) {
					const next = line ? `${line} ${word}` : word;
					if (context.measureText(next).width > content.width - x) {
						this.lines.push({
							text: line,
							x,
							y,
							font: bodyFont,
							colour: "#e6ecff",
						});
						y += 30;
						x = 58;
						line = word;
					} else line = next;
				}
				this.lines.push({
					text: line,
					x,
					y,
					font: bodyFont,
					colour: "#e6ecff",
				});
				y += 36;
			}
			y += 22;
		}
		// Leave 12 pixels below the last baseline, omitting the trailing section gap.
		this.maxScroll = Math.max(0, y - 36 - 22 + 12 - content.height);
		this.scroll = Math.min(this.scroll, this.maxScroll);
	}

	/**
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	render(context) {
		context.save();
		context.imageSmoothingEnabled = false;
		context.fillStyle = "#090d20";
		context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
		context.save();
		context.translate(left, top);
		context.scale(2, 2);
		ShopPanel.renderFrame(
			context,
			this.game.images,
			panel.width / 64,
			panel.height / 64,
		);
		context.restore();
		context.fillStyle = "#11172f";
		context.fillRect(left + 18, top + 90, panel.width - 36, panel.height - 110);
		context.fillStyle = "#74eafb";
		context.fillRect(left + 18, top + 86, panel.width - 36, 4);
		context.textAlign = "center";
		context.font = `bold 46px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#171632";
		context.fillText("INSTRUCTIONS", CANVAS_WIDTH / 2, top + 69);
		context.fillStyle = "#c5fcff";
		context.fillText("INSTRUCTIONS", CANVAS_WIDTH / 2, top + 65);

		this.renderContent(context);
		context.fillStyle = this.overBack() ? "#b7fbff" : "#6be5f5";
		context.fillRect(back.x, back.y, back.width, back.height);
		context.font = `bold 25px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#101732";
		context.fillText("Back  [Esc]", CANVAS_WIDTH / 2, back.y + 35);
		context.restore();
	}

	/**
	 * Clip only the list and draw a scroll indicator beside it.
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @returns {void}
	 */
	renderContent(context) {
		const loaded =
			this.game.fonts.get(FontName.Boldpixels)?.status === "loaded";
		if (!this.lines.length || loaded !== this.fontLoaded) {
			this.fontLoaded = loaded;
			this.layout(context);
		}
		context.save();
		context.translate(content.x, content.y);
		context.textAlign = "left";
		context.beginPath();
		context.rect(0, 0, content.width, content.height);
		context.clip();
		for (const line of this.lines) {
			const y = line.y - Math.round(this.scroll);
			if (y < -10 || y > content.height + 30) continue;
			context.fillStyle = line.colour;
			context.font = line.font;
			context.fillText(line.text, line.x, y);
		}
		context.restore();
		if (this.maxScroll > 0) {
			const x = content.x + content.width + 22;
			const height = Math.round(
				content.height ** 2 / (this.maxScroll + content.height),
			);
			const offset = Math.round(
				((content.height - height) * this.scroll) / this.maxScroll,
			);
			context.fillStyle = "#323b62";
			context.fillRect(x, content.y, 6, content.height);
			context.fillStyle = "#74eafb";
			context.fillRect(x, content.y + offset, 6, height);
		}
	}
}
