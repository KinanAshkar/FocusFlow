import { useContext } from "react";
import { TodosContext } from "../context/todosContext";

export default function useTodosContext() {
  const context = useContext(TodosContext);

  if (context === null) {
    throw new Error(
      "useTodosContext must be used within TodosContext.Provider",
    );
  }

  return context;
}
