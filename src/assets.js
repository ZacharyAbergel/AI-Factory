import { FontName, ImageName, SoundName } from "@src/enums.js";

// Central manifest passed to Game while it constructs image, font, and sound services.
// Add an entry here for every asset in assets/, using a name from enums.js.

/**
 * Font assets loaded during game initialization.
 *
 * @type {readonly FontDefinition[]}
 */
export const fontDefinitions = [
	// BoldPixels by YukiPixels, unmodified. See assets/fonts/license.txt.
	{ name: FontName.Boldpixels, path: "assets/fonts/boldpixels.woff2" },
];

/**
 * Image assets loaded during game initialization.
 *
 * @type {readonly ImageDefinition[]}
 */
export const imageDefinitions = [
	{
		name: ImageName.Panel46,
		path: "assets/images/shop/Frame_46.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.Panel47,
		path: "assets/images/shop/Frame_47.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.Panel48,
		path: "assets/images/shop/Frame_48.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.Panel55,
		path: "assets/images/shop/Frame_55.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.Panel56,
		path: "assets/images/shop/Frame_56.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.Panel64,
		path: "assets/images/shop/Frame_64.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.Panel65,
		path: "assets/images/shop/Frame_65.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.Panel66,
		path: "assets/images/shop/Frame_66.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.EyeIcon,
		path: "assets/images/shop/Skillicon7_01.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.ClicksIcon,
		path: "assets/images/shop/Skillicon7_02.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.PowerIcon,
		path: "assets/images/shop/Skillicon7_03.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.AtomIcon,
		path: "assets/images/shop/Skillicon7_06.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.ServerIcon,
		path: "assets/images/shop/Skillicon7_08.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.ToolsIcon,
		path: "assets/images/shop/Skillicon7_12.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.Slot,
		path: "assets/images/shop/Button2_10.png",
		width: 16,
		height: 16,
	},
	{
		name: ImageName.HalFrame,
		path: "assets/images/hal-frame.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.HalEye,
		path: "assets/images/hal-eye.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.HeadLeft,
		path: "assets/images/title/Frame_05.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.HeadRight,
		path: "assets/images/title/Frame_06.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.ArmLeft,
		path: "assets/images/title/Frame_16.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.ArmRight,
		path: "assets/images/title/Frame_17.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.HousingLeft,
		path: "assets/images/title/Frame_41.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.HousingRight,
		path: "assets/images/title/Frame_42.png",
		width: 32,
		height: 32,
	},
	{
		name: ImageName.CableRed,
		path: "assets/images/title/5.png",
		width: 32,
		height: 64,
	},
	{
		name: ImageName.CableBlue,
		path: "assets/images/title/8.png",
		width: 32,
		height: 64,
	},
];

/**
 * Sound assets loaded during game initialization.
 *
 * @type {readonly SoundDefinition[]}
 */
export const soundDefinitions = [
	{
		name: SoundName.Purchase,
		path: "assets/sounds/SciFi_Click_01.ogg",
		volume: 0.3,
	},
	{
		name: SoundName.GoldenGPU,
		path: "assets/sounds/SciFi_LevelUp_01.ogg",
		volume: 0.45,
	},
	{
		name: SoundName.Rebirth,
		path: "assets/sounds/SciFi_Success_01.ogg",
		volume: 0.5,
	},
];
