// Every typedef used by more than one file goes in here, so the whole game
// shares one definition. A typedef only one file uses can stay in that file.
//
// For example:
//
// /** Where an enemy spawns, read from a level's JSON. */
// type SpawnPoint = {
// 	x: number;
// 	y: number;
// 	type: EnemyType;
// };

declare global {
	/** One frame's rectangle on a sprite sheet, used by Sprite.loadByConfig(). */
	type SpriteFrameDefinition = {
		x: number;
		y: number;
		width: number;
		height: number;
	};

	// Uncomment if you load lib/Matter.js in index.html.
	// // biome-ignore lint/suspicious/noExplicitAny: this copy of Matter ships without types.
	// const Matter: any;

	type ShopIcon = {
		iconFamily: string;
		iconTier: number;
	};

	type ShopDefinition = ShopIcon & {
		id: string;
		name: string;
		cost: number;
		tier: number;
	};

	type BuildingDefinition = ShopDefinition & {
		productionRate: number;
		costMultiplier: number;
	};

	type UpgradeDefinition = ShopDefinition & {
		displayName: string;
		category: string;
		effect: string;
		amount: number;
		buildingName: string | null;
	};

	type GameSave = {
		version: number;
		tokens: number;
		lifetimeTokens?: number;
		lifetimeIsLowerBound?: boolean;
		rebirthLevel?: number;
		upgrades: {
			id?: string;
			name: string;
			purchased: boolean;
		}[];
		buildings: {
			id?: string;
			name: string;
			quantity: number;
			cost: number;
		}[];
	};
}

export {};
