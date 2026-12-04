import { Suspense } from "react";
import DeliverableDetails from "../../../components/deliverables/DeliverableDetails";

async function DeliverableDetailsRoute({ params }) {
  const { id } = await params;
  return <DeliverableDetails id={id} />;
}

export default function DeliverableDetailsPage({ params }) {
  return (
    <Suspense
      fallback={
        <div
          aria-label="Loading deliverable details"
          className="card h-64 animate-pulse"
          role="status"
        />
      }
    >
      <DeliverableDetailsRoute params={params} />
    </Suspense>
  );
}
