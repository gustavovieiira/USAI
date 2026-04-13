import { env } from "../config/env.js";

export function errorHandler(error, _request, response, _next) {
  if (error?.type === "entity.too.large") {
    return response.status(413).json({
      message: "As fotos selecionadas ficaram muito pesadas. Tente usar menos imagens ou arquivos menores."
    });
  }

  if (String(error?.message || "").includes("max_allowed_packet")) {
    return response.status(413).json({
      message: "As fotos selecionadas ficaram muito pesadas para salvar. Tente uma imagem menor."
    });
  }

  const statusCode = error.statusCode || 500;

  response.status(statusCode).json({
    message:
      statusCode >= 500 && env.nodeEnv === "production"
        ? "Erro interno do servidor"
        : error.message || "Erro interno do servidor"
  });
}
