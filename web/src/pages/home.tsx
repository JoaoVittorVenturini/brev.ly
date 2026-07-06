import { useQueryClient } from "@tanstack/react-query";
import logo from "../assets/Logo.svg";
import { LinkForm } from "../components/link-form";
import { LinkList, linksQueryKey } from "../components/link-list";
import { createLink } from "../http/links";

export function Home() {
  const queryClient = useQueryClient();

  async function handleCreateLink(data: { originalUrl: string; shortUrl: string }) {
    await createLink(data);
    queryClient.invalidateQueries({ queryKey: linksQueryKey });
  }

  return (
    <main className="min-h-dvh p-3 md:p-10">
      <div className="mx-auto flex w-full flex-col gap-5 md:w-fit">
        <img src={logo} alt="brev.ly" className="h-9 self-center md:self-start" />

        <div className="flex flex-col gap-5 md:flex-row md:items-start">
          <LinkForm onSubmit={handleCreateLink} />
          <LinkList />
        </div>
      </div>
    </main>
  );
}
