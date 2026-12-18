import Input from "@lib/Input.js";
import State from "@lib/State.js";
import { CANVAS_HEIGHT, CANVAS_WIDTH, DEBUG_TOGGLE_KEY } from "@src/config.js";
import {
	buildingDefinitions,
	categories,
	upgradeDefinitions,
} from "@src/data/shopData.js";
import { FontName, ImageName, SoundName, StateName } from "@src/enums.js";
import Building from "@src/objects/Building.js";
import GoldenGPU from "@src/objects/GoldenGPU.js";
import HalEye from "@src/objects/HalEye.js";
import PopupManager from "@src/objects/PopupManager.js";
import ShopIcons from "@src/objects/ShopIcons.js";
import ShopPanel from "@src/objects/ShopPanel.js";
import Upgrade from "@src/objects/Upgrade.js";
import SaveManager from "@src/services/SaveManager.js";

const milestones = [100, 1000, 10000];
const UPGRADE_STEP = 50;
const BUILDING_STEP = 66;

/** Main game with a click button and two scrollable shops.
 * @extends {State<unknown>}
 */
export default class PlayState extends State {
	eye = new HalEye();
	goldenGPU = new GoldenGPU();
	resuming = false;
	popups = new PopupManager(this.game);
	lifetimeTokens = 0;
	lifetimeIsLowerBound = false;
	icons = new ShopIcons(this.game.images);
	upgradePanel = new ShopPanel(20, "Upgrades");
	buildingPanel = new ShopPanel(445, "Buildings");

	/** @type {number} */
	tokens = 0;
	/** @type {number} */
	baseTokensPerClick = 1;
	/** @type {number} */
	rebirthLevel = 0;
	/** @type {number} */
	upgradeScroll = 0;
	/** @type {number} */
	buildingScroll = 0;
	/** @type {SaveManager} */
	saveManager = new SaveManager();
	/** @type {number} */
	saveTimer = 0;
	/** @type {(() => void) | null} */
	pageHideHandler = null;
	/** @type {(() => void) | null} */
	visibilityHandler = null;

	upgrades = upgradeDefinitions.map((item) => new Upgrade(item));
	buildings = buildingDefinitions.map((item) => new Building(item));
	upgradeSlots = this.layoutUpgrades();

	/** @type {((event: WheelEvent) => void) | null} */
	wheelHandler = null;

	/**
	 * Saves the players current progress
	 * @returns {void}
	 */
	saveProgress() {
		/** @type {GameSave} */
		const data = {
			version: 1,
			tokens: this.tokens,
			lifetimeTokens: this.lifetimeTokens,
			lifetimeIsLowerBound: this.lifetimeIsLowerBound,
			rebirthLevel: this.rebirthLevel,

			upgrades: this.upgrades.map((upgrade) => ({
				id: upgrade.id,
				name: upgrade.name,
				purchased: upgrade.purchased,
			})),

			buildings: this.buildings.map((building) => ({
				id: building.id,
				name: building.name,
				quantity: building.quantity,
				cost: building.cost,
			})),
		};

		this.saveManager.save(data);
	}

	/**
	 * Restores previous game progress
	 * @returns {void}
	 */
	loadProgress() {
		this.goldenGPU.reset();
		const data = this.saveManager.load();

		if (data === null) {
			return;
		}

		this.tokens = data.tokens;
		// Older saves only tell us the unspent portion of past earnings.
		const lifetime = data.lifetimeTokens;
		if (
			typeof lifetime === "number" &&
			Number.isFinite(lifetime) &&
			lifetime >= data.tokens
		) {
			this.lifetimeTokens = lifetime;
			this.lifetimeIsLowerBound = data.lifetimeIsLowerBound === true;
		} else {
			this.lifetimeTokens = data.tokens;
			this.lifetimeIsLowerBound = true;
		}
		this.rebirthLevel = data.rebirthLevel ?? 0;

		//Restore upgrades
		for (const upgrade of this.upgrades) {
			const savedUpgrade = data.upgrades.find((item) =>
				item.id === undefined
					? item.name === upgrade.name
					: item.id === upgrade.id,
			);

			if (savedUpgrade) {
				upgrade.purchased = savedUpgrade.purchased === true;
			}
		}

		//Restore buildings
		for (const building of this.buildings) {
			const savedBuilding = data.buildings.find((item) =>
				item.id === undefined
					? item.name === building.name
					: item.id === building.id,
			);

			if (
				savedBuilding &&
				Number.isSafeInteger(savedBuilding.quantity) &&
				savedBuilding.quantity >= 0 &&
				Number.isFinite(savedBuilding.cost) &&
				savedBuilding.cost > 0
			) {
				building.quantity = savedBuilding.quantity;
				building.cost = savedBuilding.cost;
			}
		}

		//Recalculate bonuses from the upgrades
		this.updateClickBonus();
	}

