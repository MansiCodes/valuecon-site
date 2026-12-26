type Address = {
  name?: string;
  phone?: string;
  email?: string;
  line1?: string;
  area?: string;
  landmark?: string;
  city?: string;
  state?: string;
  pincode?: string;
};

export function AddressBlock({ address }: { address: Address }) {
  return (
    <p>
      {address.name} · {address.phone}
      <br />
      {[address.line1, address.area, address.landmark].filter(Boolean).join(", ")}
      <br />
      {address.city}, {address.state} {address.pincode}
      {address.email ? (
        <>
          <br />
          {address.email}
        </>
      ) : null}
    </p>
  );
}
