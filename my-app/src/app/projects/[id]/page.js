import { Suspense } from "react";
import ProjectDetails from "../../../components/projects/ProjectDetails";

async function ProjectDetailsRoute({ params }) {
  const { id } = await params;
  return <ProjectDetails id={id} />;
}

export default function ProjectDetailsPage({ params }) {
  return (
    <Suspense
      fallback={
        <div
          aria-label="Loading project details"
          className="card h-64 animate-pulse"
          role="status"
        />
      }
    >
      <ProjectDetailsRoute params={params} />
    </Suspense>
  );
}