	/**
	 * Installs scrolling only while the play screen is active.
	 * @param {unknown} props State transition data.
	 * @returns {void}
	 */
	enter(props) {
		super.enter(props);

		this.loadProgress();
		this.saveTimer = 0;

		//Save progress when the page is closed or left
		this.pageHideHandler = () => {
			this.saveProgress();
		};

		window.addEventListener("pagehide", this.pageHideHandler);

		//Save when the tab is switched
		this.visibilityHandler = () => {
			this.resuming = true;
			if (document.visibilityState === "hidden") {
				this.saveProgress();
			}
		};

		document.addEventListener("visibilitychange", this.visibilityHandler);

		this.wheelHandler = (event) => {
			if (this.popups.confirmation) {
				event.preventDefault();
				return;
			}
			const rect = this.game.input.canvas.getBoundingClientRect();
			const x = ((event.clientX - rect.left) / rect.width) * 640;
			const y = ((event.clientY - rect.top) / rect.height) * 360;

			if (this.upgradePanel.contains(x, y)) {
				this.upgradeScroll = Math.max(
					0,
					Math.min(
						this.maxUpgradeScroll(),
						this.upgradeScroll + Math.sign(event.deltaY) * UPGRADE_STEP,
					),
				);
				event.preventDefault();
			} else if (this.buildingPanel.contains(x, y)) {
				this.buildingScroll = Math.max(
					0,
					Math.min(
						this.maxBuildingScroll(),
						this.buildingScroll + Math.sign(event.deltaY) * BUILDING_STEP,
					),
				);
				event.preventDefault();
			}
		};
		this.game.input.canvas.addEventListener("wheel", this.wheelHandler, {
			passive: false,
		});
	}

	/** @returns {void} */
	exit() {
		//Save progress before leaving
		this.saveProgress();

		//Remove the scrolling listener
		if (this.wheelHandler) {
			this.game.input.canvas.removeEventListener("wheel", this.wheelHandler);
		}
		this.wheelHandler = null;

		//Remove browser saving listeners.
		if (this.pageHideHandler) {
			window.removeEventListener("pagehide", this.pageHideHandler);
		}

		if (this.visibilityHandler) {
			document.removeEventListener("visibilitychange", this.visibilityHandler);
		}

		this.pageHideHandler = null;
		this.visibilityHandler = null;

		this.popups = new PopupManager(this.game);
		super.exit();
	}

	/** @returns {number} Largest valid upgrade scroll offset. */
	maxUpgradeScroll() {
		return Math.max(
			0,
			(this.upgradeSlots[this.upgradeSlots.length - 1].row + 1) * UPGRADE_STEP -
				this.upgradePanel.height,
		);
	}

	/** @returns {number} Largest valid building scroll offset. */
	maxBuildingScroll() {
		return Math.max(
			0,
			this.buildings.length * BUILDING_STEP - 6 + 8 - this.buildingPanel.height,
		);
	}

	/**
	 * Calculates the cost of the next rebirth
	 * @returns {number}
	 */
	getRebirthCost() {
		return Math.ceil(1000000000 * 1.5 ** this.rebirthLevel);
	}

	/**
	 * Calculate the multiplier bonus for each rebirth
	 * @param {number} [level] Level to preview.
	 * @returns {number}
	 */
	getRebirthMultiplier(level = this.rebirthLevel) {
		return 1.01 ** level;
	}

	/**
	 * Calculates the players progress to the next rebirth
	 * @returns {number}
	 */
	getRebirthProgress() {
		return Math.min(1, this.tokens / this.getRebirthCost());
	}

