import { Link } from "react-router-dom";
import notFoundIllustration from "../assets/404.svg";

export function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center p-3 md:p-10">
      <div className="flex h-75.5 w-full flex-col items-center justify-center gap-6 rounded-lg bg-gray-100 p-8 text-center md:h-82.5 md:w-145 md:p-14">
        <img src={notFoundIllustration} alt="" className="w-40" />

        <h1 className="text-xl text-gray-600">Link não encontrado</h1>

        <p className="text-gray-500">
          O link que você está tentando acessar não existe, foi removido ou é
          uma URL inválida. Saiba mais em{" "}
          <Link to="/" className="text-blue-base underline hover:text-blue-dark">
            brev.ly
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
