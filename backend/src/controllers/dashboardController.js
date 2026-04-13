import { getDashboardData } from "../services/dashboardService.js";

export async function getDashboard(_request, response) {
  const data = await getDashboardData();
  response.json(data);
}
