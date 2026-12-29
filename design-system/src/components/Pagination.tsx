import { Res } from "./Res";

export interface PaginationProps { page: number; total: number; hrefFor: (page: number) => string }

export function Pagination({ page, total, hrefFor }: PaginationProps) {
	return (
		<nav className="pagination" aria-label="Pages">
			{Array.from({ length: total }, (_, i) => i + 1).map((n) => (
				<a key={n} href={hrefFor(n)} aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`}><Res>{String(n)}</Res></a>
			))}
		</nav>
	);
}
