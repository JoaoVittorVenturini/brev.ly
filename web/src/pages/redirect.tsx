import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import logoIcon from "../assets/Logo_Icon.svg";
import { getLink } from "../http/links";
import { NotFoundPage } from "./not-found";

export function RedirectPage() {
  const { shortUrl = "" } = useParams();

  const { data, isError } = useQuery({
    queryKey: ["link", shortUrl],
    queryFn: () => getLink(shortUrl),
    retry: false,
  });

  useEffect(() => {
    if (!data) return;

    const timeout = setTimeout(() => {
      window.location.href = data.originalUrl;
    }, 1500);

    return () => clearTimeout(timeout);
  }, [data]);

  if (isError) {
    return <NotFoundPage />;
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center p-3 md:p-10">
      <div className="flex h-75.5 w-full flex-col items-center justify-center gap-6 rounded-lg bg-gray-100 p-8 text-center md:h-82.5 md:w-145 md:p-14">
        <img src={logoIcon} alt="" className="h-10 w-10" />

        <h1 className="text-xl text-gray-600">Redirecionando...</h1>

        <p className="text-gray-500">
          O link será aberto automaticamente em alguns instantes.
          <br />
          Não foi redirecionado?{" "}
          {data && (
            <a
              href={data.originalUrl}
              className="text-blue-base underline hover:text-blue-dark"
            >
              Acesse aqui
            </a>
          )}
        </p>
      </div>
    </main>
  );
}
