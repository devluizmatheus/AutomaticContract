export interface Client {
  id: string;
  Nome: string;
  CPF: string;
  Email: string;
  status: "pendente" | "gerado" | "erro";
}
