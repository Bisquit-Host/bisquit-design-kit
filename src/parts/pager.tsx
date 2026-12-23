import { Button } from "./surfaces.tsx";
import { useKit } from "../components/provider.tsx";
import { Icon } from "../components/basics.tsx";
interface PaginationBaseProps {
  currentPage: number;
  onPageChange: (page: number) => void;
}

type PaginationProps = PaginationBaseProps &
  (
    | {
        itemsPerPage: number;
        total: number;
        totalPages?: never;
      }
    | {
        itemsPerPage?: never;
        total?: never;
        totalPages: number;
      }
  );

export const Pager = ({
  currentPage,
  total,
  itemsPerPage,
  totalPages: providedTotalPages,
  onPageChange,
}: PaginationProps) => {
  const { t } = useKit();
  const totalPages = providedTotalPages ?? Math.ceil(total / itemsPerPage);
  if (totalPages <= 1) {
    return null;
  }

  const near = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])].filter(
    (n) => n > 0 && n <= totalPages,
  );
  return (
    <nav className="bq-pagination w-full text-sm tabular-nums" aria-label={t.pages}>
      {total !== undefined && (
        <span className="text-text-muted text-[13px]">
          {t.range(
            (currentPage - 1) * itemsPerPage + 1,
            Math.min(currentPage * itemsPerPage, total),
            total,
          )}
        </span>
      )}
      <div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t.previousPage}
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <Icon name="previous" />
        </Button>
        {near.map((n, i) => (
          <span key={n} className="bq-page-slot">
            {i > 0 && n - (near[i - 1] ?? n) > 1 && <span className="bq-page-gap">…</span>}
            <button
              type="button"
              className="bq-page"
              aria-current={currentPage === n ? "page" : undefined}
              aria-label={t.page(n)}
              onClick={() => {
                if (n !== currentPage) {
                  onPageChange(n);
                }
              }}
            >
              {n}
            </button>
          </span>
        ))}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t.nextPage}
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <Icon name="next" />
        </Button>
      </div>
    </nav>
  );
};
