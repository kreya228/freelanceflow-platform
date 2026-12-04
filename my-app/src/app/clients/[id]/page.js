import { Suspense } from "react";
import ClientProfile from "../../../components/clients/ClientProfile";

async function ClientProfileRoute({ params }) {
  const { id } = await params;
  return <ClientProfile id={id} />;
}

export default function ClientDetailsPage({ params }) {
  return (
    <Suspense
      fallback={
        <div
          aria-label="Loading client profile"
          className="card h-64 animate-pulse"
          role="status"
        />
      }
    >
      <ClientProfileRoute params={params} />
    </Suspense>
  );
}