	/**
	 * Resets the players factory and increases their rebirth level
	 */
	rebirth() {
		//Can't rebirth if the appropriate token amount is not met
		if (this.tokens < this.getRebirthCost()) {
			return;
		}

		this.rebirthLevel++;
		this.goldenGPU.reset();

		//Reset the current factory
		this.tokens = 0;

		for (const upgrade of this.upgrades) {
			upgrade.purchased = false;
		}

		for (const building of this.buildings) {
			building.reset();
		}

		this.upgradeScroll = 0;
		this.buildingScroll = 0;

		this.updateClickBonus();

		this.saveProgress();
		this.game.sounds.play(SoundName.Rebirth);
	}

	/**
	 * @param {boolean} [boosted] Include active gameplay bonuses.
	 * @returns {number} Current production in tokens per second.
	 */
	getTokensPerSecond(boosted = true) {
		let total = 0;
		for (const building of this.buildings) {
			let multiplier = boosted ? this.goldenGPU.multiplier(building.id) : 1;
			for (const upgrade of this.upgrades) {
				if (!upgrade.purchased) continue;
				if (
					upgrade.effect === "allBuildingsMultiply" ||
					(upgrade.effect === "buildingMultiply" &&
						upgrade.buildingName === building.name)
				) {
					multiplier *= upgrade.amount;
				}
			}
			total += building.getProduction() * multiplier;
		}
		return total * this.getRebirthMultiplier();
	}

	/** @returns {void} Recomputes clicking bonus after a purchase. */
	updateClickBonus() {
		let amount = 1;
		let multiplier = 1;
		for (const upgrade of this.upgrades) {
			if (!upgrade.purchased) continue;
			if (upgrade.effect === "clickAdd") amount += upgrade.amount;
			if (upgrade.effect === "clickMultiply") multiplier *= upgrade.amount;
		}
		this.baseTokensPerClick = amount * multiplier * this.getRebirthMultiplier();
	}

	/** @returns {number} Live click value for both HAL and the HUD. */
	get tokensPerClick() {
		return this.baseTokensPerClick * this.goldenGPU.multiplier();
	}

	/**
	 * Lifetime earnings never decrease, so the saved total also records which
	 * thresholds were crossed. Restoring a save never calls this method.
	 * @param {number} amount Tokens generated by the eye, buildings or a windfall.
	 * @returns {void}
	 */
	earnTokens(amount) {
		if (amount <= 0) return;
		const previous = this.lifetimeTokens;
		this.tokens += amount;
		this.lifetimeTokens += amount;
		let reached = false;
		for (const threshold of milestones) {
			if (previous < threshold && this.lifetimeTokens >= threshold) {
				this.popups.notify({
					heading: "MILESTONE REACHED!",
					message: `${threshold.toLocaleString("en-US")} lifetime AI tokens earned`,
					icon: ImageName.AtomIcon,
				});
				reached = true;
			}
		}
		if (reached) this.saveProgress();
	}

	/** Preview the permanent bonus without changing the current factory. */
	confirmRebirth() {
		const level = this.rebirthLevel;
		const current = ((this.getRebirthMultiplier() - 1) * 100).toFixed(2);
		const next = ((this.getRebirthMultiplier(level + 1) - 1) * 100).toFixed(2);
		this.popups.ask({
			heading: "CONFIRM REBIRTH",
			lines: [
				"Reset your balance, upgrades and buildings.",
				"Building prices return to their starting values.",
				"Keep your level, bonus and saved progress,",
				"including lifetime tokens and milestones.",
			],
			preview: [
				`Rebirth level   ${level}  ->  ${level + 1}`,
				`Permanent bonus   +${current}%  ->  +${next}%`,
			],
			question: "Reset this factory and save the new level?",
			confirm: () => this.rebirth(),
		});
	}

