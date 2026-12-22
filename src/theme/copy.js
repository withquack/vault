import { definePlugin } from '@astrojs/starlight/expressive-code';
import { h } from '@astrojs/starlight/expressive-code/hast';

/**
 * Copy, at the end of a code block whose text the reader pastes: ```sh copy
 *
 * No other block has it. Most show part of a file the reader already has,
 * and pasting the example over it would take the rest away.
 *
 * It is the family's (design.md, Button): the end of the value's own box,
 * in orange, as pasting is the next step, and it says "Copied" only once it
 * is, until something else is pressed. It is drawn in theme.css.
 */
export const copy = () =>
	definePlugin({
		name: 'Copy',
		jsModules: [`(${answer})();`],
		hooks: {
			postprocessRenderedBlock({ codeBlock, renderData }) {
				if (!codeBlock.metaOptions.getBoolean('copy')) return;
				const parts = renderData.blockAst.children;
				const at = parts.findIndex((part) => part.type === 'element' && part.tagName === 'pre');
				parts[at] = h('div', { class: 'qv-copy' }, [
					parts[at],
					h('button', { type: 'button', 'data-copy': codeBlock.code }, 'Copy'),
					h('span', { class: 'sr-only', role: 'status' }),
				]);
			},
		},
	});

/** What a page with a code block runs. It is sent as text, so it uses nothing from outside itself. */
function answer() {
	/**
	 * @param {HTMLElement} button
	 * @param {string} word
	 * @param {string} heard
	 */
	const say = (button, word, heard) => {
		button.textContent = word;
		/** @type {HTMLElement} */ (button.nextElementSibling).textContent = heard;
	};

	/**
	 * Where the clipboard is shut, as in the browser inside a chat app, the
	 * code is selected and copied as by hand. If that is shut too, it is left
	 * selected for the reader to copy.
	 * @param {HTMLElement} button
	 * @param {string} text
	 */
	const byHand = (button, text) => {
		/** @param {ClipboardEvent} event */
		const put = (event) => {
			event.clipboardData?.setData('text/plain', text);
			event.preventDefault();
		};
		const selection = getSelection();
		selection?.selectAllChildren(/** @type {HTMLElement} */ (button.previousElementSibling));
		document.addEventListener('copy', put, { once: true });
		const copied = document.execCommand('copy');
		document.removeEventListener('copy', put);
		if (copied) selection?.removeAllRanges();
		return copied;
	};

	document.addEventListener('click', async ({ target }) => {
		const pressed = /** @type {Element} */ (target).closest('a, button');
		if (!pressed) return;
		for (const button of document.querySelectorAll('.qv-copy > button'))
			say(/** @type {HTMLElement} */ (button), 'Copy', '');
		if (!(pressed instanceof HTMLElement && pressed.dataset.copy)) return;
		const text = pressed.dataset.copy;
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			if (!byHand(pressed, text)) return;
		}
		say(pressed, 'Copied', 'Copied');
	});
}
