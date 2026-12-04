export function getProjectTasks(project) {
  return Array.isArray(project?.tasks) ? project.tasks : [];
}

export function getAllTasks(projects) {
  return projects.flatMap((project) =>
    getProjectTasks(project).map((task) => ({
      ...task,
      projectId: project.id,
      projectTitle: project.title,
    })),
  );
}

export function getProjectMilestones(project) {
  return Array.isArray(project?.milestones) ? project.milestones : [];
}

export function getAllMilestones(projects) {
  return projects.flatMap((project) =>
    getProjectMilestones(project).map((milestone) => ({
      ...milestone,
      projectId: project.id,
      projectTitle: project.title,
    })),
  );
}

export function isTaskOverdue(task, today) {
  return task.status !== "Completed" && task.dueDate < today;
}

export function calculateProjectProgress(project) {
  const tasks = getProjectTasks(project);
  if (tasks.length === 0) return 0;
  const completedTasks = tasks.filter((task) => task.status === "Completed").length;
  return Math.round((completedTasks / tasks.length) * 100);
}

export function getTaskStatistics(tasks, today) {
  const overdue = tasks.filter((task) => isTaskOverdue(task, today));
  return {
    total: tasks.length,
    toDo: tasks.filter(
      (task) => task.status === "To Do" && !isTaskOverdue(task, today),
    ).length,
    inProgress: tasks.filter((task) => task.status === "In Progress").length,
    completed: tasks.filter((task) => task.status === "Completed").length,
    overdue: overdue.length,
  };
}