	/**
	 * Handles purchases and generates tokens.
	 * @param {number} dt Seconds elapsed.
	 * @returns {void}
	 */
	update(dt) {
		if (this.popups.update(dt)) return;
		// Keep normal background production, but never boost hidden time or
		// the portion of a frame that falls after a bonus expires.
		const activeTime = document.hidden || this.resuming ? 0 : dt;
		this.resuming = false;
		const gpu = this.goldenGPU;
		const boostedTime = gpu.effect ? Math.min(activeTime, gpu.remaining) : 0;
		let earned = this.getTokensPerSecond(false) * (dt - boostedTime);
		if (boostedTime > 0) earned += this.getTokensPerSecond() * boostedTime;
		this.earnTokens(earned);
		gpu.update(activeTime);

		//Automatically save every 5 seconds
		this.saveTimer += dt;

		if (this.saveTimer >= 5) {
			this.saveProgress();
			this.saveTimer = 0;
		}

		const { debug, input, sounds, stateMachine } = this.game;

		if (input.isKeyPressed(DEBUG_TOGGLE_KEY))
			debug.setVisible(!debug.isVisible);

		if (input.isMouseButtonPressed(Input.MOUSE.LEFT)) {
			const mouse = input.getMousePosition();
			const mx = mouse.x / 2;
			const my = mouse.y / 2;

			//Rebirth Button
			if (
				mx >= 455 &&
				mx <= 610 &&
				my >= 62 &&
				my <= 81 &&
				this.tokens >= this.getRebirthCost()
			) {
				this.confirmRebirth();
				return;
			}

			if (gpu.contains(mx, my)) {
				this.earnTokens(
					gpu.collect(this.buildings, this.getTokensPerSecond(), this.popups),
				);
				sounds.play(SoundName.GoldenGPU);
			} else if (this.eye.contains(mx, my)) {
				this.earnTokens(this.tokensPerClick);
			}

			//Only allow buying icons inside the visible part of the panel.
			if (this.upgradePanel.contains(mx, my)) {
				for (let i = 0; i < this.upgrades.length; i++) {
					const { x, y } = this.upgradePosition(i);

					if (mx >= x && mx < x + 36 && my >= y && my < y + 36) {
						const remaining = this.upgrades[i].purchase(this.tokens);
						if (remaining !== null) {
							this.tokens = remaining;
							this.updateClickBonus();
							sounds.play(SoundName.Purchase);
						}
						break;
					}
				}
			}

			if (this.buildingPanel.contains(mx, my)) {
				for (let i = 0; i < this.buildings.length; i++) {
					const { x, y } = this.buildingPosition(i);
					if (mx >= x && mx < x + 155 && my >= y && my < y + 60) {
						const remaining = this.buildings[i].purchase(this.tokens);
						if (remaining !== null) {
							this.tokens = remaining;
							sounds.play(SoundName.Purchase);
						}
						break;
					}
				}
			}
		}

		if (input.isKeyPressed(Input.KEYS.ENTER))
			stateMachine.change(StateName.GameOver);
	}

	/**
	 * Start each category on a fresh row. Rendering and purchases share these slots.
	 * @returns {{row:number,column:number,title:string}[]} Slots in shop order.
	 */
	layoutUpgrades() {
		const slots = [];
		let row = 0;
		for (const group of categories) {
			const items = this.upgrades.filter((item) => item.category === group.id);
			for (let i = 0; i < items.length; i++) {
				slots.push({
					row: row + Math.floor(i / 4),
					column: i % 4,
					title: i === 0 ? group.title : "",
				});
			}
			row += Math.ceil(items.length / 4);
		}
		return slots;
	}

	/** @param {number} index Item index in the upgrade shop. */
	upgradePosition(index) {
		const slot = this.upgradeSlots[index];
		return {
			x: 29 + slot.column * 41,
			y:
				this.upgradePanel.y + 13 + slot.row * UPGRADE_STEP - this.upgradeScroll,
		};
	}

	/** @param {number} index Item index in the building shop. */
	buildingPosition(index) {
		return {
			x: 455,
			y: this.buildingPanel.y + 4 + index * BUILDING_STEP - this.buildingScroll,
		};
	}

