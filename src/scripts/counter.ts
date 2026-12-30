// The FunML counter from the report, running on the project's own runtime.
import { f } from "@/vendor/funcml/dom";
import { createSignal } from "@/vendor/funcml/signal";

export function mountCounter(box: HTMLElement) {
	const [count, setCount] = createSignal(0);
	// What the compiler printed, unchanged.
	function Counter() {
		return f("button",{"onclick": () => setCount(count() + 1)},() => count());
	}
	const button = Counter();
	box.prepend(button);
	return () => button.remove();
}
