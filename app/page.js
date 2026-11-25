import Confetti from "./confetti";

async function getTotalContents() {
  try {
    const response = await fetch(
      "https://www.tabnews.com.br/api/v1/contents?strategy=new&per_page=1",
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return null;
    return Number(response.headers.get("x-pagination-total-rows"));
  } catch {
    return null;
  }
}

export default async function Home() {
  const total = await getTotalContents();

  return (
    <main>
      <Confetti />
      <h1>Em Construção</h1>
      <p>
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdos
        com valor concreto
      </p>
      <p className="total">
        {total
          ? `${total.toLocaleString("pt-BR")} conteúdos publicados no TabNews`
          : "Não foi possível carregar o total de conteúdos agora."}
      </p>
      <a href="https://www.tabnews.com.br">Acesse o TabNews oficial</a>
    </main>
  );
}
