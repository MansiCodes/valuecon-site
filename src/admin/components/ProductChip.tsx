import { productInfo } from "../lib/catalogue";

export function ProductChip({ id, extra }: { id: string; extra?: string }) {
  const p = productInfo(id);
  return (
    <li className="adm-pchip">
      {p?.image ? <img src={p.image} alt="" loading="lazy" /> : <span className="adm-prod__ph" />}
      <div>
        <strong>{p?.title || id}</strong>
        {extra ? <small>{extra}</small> : null}
      </div>
    </li>
  );
}
