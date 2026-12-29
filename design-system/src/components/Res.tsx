/** Text that rests in Geist Pixel and sharpens to Geist when its link or button has attention. */
export function Res({ children }: { children: string }) {
	return (
		<span className="res">
			<span className="res-pixel">{children}</span>
			<span className="res-smooth" aria-hidden="true">{children}</span>
		</span>
	);
}