	/**
	 * Draws both panels, the button and the hover tooltip.
	 * @param {CanvasRenderingContext2D} context Canvas drawing context.
	 * @returns {void}
	 */
	render(context) {
		context.save();
		context.scale(2, 2);
		context.imageSmoothingEnabled = false;
		context.fillStyle = "#090d20";
		context.fillRect(0, 0, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
		context.textAlign = "center";
		this.eye.render(context);
		this.renderHud(context);
		this.renderRebirth(context);
		this.renderBuildings(context);
		if (!this.popups.confirmation) {
			this.goldenGPU.render(context, this.icons);
			this.goldenGPU.renderBonus(context, this.popups);
		}
		this.renderUpgrades(context);
		this.popups.render(context);
		context.restore();
	}

	/** @param {CanvasRenderingContext2D} context Gameplay context. */
	renderHud(context) {
		context.font = `bold 26px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#693ba6";
		context.fillText("AI Factory", 320, 35);
		context.fillStyle = "#a4faff";
		context.fillText("AI Factory", 320, 33);
		context.font = `bold 17px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#f8f7ff";
		context.fillText(
			`${Math.floor(this.tokens).toLocaleString()} Tokens`,
			320,
			62,
			260,
		);
		context.font = `12px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#83f6bf";
		context.fillText(
			`${this.formatTokens(this.getTokensPerSecond())} tokens/sec`,
			320,
			81,
			220,
		);
		context.fillStyle = "#79e9fc";
		context.font = `bold 11px ${FontName.Boldpixels}, monospace`;
		context.fillText("AI CORE", 320, 272);
		context.fillStyle = "#ffffff";
		context.font = `13px ${FontName.Boldpixels}, monospace`;
		context.fillText(
			`+${this.formatTokens(this.tokensPerClick)} per click`,
			320,
			291,
			215,
		);
		context.fillStyle = "#a7b6db";
		context.font = `11px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#a4faff";
		const prefix = this.lifetimeIsLowerBound ? "At least " : "";
		context.fillText(
			`${prefix}${Math.floor(this.lifetimeTokens).toLocaleString()} lifetime tokens`,
			320,
			314,
			220,
		);
		context.fillStyle = "#a7b6db";
		context.fillText("Press Enter to end session", 320, 346);

		context.save();
		context.globalAlpha = 0.45;
		this.game.images.get(ImageName.CableBlue).render(context, 32, -22, 64, 128);
		this.game.images.get(ImageName.CableRed).render(context, 108, -28, 64, 128);
		context.restore();
	}

	/** @param {CanvasRenderingContext2D} context Gameplay context. */
	renderUpgrades(context) {
		const panel = this.upgradePanel;
		panel.render(
			context,
			this.game.images,
			this.upgradeScroll,
			this.maxUpgradeScroll(),
		);
		const mouse = this.game.input.getMousePosition();
		const mx = mouse.x / 2;
		const my = mouse.y / 2;
		let hovered;
		context.save();
		panel.clip(context);
		for (let i = 0; i < this.upgrades.length; i++) {
			const upgrade = this.upgrades[i];
			const { x, y } = this.upgradePosition(i);
			const { title } = this.upgradeSlots[i];
			if (title) {
				context.fillStyle = "#a4faff";
				context.font = `bold 10px ${FontName.Boldpixels}, monospace`;
				context.fillText(
					title,
					panel.x + panel.width / 2,
					y - 3,
					panel.width - 12,
				);
			}
			const active =
				panel.contains(mx, my) &&
				mx >= x &&
				mx < x + 36 &&
				my >= y &&
				my < y + 36;
			if (active) hovered = upgrade;
			context.fillStyle = active
				? "#8af5ff"
				: upgrade.purchased
					? "#404961"
					: "#556596";
			context.fillRect(x, y, 36, 36);
			this.game.images
				.get(ImageName.Slot)
				.render(context, x + 2, y + 2, 32, 32);
			context.fillStyle = upgrade.purchased ? "#161a2be6" : "#0c103798";
			context.fillRect(x + 2, y + 2, 32, 32);
			this.icons.render(context, upgrade, x + 2, y + 2, 32, upgrade.purchased);
		}
		context.restore();
		if (hovered && !this.popups.confirmation)
			this.renderTooltip(context, hovered, my);
	}

	/**
	 * Draw after restoring the shop clip, away from the pointer.
	 * @param {CanvasRenderingContext2D} context Gameplay context.
	 * @param {Upgrade} upgrade Hovered item.
	 * @param {number} y Pointer height.
	 */
	renderTooltip(context, upgrade, y) {
		context.save();
		context.translate(210, Math.min(y, CANVAS_HEIGHT / 2 - 82));
		context.fillStyle = "#76e3fc";
		context.fillRect(0, 0, 220, 74);
		context.fillStyle = "#161b38";
		context.fillRect(2, 2, 216, 70);
		context.textAlign = "left";
		context.font = `bold 13px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#ffffff";
		context.fillText(upgrade.name, 10, 21, 200);
		context.font = `11px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#83f6bf";
		context.fillText(upgrade.getDescription(), 10, 41, 200);
		context.fillStyle = upgrade.purchased ? "#b0bcd7" : "#ffcd59";
		context.fillText(
			`${upgrade.cost.toLocaleString()} Tokens${upgrade.purchased ? "  |  Purchased" : ""}`,
			10,
			62,
			200,
		);
		context.restore();
	}

	/** @param {CanvasRenderingContext2D} context Gameplay context. */
	renderBuildings(context) {
		const panel = this.buildingPanel;
		panel.render(
			context,
			this.game.images,
			this.buildingScroll,
			this.maxBuildingScroll(),
		);
		context.save();
		panel.clip(context);

		for (let i = 0; i < this.buildings.length; i++) {
			const building = this.buildings[i];
			const { x, y } = this.buildingPosition(i);
			const available = building.canAfford(this.tokens);
			context.fillStyle = available ? "#303b69" : "#242c4c";
			context.fillRect(x, y, 155, 60);
			context.fillStyle = available ? "#68eefc" : "#505c82";
			context.fillRect(x, y, 3, 60);
			this.icons.render(context, building, x + 6, y + 3, 24);
			context.textAlign = "left";
			context.fillStyle = "#f0f4ff";
			context.font = `bold 11px ${FontName.Boldpixels}, monospace`;
			context.fillText(building.name, x + 32, y + 18, 119);
			context.font = `10px ${FontName.Boldpixels}, monospace`;
			context.fillStyle = "#83f6bf";
			context.fillText(
				`${building.productionRate.toLocaleString()} base tokens/sec`,
				x + 9,
				y + 34,
				140,
			);
			context.fillStyle = "#cbd5ed";
			context.fillText(`Owned: ${building.quantity}`, x + 9, y + 51, 66);
			context.textAlign = "right";
			context.fillStyle = available ? "#ffcf58" : "#fa909f";
			context.fillText(
				`${this.formatTokens(building.cost)} Tokens`,
				x + 149,
				y + 51,
				70,
			);
		}
		context.restore();
	}

	/** @param {CanvasRenderingContext2D} context Gameplay context. */
	renderRebirth(context) {
		const cost = this.getRebirthCost();
		const available = this.tokens >= cost;
		const bonus = ((this.getRebirthMultiplier() - 1) * 100).toFixed(1);
		context.save();
		context.translate(455, 0);
		context.font = `bold 11px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#d2c2ff";
		context.fillText(`Buyout Level ${this.rebirthLevel}`, 77, 15, 155);
		context.font = `10px ${FontName.Boldpixels}, monospace`;
		context.fillStyle = "#83f6bf";
		context.fillText(`Production +${bonus}%`, 77, 29, 155);
		context.fillStyle = "#343b64";
		context.fillRect(0, 35, 155, 8);
		context.fillStyle = "#6be5f5";
		context.fillRect(0, 35, 155 * this.getRebirthProgress(), 8);
		context.fillStyle = "#e7edff";
		context.fillText(
			`${this.formatTokens(this.tokens)} / ${this.formatTokens(cost)}`,
			77,
			56,
			155,
		);
		context.fillStyle = available ? "#69eecc" : "#272c50";
		context.fillRect(0, 62, 155, 19);
		context.fillStyle = available ? "#101633" : "#b3bada";
		context.font = `bold 10px ${FontName.Boldpixels}, monospace`;
		context.fillText(available ? "REBIRTH" : "REBIRTH LOCKED", 77, 75);
		context.restore();
	}

	/**
	 * Helps shorten large amounts of tokens
	 * @param {number} amount Token value.
	 */
	formatTokens(amount) {
		return amount.toLocaleString("en-us", {
			notation: "compact",
			maximumFractionDigits: 2,
		});
	}
}
