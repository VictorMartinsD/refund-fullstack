import { useState, useEffect } from "react";
import { AxiosError } from "axios";
import { api } from "../services/api";
import searchSvg from "../assets/search.svg";
import { CATEGORIES } from "../utils/categories";
import { formatCurrency } from "../utils/formatCurrency";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { Pagination } from "../components/Pagination";
import { RefundItem, type RefundItemProps } from "../components/RefundItem";

const SKELETON_ROWS = [0, 1, 2, 3, 4];

export function Dashboard() {
  const [name, setName] = useState("");
  const [page, setPage] = useState(1);
  const [totalOfPage, setTotalOfPage] = useState(0);
  const [refunds, setRefunds] = useState<RefundItemProps[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);

  const PER_PAGE = 5;

  async function fetchRefunds() {
    try {
      const response = await api.get<RefundsPaginationAPIResponse>(
        `/refunds?name=${name.trim()}&page=${page}&perPage=${PER_PAGE}`,
      );

      setRefunds(
        response.data.refunds.map((refund) => ({
          id: refund.id,
          name: refund.user.name,
          description: refund.name,
          amount: formatCurrency(refund.amount),
          categoryImg: CATEGORIES[refund.category].icon,
        })),
      );

      setTotalOfPage(response.data.pagination.totalPages);
    } catch (error) {
      console.log(error);

      if (error instanceof AxiosError) {
        return alert(error.response?.data.message);
      }

      alert("Não foi possível carregar");
    } finally {
      setHasLoaded(true);
    }
  }

  function onSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    fetchRefunds();
  }

  function handlePagination(action: "next" | "previous") {
    setPage((prevPage) => {
      if (action === "next" && prevPage < totalOfPage) {
        return prevPage + 1;
      }

      if (action === "previous" && prevPage > 1) {
        return prevPage - 1;
      }

      return prevPage;
    });
  }

  useEffect(() => {
    fetchRefunds();
  }, [page]);

  return (
    <div className="bg-gray-500 rounded-xl p-10 md:min-w-3xl">
      <h1 className="text-gray-100 font-bold text-xl flex-1">Solicitações</h1>

      <form
        onSubmit={onSubmit}
        className="flex flex-1 items-center justify-between pb-6 border-b border-b-gray-400 md:flex-row gap-2 mt-6 "
      >
        <Input
          placeholder="Pesquisar pelo nome"
          onChange={(e) => setName(e.target.value)}
        />

        <Button type="submit" variant="icon">
          <img src={searchSvg} alt="Ícone de pesquisar" className="w-5" />
        </Button>
      </form>

      <div
        aria-busy={!hasLoaded}
        className="my-6 flex flex-col gap-4 max-h-85.5 overflow-y-scroll"
      >
        {hasLoaded
          ? refunds.map((item) => (
              <RefundItem key={item.id} data={item} to={`/refund/${item.id}`} />
            ))
          : SKELETON_ROWS.map((row) => (
              <div
                key={row}
                aria-hidden="true"
                className="flex animate-pulse items-center gap-3 rounded-md p-2"
              >
                <span className="size-8 shrink-0 rounded-full bg-gray-400" />
                <div className="flex flex-1 flex-col gap-2">
                  <span className="h-3 w-24 rounded bg-gray-300" />
                  <span className="h-2.5 w-16 rounded bg-gray-400" />
                </div>
                <span className="h-3 w-14 rounded bg-gray-300" />
              </div>
            ))}
      </div>

      <Pagination
        current={page}
        total={totalOfPage}
        onNext={() => handlePagination("next")}
        onPrevious={() => handlePagination("previous")}
      />
    </div>
  );
}
