export const iconsById = new Map([
	[0x00, 'checkmark'], // green checkmark ✔
	[0x01, '?'], // blue question mark ❓
	[0x02, '!'], // red exclamation mark ❗
	[0x03, 'star'], // orange star 🟊
	[0x04, 'crossmark'], // bright red crossmark ❌
	[0x05, 'cross'], // dark red cross 🕇
	[0x06, 'mouth'], // mouth with red lips 👄
	[0x07, 'spear'], // spear 🏹
	[0x08, 'sword'], // sword ⚔
	[0x09, 'flag'], // blue flag ⚑
	[0x0a, 'lock'], // golden lock 🔒
	[0x0b, 'bag'], // brown bag 👛
	[0x0c, 'skull'], // skull 💀
	[0x0d, '$'], // green dollar sign 💰💲
	[0x0e, 'red up'], // red arrow up ⬆️🔺
	[0x0f, 'red down'], // red arrow down ⬇🔻
	[0x10, 'red right'], // red arrow right ➡️
	[0x11, 'red left'], // red arrow left ⬅️
	[0x12, 'up'], // green arrow up ⬆
	[0x13, 'down'], // green arrow down ⬇
	[0x14, '0'], // black digit 0 0️⃣
	[0x15, '1'], // black digit 1 1️⃣
	[0x16, '2'], // black digit 2 2️⃣
	[0x17, '3'], // black digit 3 3️⃣
	[0x18, '4'], // black digit 4 4️⃣
	[0x19, '5'], // black digit 5 5️⃣
	[0x1a, '6'], // black digit 6 6️⃣
	[0x1b, '7'], // black digit 7 7️⃣
	[0x1c, '8'], // black digit 8 8️⃣
	[0x1d, '9'], // black digit 9 9️⃣
	[0x1e, 'eye'], // blue eye 👁️
	[0x1f, 'chest'], // brown chest 📦
	[0x20, 'key'], // golden key 🔑
	[0x21, 'potion'], // purple potion 🧪
	[0x22, 'scroll'], // parchment scroll 📜
	[0x23, 'book'], // open green book 📖
	[0x24, 'bone'], // bone 🦴
	[0x25, 'mushroom'], // red mushroom 🍄
	[0x26, 'leaf'], // green leaf 🍃
	[0x27, 'campfire'], // campfire 🔥
]);

export const iconsByName = new Map();
for (const [id, name] of iconsById) {
	iconsByName.set(name, id);
}
