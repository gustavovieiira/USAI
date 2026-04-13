export function getHealth(_request, response) {
  response.json({
    status: "ok",
    service: "condorent-api",
    timestamp: new Date().toISOString()
  });
}
