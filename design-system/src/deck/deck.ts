import { createDiagramPlayer } from "../diagram/player";
import type { createSmoothScroll } from "../effects/smoothScroll";
import { blockOrder, reducedMotion } from "../lib/pixel";

/** Scroll distances, in screens. */
const REST = 0.3;
const BEAT = 0.5;
const TURN = 0.7;
const CELL = 24;
const EDGE = 0.06;
const SETTLE_MS = 180;

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** Pins a deck and turns scroll into story: beats inside a slide, then blocks that wipe to the next one. A page may hold several. */
export function mountDeck(deck: HTMLElement, scroll: ReturnType<typeof createSmoothScroll>) {
	if (reducedMotion()) return () => {};
	const stage = deck.querySelector<HTMLElement>(".deck-stage")!;
	const cover = deck.querySelector<HTMLCanvasElement>(".deck-cover")!;
	const ctx = cover.getContext("2d")!;
	const bar = deck.querySelector<HTMLElement>(".deck-bar")!;
	const nav = deck.querySelector<HTMLElement>(".deck-parts")!;

	deck.dataset.on = "";
	let end = 0;
	const stops: { at: number; slide: number }[] = [];
	const slides = [...deck.querySelectorAll<HTMLElement>("[data-slide]")].map((el, i, all) => {
		const diagram = el.querySelector<HTMLElement>("[data-diagram]");
		const player = diagram ? createDiagramPlayer(diagram) : null;
		const marks = [...el.querySelectorAll<HTMLElement>("[data-beat]")].map((mark) => {
			// "3?" is a look: it has attention at step 3 and leaves no trace after it.
			const all = mark.dataset.beat!.split(" ");
			const looks = all.filter((b) => b.endsWith("?")).map(Number.parseFloat);
			return { mark, looks, beats: all.filter((b) => !b.endsWith("?")).map(Number) };
		});
		const beats = player?.steps ?? Math.max(0, ...marks.flatMap((m) => [...m.beats, ...m.looks]));
		const enter = end;
		const leave = enter + REST + beats * BEAT + (i < all.length - 1 ? REST : 0);
		stops.push({ at: enter, slide: i });
		for (let b = 1; b <= beats; b++) stops.push({ at: enter + REST + b * BEAT, slide: i });
		end = i < all.length - 1 ? leave + TURN : leave;
		const button = document.createElement("button");
		button.type = "button";
		button.setAttribute("aria-label", el.dataset.slide!);
		button.append(document.createElement("i"));
		nav.append(button);
		return { el, player, beats, enter, leave, button, fill: button.firstElementChild as HTMLElement, marks };
	});
	const total = end;

	let screen = 0;
	let current = -1;
	// Where the reader was before a resize moved the page under them.
	let last: number | null = null;
	let settle = 0;
	let touching = false;

	const top = () => deck.getBoundingClientRect().top + scrollY;
	const position = () => clamp((scrollY - top()) / screen, 0, total);
	/** The slide at a position and how far its turn has gone. A pixel of rounding never counts as a turn. */
	const locate = (at: number) => {
		const i = Math.max(0, slides.findLastIndex((s) => at >= s.enter - 0.004));
		const t = i < slides.length - 1 ? (at - slides[i].leave) / TURN : 0;
		return { i, t: t < 0.006 ? 0 : Math.min(1, t) };
	};
	const inside = () => {
		const r = deck.getBoundingClientRect();
		return r.top <= 1 && r.bottom >= innerHeight - 1;
	};
	const jump = (at: number, immediate = false) => scroll.toY(Math.round(top() + at * screen), immediate);

	const drawCover = (from: number, t: number) => {
		cover.hidden = false;
		const next = slides[from + 1].el;
		const ground = getComputedStyle(next).backgroundColor;
		const token = getComputedStyle(next).getPropertyValue(next.dataset.tone === "mark" ? "--ink" : "--mark");
		const { width: cols, height: rows } = cover;
		const covering = t < 0.5;
		const p = (covering ? t : t - 0.5) * 2 * (1 + EDGE);
		ctx.clearRect(0, 0, cols, rows);
		for (let y = 0; y < rows; y++)
			for (let x = 0; x < cols; x++) {
				const order = blockOrder(x, y) * 0.6 + (x / cols) * 0.4;
				// The newest blocks carry the accent, so the eye follows the front of the wipe.
				const isEdge = covering ? order > p - EDGE : order < p;
				const filled = covering ? order <= p : order > p - EDGE;
				if (!filled) continue;
				ctx.fillStyle = isEdge ? token : ground;
				ctx.fillRect(x, y, 1, 1);
			}
	};

	const show = (index: number) => {
		if (index === current) return;
		current = index;
		slides.forEach(({ el, button }, i) => {
			el.toggleAttribute("data-current", i === index);
			if (i === index) button.setAttribute("aria-current", "true");
			else button.removeAttribute("aria-current");
		});
		const { tone } = slides[index].el.dataset;
		bar.className = `deck-bar${tone === "page" ? "" : ` on-${tone}`}`;
	};

	const update = () => {
		if (!screen) return;
		const at = position();
		last = inside() ? at : null;
		let { i, t } = locate(at);
		if (t > 0) drawCover(i, t);
		else cover.hidden = true;
		if (t >= 0.5) i += 1;
		show(i);
		slides.forEach(({ enter, beats, player, fill, marks, leave }, k) => {
			const value = clamp((at - enter - REST) / BEAT, 0, beats);
			fill.style.scale = `${k < i ? 1 : k > i ? 0 : clamp((at - enter) / Math.max(0.01, leave - enter), 0.12, 1)} 1`;
			if (Math.abs(k - i) > 1) return;
			player?.seek(value);
			const beat = Math.ceil(value - 0.01);
			for (const { mark, looks, beats: own } of marks) mark.dataset.state = own.includes(beat) ? "active" : looks.includes(beat) ? "looked" : own.some((b) => b < beat) ? "passed" : "waiting";
		});
	};

	/** Nobody should be left looking at a half-turned slide. */
	const rest = () => {
		clearTimeout(settle);
		settle = window.setTimeout(() => {
			if (touching) return;
			const setHash = (hash: string) => {
				if (location.hash !== hash) history.replaceState(history.state, "", hash || location.pathname + location.search);
			};
			if (!inside()) return slides.some((s) => `#${s.el.id}` === location.hash) ? setHash("") : undefined;
			const { i, t } = locate(position());
			if (t > 0) return jump(t < 0.5 ? slides[i].leave : slides[i + 1].enter);
			setHash(`#${slides[current].el.id}`);
		}, SETTLE_MS);
	};
	const go = (direction: number) => {
		const at = position();
		const target = direction > 0 ? stops.find((s) => s.at > at + 0.02) : stops.findLast((s) => s.at < at - 0.02);
		if (target) jump(target.at);
		return Boolean(target);
	};

	/** Leaves the whole deck for its neighbour, at once: gliding there would flash through every slide on the way. */
	const skip = (direction: number) => {
		const decks = [...document.querySelectorAll<HTMLElement>("[data-deck]")];
		const next = decks[decks.indexOf(deck) + direction];
		if (direction < 0 && position() > 0.02) jump(0, true);
		else if (next) scroll.toY(Math.round(next.getBoundingClientRect().top + scrollY), true);
		else scroll.toY(direction > 0 ? top() + deck.offsetHeight : top() - screen * 0.7, true);
		// The reader's focus moves along, so the same key press skips again.
		if (next && !inside()) next.querySelector<HTMLElement>(`[data-skip="${direction}"]`)?.focus({ preventScroll: true });
	};

	const measure = () => {
		const at = last;
		screen = stage.clientHeight;
		deck.style.height = `${(total + 1) * screen}px`;
		cover.width = Math.ceil(stage.clientWidth / CELL);
		cover.height = Math.ceil(screen / CELL);
		cover.style.width = `${cover.width * CELL}px`;
		cover.style.height = `${cover.height * CELL}px`;
		if (at !== null) jump(at, true);
		update();
	};
	const onScroll = () => {
		update();
		rest();
	};
	const onKey = (event: KeyboardEvent) => {
		if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || !inside()) return;
		const target = event.target as Element;
		if (target.closest("input, textarea, select, [contenteditable]")) return;
		const isSpace = event.key === " " && !target.closest("a, button");
		const forward = ["ArrowRight", "PageDown"].includes(event.key) || (isSpace && !event.shiftKey);
		const backward = ["ArrowLeft", "PageUp"].includes(event.key) || (isSpace && event.shiftKey);
		if ((forward || backward) && go(forward ? 1 : -1)) event.preventDefault();
	};
	const onClick = (event: MouseEvent) => {
		const button = (event.target as Element).closest<HTMLButtonElement>(".deck-bar button");
		if (!button) return;
		if (button.dataset.skip) return skip(Number(button.dataset.skip));
		const slide = slides.find((s) => s.button === button);
		if (slide) jump(slide.enter);
		else if (!go(Number(button.dataset.go))) scroll.toY(button.dataset.go === "1" ? top() + deck.offsetHeight - screen * 0.3 : top() - screen * 0.7);
	};
	// All slides stay readable to assistive technology, so focus can land on one that is not showing.
	const onFocus = (event: FocusEvent) => {
		const i = slides.findIndex((s) => s.el.contains(event.target as Node));
		if (i >= 0 && i !== current) jump(slides[i].enter, true);
	};
	const onTouch = (event: TouchEvent) => {
		touching = event.touches.length > 0;
		if (!touching) rest();
	};

	const observer = new ResizeObserver(measure);
	observer.observe(stage);
	measure();
	// The browser can only scroll a link to the top of the deck; the slide itself is up to us.
	const onHash = () => {
		const linked = slides.find((s) => `#${s.el.id}` === location.hash);
		if (linked) jump(linked.enter, true);
	};
	onHash();
	addEventListener("hashchange", onHash);
	addEventListener("scroll", onScroll, { passive: true });
	addEventListener("keydown", onKey);
	addEventListener("touchstart", onTouch, { passive: true });
	addEventListener("touchend", onTouch, { passive: true });
	addEventListener("touchcancel", onTouch, { passive: true });
	bar.addEventListener("click", onClick);
	deck.addEventListener("focusin", onFocus);
	return () => {
		clearTimeout(settle);
		observer.disconnect();
		for (const s of slides) s.player?.destroy();
		removeEventListener("scroll", onScroll);
		removeEventListener("keydown", onKey);
		removeEventListener("hashchange", onHash);
		removeEventListener("touchstart", onTouch);
		removeEventListener("touchend", onTouch);
		removeEventListener("touchcancel", onTouch);
		bar.removeEventListener("click", onClick);
		deck.removeEventListener("focusin", onFocus);
		nav.replaceChildren();
		deck.style.height = "";
		deck.querySelectorAll<HTMLElement>("[data-beat]").forEach((mark) => delete mark.dataset.state);
		delete deck.dataset.on;
	};
}
