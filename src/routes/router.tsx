import { createBrowserRouter } from "react-router-dom";

import { TaskDetailsPage } from "../pages/TaskDetailsPage";
import { TaskListPage } from "../pages/TaskListPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <TaskListPage />,
  },
  {
    path: "/task/:id",
    element: <TaskDetailsPage />,
  },
]);
