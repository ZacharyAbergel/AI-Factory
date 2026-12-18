/** A luminous camera lens with a circular click target in gameplay coordinates. */
export default class HalEye {
	x = 320;
	y = 183;
	radius = 56;
	size = 224;
	sprite = document.createElement("canvas");

	/** Paint the glow, metal bezel and glass once at the game's 2x scale. */
	constructor() {
		this.sprite.width = this.sprite.height = this.size * 2;
		const context = this.sprite.getContext("2d");
		if (!context) return;
		context.scale(2, 2);
		context.translate(this.size / 2, this.size / 2);

		const halo = context.createRadialGradient(0, 0, 48, 0, 0, this.size / 2);
		halo.addColorStop(0, "#ff1937cb");
		halo.addColorStop(0.4, "#fd123948");
		halo.addColorStop(1, "#ef104000");
		this.drawCircle(context, this.size / 2, halo);

		const metal = context.createLinearGradient(0, -66, 0, 66);
		metal.addColorStop(0, "#9caecb");
		metal.addColorStop(0.25, "#465480");
		metal.addColorStop(0.7, "#14152b");
		metal.addColorStop(1, "#665280");
		this.drawCircle(context, this.radius + 10, "#080918");
		this.drawCircle(context, this.radius + 8, metal);
		this.drawCircle(context, this.radius + 4, "#100719");
		this.drawCircle(context, this.radius + 1, "#ca3452");

		const glass = context.createRadialGradient(0, 0, 0, 0, 0, this.radius);
		glass.addColorStop(0, "#ffffff");
		glass.addColorStop(0.08, "#fffcd1");
		glass.addColorStop(0.16, "#ffb044");
		glass.addColorStop(0.32, "#ff3012");
		glass.addColorStop(0.57, "#fa001d");
		glass.addColorStop(0.86, "#790018");
		glass.addColorStop(1, "#240212");
		this.drawCircle(context, this.radius, glass);

		const reflection = context.createLinearGradient(0, -52, 0, -15);
		reflection.addColorStop(0, "#ffe0e566");
		reflection.addColorStop(1, "#ff808000");
		context.fillStyle = reflection;
		context.beginPath();
		context.ellipse(0, -29, 39, 22, 0, 0, Math.PI * 2);
		context.fill();
	}

	/**
	 * @param {CanvasRenderingContext2D} context Centred sprite context.
	 * @param {number} radius Layer radius.
	 * @param {string | CanvasGradient} fill Layer colour.
	 */
	drawCircle(context, radius, fill) {
		context.fillStyle = fill;
		context.beginPath();
		context.arc(0, 0, radius, 0, Math.PI * 2);
		context.fill();
	}

	/**
	 * @param {number} x Mouse x.
	 * @param {number} y Mouse y.
	 * @returns {boolean} Whether the pointer is inside the glass.
	 */
	contains(x, y) {
		return (x - this.x) ** 2 + (y - this.y) ** 2 <= this.radius ** 2;
	}

	/** @param {CanvasRenderingContext2D} context Gameplay context. */
	render(context) {
		context.drawImage(
			this.sprite,
			this.x - this.size / 2,
			this.y - this.size / 2,
			this.size,
			this.size,
		);
	}
}
