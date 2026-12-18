import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@src/config.js";
import { FontName, ImageName, StateName } from "@src/enums.js";
import IndustrialPress from "@src/objects/IndustrialPress.js";

/**
 * Shows the title until the player starts the game or opens the instructions.
 * @extends {State<unknown>}
 */
export default class TitleScreenState extends State {
	leftPress = new IndustrialPress(this.game, "left");
	rightPress = new IndustrialPress(this.game, "right");

	/** @param {unknown} props Transition data. */
	enter(props) {
		super.enter(props);
		this.leftPress.start();
		this.rightPress.start();
	}

	/** Stop both presses before switching screens. */
	exit() {
		this.leftPress.stop();
		this.rightPress.stop();
		super.exit();
	}

	/** @param {number} _dt Elapsed seconds. */
	update(_dt) {
		const { input, stateMachine } = this.game;

		if (input.isKeyPressed(Input.KEYS.ENTER)) {
			stateMachine.change(StateName.Play);
		} else if (input.isKeyPressed(Input.KEYS.I)) {
			stateMachine.change(StateName.Instructions);
		}
	}

	/** @param {CanvasRenderingContext2D} context Rendering context. */
	render(context) {
		const x = CANVAS_WIDTH / 2;
		const y = CANVAS_HEIGHT / 3;
		context.save();
		context.imageSmoothingEnabled = false;
		this.renderBackground(context);
		this.leftPress.render(context, y);
		this.rightPress.render(context, y);

		context.textAlign = "center";
		context.textBaseline = "middle";
		context.font = `bold 112px ${FontName.Boldpixels}, monospace`;
		// Keep the title inside the gap even with a wider fallback font.
		context.fillStyle = "#693ba6";
		context.fillText("AI Factory", x, y + 8, 600);
		context.fillStyle = "#a4faff";
		context.fillText("AI Factory", x, y, 600);

		this.renderOption(context, "ENTER", "Play", 452);
		this.renderOption(context, "I", "Instructions", 540);
		context.restore();
	}

	/** @param {CanvasRenderingContext2D} context Rendering context. */
	renderBackground(context) {
		const { images } = this.game;
		context.fillStyle = "#090d20";
		context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
		context.globalAlpha = 0.45;
		images.get(ImageName.CableBlue).render(context, 36, -8, 128, 256);
		images.get(ImageName.CableRed).render(context, 0, 248, 192, 384);
		context.save();
		context.translate(CANVAS_WIDTH, 0);
		context.scale(-1, 1);
		images.get(ImageName.CableRed).render(context, 36, -8, 128, 256);
		images.get(ImageName.CableBlue).render(context, 0, 248, 192, 384);
		context.restore();
		context.globalAlpha = 1;
	}

	/**
	 * Draw a keyboard shortcut beside its action.
	 * @param {CanvasRenderingContext2D} context Rendering context.
	 * @param {string} key Shortcut label.
	 * @param {string} action Menu option.
	 * @param {number} y Centre of the row.
	 */
	renderOption(context, key, action, y) {
		const x = CANVAS_WIDTH / 2 - 188;
		context.fillStyle = "#22264b";
		context.fillRect(x, y - 32, 376, 64);
		context.fillStyle = "#6be5f5";
		context.fillRect(x, y - 32, 108, 64);
		context.fillStyle = "#101732";
		context.font = `bold 24px ${FontName.Boldpixels}, monospace`;
		context.fillText(key, x + 54, y, 96);
		context.fillStyle = "#eef2ff";
		context.font = `bold 30px ${FontName.Boldpixels}, monospace`;
		context.fillText(action, x + 242, y, 244);
	}
}
