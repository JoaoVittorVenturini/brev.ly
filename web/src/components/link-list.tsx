import {
  CopySimple,
  DownloadSimple,
  LinkSimple,
  TrashSimple,
} from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteLink, exportLinksCsv, getLinks } from "../http/links";
import { Button } from "./ui/button";

export const linksQueryKey = ["links"];

export function LinkList() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: linksQueryKey,
    queryFn: getLinks,
    refetchInterval: (query) => (query.state.data?.links.length ? false : 3000),
  });

  const links = data?.links ?? [];

  const deleteLinkMutation = useMutation({
    mutationFn: deleteLink,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: linksQueryKey }),
  });

  const exportCsvMutation = useMutation({
    mutationFn: exportLinksCsv,
    onSuccess: (url) => window.open(url, "_blank"),
  });

  function getShortLink(shortUrl: string) {
    return `${import.meta.env.VITE_FRONTEND_URL}${shortUrl}`;
  }

  async function handleCopy(shortUrl: string) {
    await navigator.clipboard.writeText(getShortLink(shortUrl));
  }

  return (
    <div className="flex w-full flex-col gap-5 rounded-lg bg-gray-100 p-8 md:w-145">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl text-gray-600">Meus links</h1>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={links.length === 0 || exportCsvMutation.isPending}
          onClick={() => exportCsvMutation.mutate()}
        >
          <DownloadSimple size={16} />
          Baixar CSV
        </Button>
      </div>

      <div className="flex flex-col border-t border-gray-200">
        {!isLoading && links.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-10">
            <LinkSimple size={32} className="text-gray-400" />
            <span className="text-xs text-gray-500">
              AINDA NÃO EXISTEM LINKS CADASTRADOS
            </span>
          </div>
        )}

        {links.map((link, index) => (
          <div
            key={link.id}
            className={`flex items-center justify-between gap-4 py-3 ${
              index > 0 ? "border-t border-gray-200" : ""
            }`}
          >
            <div className="flex min-w-0 flex-col">
              <a
                href={getShortLink(link.shortUrl)}
                target="_blank"
                rel="noreferrer"
                className="truncate font-semibold text-blue-base hover:underline"
              >
                brev.ly/{link.shortUrl}
              </a>
              <span className="truncate text-sm text-gray-500">
                {link.originalUrl}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="whitespace-nowrap text-sm text-gray-500">
                {link.accessCount} acesso{link.accessCount === 1 ? "" : "s"}
              </span>

              <Button
                type="button"
                variant="secondary"
                size="icon-sm"
                aria-label="Copiar link"
                onClick={() => handleCopy(link.shortUrl)}
              >
                <CopySimple size={16} />
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="icon-sm"
                aria-label="Deletar link"
                onClick={() => deleteLinkMutation.mutate(link.id)}
              >
                <TrashSimple size={16} />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
